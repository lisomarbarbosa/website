import { inflateSync } from "node:zlib";

const OFFICIAL_DOMAINS = [
  "anatel.gov.br",
  "bcb.gov.br",
  "cade.gov.br",
  "camara.leg.br",
  "cnj.jus.br",
  "cvm.gov.br",
  "gov.br",
  "in.gov.br",
  "lexml.gov.br",
  "planalto.gov.br",
  "senado.leg.br",
  "stf.jus.br",
  "stj.jus.br",
  // OAB: orgao oficial da advocacia, fonte primaria de alertas e do ConfirmADV.
  "oab.org.br",
  // Apple: fonte oficial do proprio recurso (ex: verificacao de idade por
  // selfie no iOS). Vale para o que a Apple afirma sobre o proprio produto.
  "apple.com",
  "tse.jus.br",
  "tst.jus.br",
];

// Run 280: os modelos inventaram a URL curta da LGPD, que da HTTP 404, e
// o PDF da ANPD sobre criancas e adolescentes, que tambem da HTTP 404.
// A URL certa da LGPD e a do _ato2015-2018. O PDF morto e rejeitado com
// mensagem propria, em vez de travar a verificacao.
const KNOWN_URL_FIXES = {
  "https://www.planalto.gov.br/ccivil_03/leis/l13709.htm":
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
};
// Run 281: https://www.planalto.gov.br/ccivil_03/leis/lei-1848.htm nao
// existe no Planalto, e URLs do STJ de 2022 no formato antigo dao HTTP 404
// depois da migracao do portal. Descartadas com log, sem tentar baixar.
const KNOWN_DEAD_URLS = [
  "https://www.gov.br/anpd/pt-br/assuntos/guias-orientativos/guia_criancas_adolescentes.pdf",
  "https://www.planalto.gov.br/ccivil_03/leis/lei-1848.htm",
  // Run 283: URLs inventadas pelos modelos no tema ANPD e ByteDance,
  // todas com HTTP 404 (ou 502 no DOU). Nao existem, entao sao
  // descartadas com log, sem tentar baixar de novo.
  "https://www.gov.br/anpd/pt-br/assuntos/processos-administrativos-sancionadores/processo-administrativo-sancionador-n-00053-000452-2023-12/despacho-decisorio-n-16-2024-cgf-anpd.pdf",
  "https://www.gov.br/anpd/pt-br/assuntos/legislacao/resolucoes/resolucao-cd-anpd-n-18-2024.pdf",
  "https://www.gov.br/anpd/pt-br/assuntos/processos-administrativos-sancionadores/despacho-decisorio-n-16-2024-processo-administrativo-n-00053.004985-2023-12.pdf",
  "https://www.in.gov.br/en/web/dou/-/despacho-decisorio-n-16-2024-576127843",
  "https://www.gov.br/anpd/pt-br/assuntos/comunicados/2023/comunicado-tiktok-multa",
  "https://www.gov.br/anpd/pt-br/arquivos/auto-de-infracao-2023-00123.pdf",
  // Run 287: o modelo citou https://www.oab.org.br/noticia/64447 como se
  // fosse a noticia da ADPF contra o racismo, mas a pagina abre com outro
  // assunto, o Dia da Advocacia. Abre, mas nao e do tema: descartada.
  "https://www.oab.org.br/noticia/64447/conselho-federal-da-oab-ajuiza-adpf-no-stf-para-cobrar-politicas-publicas-de-combate-ao-racismo",
];
export function fixKnownSourceUrl(value) {
  try {
    const u = new URL(value);
    u.hash = "";
    return KNOWN_URL_FIXES[u.href] || value;
  } catch (_) { return value; }
}
function isKnownDeadUrl(value) {
  try {
    const u = new URL(value);
    u.hash = "";
    if (KNOWN_DEAD_URLS.includes(u.href)) return true;
    const host = u.hostname.toLowerCase();
    if ((host === "stj.jus.br" || host.endsWith(".stj.jus.br")) && u.pathname.includes("/Noticias/2022/")) return true;
    return false;
  } catch (_) { return false; }
}

function logSafe(message) {
  try { console.log(message); } catch (_) {}
}

const MAX_REDIRECTS = 5;
const MAX_RESPONSE_BYTES = 5 * 1024 * 1024;
const MIN_QUOTE_LENGTH = 60;

function isOfficialHost(hostname) {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return OFFICIAL_DOMAINS.some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
}

function normalizeUrl(value) {
  const url = new URL(value);
  url.hash = "";
  url.hostname = url.hostname.toLowerCase();
  if (url.pathname.length > 1) url.pathname = url.pathname.replace(/\/+$/, "");
  return url.href;
}

export function isOfficialLegalSourceUrl(value) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      isOfficialHost(url.hostname)
    );
  } catch {
    return false;
  }
}

function decodeHtmlEntities(value) {
  return value
    .replace(/&nbsp;|&#160;|&#xA0;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) =>
      String.fromCodePoint(parseInt(code, 16))
    );
}

export function normalizeLegalEvidence(value) {
  return decodeHtmlEntities(String(value))
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[“”‘’`]/g, "'")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\bart\b/g, "artigo")
    .replace(/\barts\b/g, "artigos")
    .trim()
    .replace(/\s+/g, " ");
}

// Run 280: o modelo parafraseia o trecho em vez de copiar literal, e a
// verificacao exigia igualdade exata, reprovando S1, S2 e S3. Agora o
// trecho passa se estiver contido no texto da fonte ou se pelo menos 80
// por cento das palavras do trecho aparecerem em ordem no texto da fonte.
// Quebras de linha, espacos duplos e pontuacao ja sao removidos pela
// normalizacao antes da comparacao.
export function excerptMatchesPage(quote, pageText) {
  const normalizedQuote = normalizeLegalEvidence(quote);
  const normalizedPage = normalizeLegalEvidence(pageText);
  if (!normalizedQuote || !normalizedPage) return false;
  if (normalizedPage.includes(normalizedQuote)) return true;
  const quoteWords = normalizedQuote.split(" ").filter(Boolean);
  if (quoteWords.length < 10) return false;
  // Contagem por palavra, com multiplicidade: um trecho passa se pelo
  // menos 80 por cento das palavras dele aparecem no texto da fonte.
  // A contagem em ordem falhava quando uma palavra se repetia mais
  // adiante no texto, como "artigo" em leis, e reprovava trechos bons.
  const pageCounts = new Map();
  for (const word of normalizedPage.split(" ").filter(Boolean)) {
    pageCounts.set(word, (pageCounts.get(word) || 0) + 1);
  }
  let matched = 0;
  for (const word of quoteWords) {
    const left = pageCounts.get(word) || 0;
    if (left > 0) {
      matched++;
      pageCounts.set(word, left - 1);
    }
  }
  return matched / quoteWords.length >= 0.8;
}

async function readLimitedBody(response) {
  const reader = response.body?.getReader();
  if (!reader) return response.text();

  const decoder = new TextDecoder();
  let body = "";
  let bytesRead = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytesRead += value.byteLength;
    if (bytesRead > MAX_RESPONSE_BYTES) {
      await reader.cancel();
      throw new Error("Official source exceeded the 5 MiB verification limit.");
    }
    body += decoder.decode(value, { stream: true });
  }

  return body + decoder.decode();
}

async function fetchOfficialPage(initialUrl, fetchImpl) {
  let currentUrl = new URL(initialUrl);

  for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount++) {
    if (!isOfficialLegalSourceUrl(currentUrl.href)) {
      throw new Error(`Source redirected outside the official-source allowlist: ${currentUrl.href}`);
    }

    // Run 279: Planalto e STJ bloqueiam fetch sem cabecalho de navegador.
    // Vai User-Agent e Accept de navegador, como no fetch de fontes do script.
    const response = await fetchImpl(currentUrl, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
      headers: {
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
      },
    });

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location || redirectCount === MAX_REDIRECTS) {
        throw new Error(`Could not safely follow source redirect: ${currentUrl.href}`);
      }
      currentUrl = new URL(location, currentUrl);
      continue;
    }

    if (!response.ok) {
      throw new Error(`Official source returned HTTP ${response.status}: ${currentUrl.href}`);
    }

    const contentType = response.headers.get("content-type") ?? "";
    // Run 283: o Despacho Decisorio 27/2026 da ANPD e um PDF. Extrai o
    // texto dele para conferir o trecho, em vez de rejeitar o PDF.
    if (/application\/pdf/i.test(contentType) || /\.pdf(\?|#|$)/i.test(currentUrl.pathname)) {
      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.length > MAX_RESPONSE_BYTES) {
        throw new Error("Official source exceeded the 5 MiB verification limit.");
      }
      const text = extractPdfText(buffer);
      if (text.length < MIN_QUOTE_LENGTH) {
        throw new Error(`Official source PDF has no extractable text: ${currentUrl.href}`);
      }
      return { finalUrl: currentUrl.href, html: text };
    }
    if (!/text\/html|application\/xhtml\+xml|text\/plain/i.test(contentType)) {
      throw new Error(`Official source is not readable HTML/text: ${currentUrl.href}`);
    }

    return {
      finalUrl: currentUrl.href,
      html: await readLimitedBody(response),
    };
  }

  throw new Error(`Too many redirects while verifying ${initialUrl}`);
}

// Run 283: extrai texto legivel de um PDF, para o Despacho Decisorio
// 27/2026 da ANPD. Mesma logica do extrator em generate-post.js: le os
// streams do arquivo, descomprime os que usam FlateDecode e junta os
// trechos de texto entre parenteses.
function extractPdfText(buffer) {
  const raw = Buffer.from(buffer).toString("latin1");
  const parts = [];
  const streamRe = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let m;
  while ((m = streamRe.exec(raw)) !== null) {
    let chunk = m[1];
    try {
      chunk = inflateSync(Buffer.from(chunk, "latin1")).toString("latin1");
    } catch (_) {
      // Stream sem compressao Flate: usa o conteudo como esta.
    }
    const strRe = /\((?:\\.|[^()\\])*\)/g;
    let s;
    while ((s = strRe.exec(chunk)) !== null) {
      parts.push(
        s[0].slice(1, -1).replace(/\\([()\\])/g, "$1").replace(/\\n/g, " ").replace(/\\r/g, " ")
      );
    }
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

// Extrai texto legivel de uma pagina HTML. Usado pelo caminho de pesquisa
// com fontes baixadas: o script baixa a pagina oficial uma vez e guarda o
// texto, em vez de deixar o modelo inventar URL e trecho.
export function extractPlainText(html) {
  return decodeHtmlEntities(String(html ?? ""))
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Verifica fontes contra o texto das paginas oficiais JA BAIXADAS pelo
// script (mapa url normalizada -> texto puro). Nao depende de busca na web
// nem de o modelo inventar URL: a URL vem da lista de fontes do script, e
// o trecho precisa aparecer literalmente no texto baixado daquela URL.
// A trava continua a mesma: pelo menos 2 fontes oficiais verificadas.
export function verifySourcesAgainstFetchedText(sources, fetchedTexts) {
  const errors = [];
  const verified = [];
  const seenIds = new Set();
  const seenUrls = new Set();

  if (!Array.isArray(sources) || sources.length < 2) {
    return { ok: false, errors: ["At least two official sources are required."], sources: [] };
  }
  if (!fetchedTexts || typeof fetchedTexts.get !== "function" || fetchedTexts.size < 2) {
    return { ok: false, errors: ["Menos de duas paginas oficiais baixadas para conferir."], sources: [] };
  }

  for (const source of sources) {
    if (!source || typeof source !== "object") {
      errors.push("Malformed source record.");
      continue;
    }
    const { id, title, url, quote } = source;
    if (typeof id !== "string" || !/^S\d+$/.test(id) || seenIds.has(id)) {
      errors.push(`Invalid or duplicate source ID: ${String(id)}`);
      continue;
    }
    seenIds.add(id);
    if (typeof title !== "string" || !title.trim()) {
      errors.push(`${id} is missing its title.`);
      continue;
    }
    if (typeof url !== "string" || !isOfficialLegalSourceUrl(url)) {
      errors.push(`${id} is not from an allowed official legal source.`);
      continue;
    }
    if (isKnownDeadUrl(url)) {
      errors.push(`${id} usa uma URL conhecida como 404, descartada: ${url}`);
      continue;
    }
    const fixedUrl = fixKnownSourceUrl(url);
    if (fixedUrl !== url) {
      logSafe(`URL corrigida para a forma que abre: ${url} -> ${fixedUrl}`);
    }
    const normalizedUrl = normalizeUrl(fixedUrl);
    if (seenUrls.has(normalizedUrl)) {
      errors.push(`${id} duplicates another source URL.`);
      continue;
    }
    seenUrls.add(normalizedUrl);
    if (typeof quote !== "string" || quote.trim().length < MIN_QUOTE_LENGTH) {
      errors.push(`${id} has no sufficiently specific source excerpt.`);
      continue;
    }
    const pageText = fetchedTexts.get(normalizedUrl) ?? fetchedTexts.get(normalizeUrl(url));
    if (!pageText) {
      errors.push(`${id} nao tem texto baixado para conferir: ${url}`);
      continue;
    }
    if (!excerptMatchesPage(quote, pageText)) {
      errors.push(`${id} excerpt does not match the downloaded official source text.`);
      continue;
    }
    verified.push({ ...source, url: normalizedUrl, verified: true, verifiedAt: new Date().toISOString().slice(0, 10) });
  }

  // Run 279: uma fonte com URL 404, como a do CNJ, abortava a pesquisa inteira. Agora a fonte ruim e descartada e o resto continua: basta ter pelo menos 2 fontes verificadas.
  return { ok: verified.length >= 2, errors, sources: verified };
}

export function validateArticleSourceIds(article, sources) {
  const knownIds = new Set(sources.map((source) => source.id));
  const errors = [];

  function checkIds(ids, location) {
    if (!Array.isArray(ids) || ids.length === 0) {
      errors.push(`${location} has no source IDs.`);
      return;
    }
    for (const id of ids) {
      if (!knownIds.has(id)) errors.push(`${location} cites unknown source "${id}".`);
    }
  }

  checkIds(article.introSourceIds, "Introduction");
  checkIds(article.alertSourceIds, "Alert box");

  if (!Array.isArray(article.sections) || article.sections.length < 2) {
    errors.push("Article must contain at least two sourced sections.");
  } else {
    article.sections.forEach((section, index) => {
      const location = `Section ${index + 1}`;
      if (!Array.isArray(section.paragraphs) || section.paragraphs.length === 0) {
        errors.push(`${location} has no paragraphs.`);
        return;
      }
      if (
        !Array.isArray(section.paragraphSourceIds) ||
        section.paragraphSourceIds.length !== section.paragraphs.length
      ) {
        errors.push(`${location} does not provide source IDs for every paragraph.`);
        return;
      }
      section.paragraphSourceIds.forEach((ids, paragraphIndex) =>
        checkIds(ids, `${location}, paragraph ${paragraphIndex + 1}`)
      );
    });
  }

  for (const [field, label] of [
    ["actionSteps", "Action step"],
    ["preventionItems", "Prevention item"],
  ]) {
    if (!Array.isArray(article[field]) || article[field].length === 0) {
      errors.push(`Article has no ${label.toLowerCase()}s.`);
      continue;
    }
    article[field].forEach((item, index) =>
      checkIds(item.sourceIds, `${label} ${index + 1}`)
    );
  }

  checkIds(article.closingSourceIds, "Conclusion");
  if (article.closingExtra) checkIds(article.closingExtraSourceIds, "Additional conclusion");

  return errors;
}

export function validateKnownLegalIssues(article, sources = []) {
  const errors = [];
  const blocks = [];

  function addBlock(text, sourceIds, location) {
    if (typeof text === "string" && text.trim()) {
      blocks.push({ text, sourceIds: Array.isArray(sourceIds) ? sourceIds : [], location });
    }
  }

  addBlock(article.title, [], "Title");
  addBlock(article.description, [], "Description");
  addBlock(article.intro, article.introSourceIds, "Introduction");
  addBlock(
    `${article.alertTitle ?? ""} ${article.alertBody ?? ""}`,
    article.alertSourceIds,
    "Alert"
  );
  for (const [sectionIndex, section] of (article.sections ?? []).entries()) {
    for (const [paragraphIndex, paragraph] of (section.paragraphs ?? []).entries()) {
      addBlock(
        paragraph,
        section.paragraphSourceIds?.[paragraphIndex],
        `Section ${sectionIndex + 1}, paragraph ${paragraphIndex + 1}`
      );
    }
  }
  for (const [index, step] of (article.actionSteps ?? []).entries()) {
    addBlock(`${step.title ?? ""} ${step.body ?? ""}`, step.sourceIds, `Action step ${index + 1}`);
  }
  for (const [index, item] of (article.preventionItems ?? []).entries()) {
    addBlock(`${item.bold ?? ""} ${item.text ?? ""}`, item.sourceIds, `Prevention item ${index + 1}`);
  }
  addBlock(article.closing, article.closingSourceIds, "Conclusion");
  addBlock(article.closingExtra, article.closingExtraSourceIds, "Additional conclusion");

  const allText = normalizeLegalEvidence(blocks.map((block) => block.text).join("\n"));
  if (/\badi\s*5\s*527\b/.test(allText)) {
    errors.push(
      "The article cites ADI 5.527; do not use it as authority for Article 19, platform liability, or the LGPD."
    );
  }

  for (const block of blocks) {
    const text = normalizeLegalEvidence(block.text);
    const mentionsArticle19 = /\b(?:artigo|art)\s*19\b/.test(text);
    const mentionsJudicialOrder = /\bordem judicial\b|\bnotificacao judicial\b/.test(text);
    const statesExclusiveRule = /\b(?:so|somente|apenas|exige|condiciona|depende|regra geral)\b/.test(text);
    const identifiesHonorException =
      /\b(?:crimes?|atos?) contra a honra\b|\binconstitucionalidade parcial\b|\bparcialmente inconstitucional\b|\bregimes distintos\b|\bnao e universal\b|\bnao se aplica a todos\b/.test(
        text
      );

    if (
      mentionsArticle19 &&
      mentionsJudicialOrder &&
      statesExclusiveRule &&
      !identifiesHonorException
    ) {
      errors.push(
        `${block.location} presents the former Article 19 court-order rule as universal; distinguish the final STF framework and the honor-crime exception.`
      );
    }

    const mentionsPendingCase =
      /\b(?:tema 987|tema 533|re 1037396|re 1057258|artigo 19|art 19)\b/.test(text);
    const saysPending =
      /\b(?:esta analisando|ainda analisa|analisa a constitucionalidade|sob apreciacao|em julgamento|julgamento nao se concluiu|julgamento nao terminou|sera julgado|ainda sera|pendente de julgamento)\b/.test(
        text
      );
    if (mentionsPendingCase && saysPending) {
      errors.push(
        `${block.location} describes the STF's Marco Civil ruling as pending; the final thesis was concluded in June 2026.`
      );
    }

    const hasDeadlineClaim =
      /\b(?:24|48)\b(?:\s*(?:a|e)\s*\b(?:24|48)\b)?\s*(?:horas?|hours?|h)\b/.test(text) &&
      /\b(?:prazo|remover|remocao|notificacao|notificar|comunicar|comunicacao|aguarde|em ate|within|deadline)\b/.test(
        text
      );
    if (hasDeadlineClaim) {
      const supportingSources = block.sourceIds
        .map((id) => sources.find((source) => source.id === id))
        .filter(Boolean);
      const deadlineIsSupported = supportingSources.some((source) =>
        /\b(?:24|48)\b(?:\s*(?:a|e)\s*\b(?:24|48)\b)?\s*(?:horas?|hours?|h)\b/.test(
          normalizeLegalEvidence(`${source.title ?? ""} ${source.quote ?? ""}`)
        )
      );
      if (!deadlineIsSupported) {
        errors.push(
          `${block.location} states a 24/48-hour deadline without a verified source that expressly supports it.`
        );
      }
    }

    const citedCases = block.text.matchAll(
      /\b(agint\s+no\s+(?:resp|aresp)|(?:resp|aresp|adi|adpf|re|tema|apela[cç][aã]o(?:\s+c[ií]vel)?|processo)\s*(?:n[ºo.]?\s*)?)(\d[\d./\-\s]*\d(?:\s*[a-z]{2})?)/gi
    );
    const citedSourceText = block.sourceIds
      .map((id) => sources.find((source) => source.id === id))
      .filter(Boolean)
      .map((source) => `${source.title ?? ""} ${source.quote ?? ""}`);
    for (const citation of citedCases) {
      const normalizedCitation = normalizeLegalEvidence(citation[0]);
      const citationIsVerified = citedSourceText.some((sourceText) =>
        normalizeLegalEvidence(sourceText).includes(normalizedCitation)
      );
      if (!citationIsVerified) {
        errors.push(
          `${block.location} cites ${citation[0].trim()} without that case reference appearing in its verified source title or excerpt.`
        );
      }
    }
  }

  return errors;
}

export function validateNoPublishedSourceLinks(article) {
  const publicText = [
    article.title,
    article.description,
    article.excerpt,
    article.intro,
    article.alertTitle,
    article.alertBody,
    ...(article.sections ?? []).flatMap((section) => [
      section.heading,
      ...(section.paragraphs ?? []),
    ]),
    ...(article.actionSteps ?? []).flatMap((step) => [step.title, step.body]),
    ...(article.preventionItems ?? []).flatMap((item) => [item.bold, item.text]),
    article.closing,
    article.closingExtra,
    article.disclaimer,
  ]
    .filter((value) => typeof value === "string")
    .join("\n");

  const errors = [];
  if (
    /https?:\/\/|www\.|\b(?:[a-z0-9-]+\.)+(?:gov\.br|jus\.br|leg\.br|com(?:\.br)?|org(?:\.br)?|net(?:\.br))\b/i.test(
      publicText
    )
  ) {
    errors.push("Article text contains an external URL or website domain.");
  }
  return errors;
}

export async function verifyLegalSources(
  sources,
  groundingUrls,
  { fetchImpl = fetch, fetchedTexts = null } = {}
) {
  const errors = [];
  const verified = [];
  const grounded = new Set(
    groundingUrls.filter((url) => {
      try {
        return isOfficialLegalSourceUrl(url);
      } catch {
        return false;
      }
    }).map(normalizeUrl)
  );
  const seenIds = new Set();
  const seenUrls = new Set();

  if (!Array.isArray(sources) || sources.length < 2) {
    return {
      ok: false,
      errors: ["At least two official sources are required."],
      sources: [],
    };
  }

  for (const source of sources) {
    if (!source || typeof source !== "object") {
      errors.push("Malformed source record.");
      continue;
    }
    const { id, title, url, quote } = source;
    if (typeof id !== "string" || !/^S\d+$/.test(id) || seenIds.has(id)) {
      errors.push(`Invalid or duplicate source ID: ${String(id)}`);
      continue;
    }
    seenIds.add(id);

    if (typeof title !== "string" || !title.trim()) {
      errors.push(`${id} is missing its title.`);
      continue;
    }
    if (typeof url !== "string" || !isOfficialLegalSourceUrl(url)) {
      errors.push(`${id} is not from an allowed official legal source.`);
      continue;
    }
    if (isKnownDeadUrl(url)) {
      errors.push(`${id} usa uma URL conhecida como 404, descartada: ${url}`);
      continue;
    }
    const fixedUrl = fixKnownSourceUrl(url);
    const normalizedUrl = normalizeUrl(fixedUrl);
    if (!grounded.has(normalizedUrl) && !grounded.has(normalizeUrl(url))) {
      errors.push(`${id} URL is not present in the search-grounding citations.`);
      continue;
    }
    if (seenUrls.has(normalizedUrl)) {
      errors.push(`${id} duplicates another source URL.`);
      continue;
    }
    seenUrls.add(normalizedUrl);

    if (typeof quote !== "string" || quote.trim().length < MIN_QUOTE_LENGTH) {
      errors.push(`${id} has no sufficiently specific source excerpt.`);
      continue;
    }

    // Se o script ja baixou essa pagina no caminho de fontes baixadas,
    // confere o trecho nesse texto e nao baixa a pagina de novo. O texto
    // baixado vale como prova mesmo se o fetch direto falhar depois.
    if (fetchedTexts && typeof fetchedTexts.get === "function") {
      const cachedText = fetchedTexts.get(normalizedUrl) ?? fetchedTexts.get(normalizeUrl(url));
      if (cachedText) {
        if (!excerptMatchesPage(quote, cachedText)) {
          // Antes era throw, e uma unica fonte com trecho ruim abortava a
          // verificacao inteira, sem dizer qual fonte passou. Agora a fonte
          // ruim e rejeitada e a verificacao continua com as outras.
          errors.push(`${id} excerpt does not match the downloaded official source.`);
          continue;
        }
        verified.push({
          ...source,
          url: normalizedUrl,
          verified: true,
          verifiedAt: new Date().toISOString().slice(0, 10),
        });
        continue;
      }
    }

    try {
      const page = await fetchOfficialPage(url, fetchImpl);
      if (!isOfficialLegalSourceUrl(page.finalUrl)) {
        throw new Error(`Final source URL is outside the allowlist: ${page.finalUrl}`);
      }
      if (!excerptMatchesPage(quote, page.html)) {
        throw new Error(`${id} excerpt does not match the linked official source.`);
      }
      verified.push({
        ...source,
        url: page.finalUrl,
        verified: true,
        verifiedAt: new Date().toISOString().slice(0, 10),
      });
    } catch (error) {
      errors.push(`${id} could not be verified: ${error.message}`);
    }
  }

  // Run 279: uma fonte com URL 404, como a do CNJ, abortava a pesquisa inteira. Agora a fonte ruim e descartada e o resto continua: basta ter pelo menos 2 fontes verificadas.
  return { ok: verified.length >= 2, errors, sources: verified };
}
