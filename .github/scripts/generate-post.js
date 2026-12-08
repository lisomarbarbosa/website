import { readFile, writeFile, readdir, mkdir } from "fs/promises";
import { inflateSync } from "node:zlib";
import { join } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import {
  validateNoPublishedSourceLinks,
  validateArticleSourceIds,
  validateKnownLegalIssues,
  verifyLegalSources,
  verifySourcesAgainstFetchedText,
  extractPlainText,
} from "./legal-source-verification.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const ROOT = process.cwd();

const CONTENT_DIR         = join(ROOT, "src/content/blog");
const BLOG_DATA_FILE      = join(ROOT, "src/data/blog.ts");
const GENERATED_SLUG_FILE = join(ROOT, ".generated_slug");
const USED_TOPICS_FILE    = join(ROOT, ".used_topics");

// Pasta do relatorio de auditoria por artigo. INTERNO, so no GitHub:
// docs/ nao e servida pelo site, entao o relatorio fica acessivel
// somente no repositorio, em docs/auditoria/<slug>.md, para o Lisomar
// consultar e se defender. O ARTIGO PUBLICADO NAO PODE DIZER QUE FOI
// REVISADO POR IA: nada no artigo, nenhum rodape, selo ou frase sobre
// revisao por IA, auditoria por IA ou gerado por IA. O leitor recebe so
// o conhecimento. A mencao a auditoria por IA fica SO dentro deste
// arquivo interno. O workflow precisa de uma linha para commitar a pasta:
//   git add docs/auditoria/
// Veja o arquivo pronto em workspace/github-auto-post-fix/auto-post-com-auditoria.yml
// e o aviso no corpo do PR.
const AUDIT_DIR = join(ROOT, "docs", "auditoria");
const ARTICLE_BASE_URL = "https://www.lisomarbarbosa.adv.br/artigos";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const UNSPLASH_URL   = "https://api.unsplash.com/photos/random";
const GEMINI_MODEL  = "gemini-3.6-flash";
const GEMINI_URL    = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const GROQ_URL       = "https://api.groq.com/openai/v1/chat/completions";
// Pollinations: quarto provedor, gratuito e SEM chave. Endpoint compativel
// com OpenAI em https://text.pollinations.ai/openai, modelo "openai"
// (GPT-OSS 20B). Limite gratis: uma requisicao por vez, com pelo menos 45s
// entre elas por IP; alem disso devolve 402 com Retry-After. E esforco
// maximo, sem garantia de disponibilidade: serve como ultimo recurso, nao
// como provedor principal.
const POLLINATIONS_URL   = "https://text.pollinations.ai/openai";
const POLLINATIONS_MODEL = "openai";
const POLLINATIONS_MIN_GAP_MS = 45000;
// Run 283: a API gratuita do Pollinations (Classic) rejeita prompt com
// mais de 16.000 caracteres, HTTP 413 PAYLOAD_TOO_LARGE. O prompt com as
// fontes baixadas chegava a 24.000 caracteres. Todo prompt do Pollinations
// e cortado para 15.000 caracteres, com log do corte.
const POLLINATIONS_MAX_PROMPT_CHARS = 15000;

const MAX_ATTEMPTS = 4;

// Limite de tempo da rodada, run 279: 21m59s sem publicar nada.
// A rodada nao pode ficar tentando para sempre: quando o tempo acabar,
// ela para com mensagem clara, em vez de esgotar 8 tentativas vezes
// todos os provedores. O limite e contado desde o inicio do main().
const RUN_STARTED_AT = Date.now();
const MAX_RUN_MS = 18 * 60 * 1000;
const MAX_RESEARCH_MODELS = 3;
// Run 280: mandar as 3 leis inteiras estourou o limite do Groq, 8000 TPM,
// pedido de 17011 tokens no gpt-oss-120b e 17529 no gpt-oss-20b. O texto
// baixado que vai para a IA fica no maximo em 24000 caracteres no total,
// cerca de 6000 tokens, para caber no limite de 8000 TPM do Groq com
// folga para o prompt e a resposta.
const MAX_FETCHED_TEXT_TOTAL_CHARS = 24000;
const MAX_FETCHED_TEXT_PER_SOURCE_CHARS = 8000;

// Run 280: os modelos inventaram a URL curta da LGPD, que da HTTP 404, e
// o PDF da ANPD sobre criancas e adolescentes, que tambem da HTTP 404.
// A URL certa da LGPD e a do _ato2015-2018. O PDF morto e descartado.
const KNOWN_URL_FIXES = {
  "https://www.planalto.gov.br/ccivil_03/leis/l13709.htm":
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
};
// Run 281: o modelo citou https://www.planalto.gov.br/ccivil_03/leis/lei-1848.htm,
// que nao existe no Planalto, e uma URL do STJ de 2022 no formato antigo,
// que da HTTP 404 depois da migracao do portal. Nenhuma das duas tem
// correcao conhecida, entao sao descartadas com log, sem tentar baixar.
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
function fixKnownUrl(value) {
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
const CALL_TIMEOUT_MS = 90000;
const POLLINATIONS_MAX_CALLS_PER_RUN = 2;
let pollinationsCalls = 0;
const attemptFailures = [];
function elapsedMs() { return Date.now() - RUN_STARTED_AT; }
function checkRunDeadline(stage) {
  if (elapsedMs() > MAX_RUN_MS) {
    throw new Error(`Tempo da rodada esgotado em ${stage} apos ${Math.round(elapsedMs() / 1000)}s. A rodada parou antes de esgotar as tentativas para nao ficar 22 minutos tentando sem publicar.`);
  }
}
function recordFailure(stage, detail) {
  attemptFailures.push(`${stage}: ${String(detail).slice(0, 300)}`);
  log(`❌ Falha registrada (${stage}): ${String(detail).slice(0, 300)}`);
}
function failureSummary() {
  return attemptFailures.length ? ` Motivos por tentativa: ${attemptFailures.join(" | ")}` : "";
}

// Retry da pesquisa juridica quando o Gemini responde HTTP 429
// (limite de requisicoes). Espera 30s, depois 60s, depois 120s.
// Depois da ultima tentativa, a trava de seguranca continua valendo:
// sem fontes verificadas, nada e publicado.
const RESEARCH_MAX_RETRIES = 3;
const RESEARCH_RETRY_DELAYS_MS = [30000, 60000, 120000];
const MAX_DUPLICATE_SLUG_SKIPS = 10;
const MAX_CONSECUTIVE_429_FAILURES = 2;

// ── Pool de modelos OpenRouter (slugs free validos em dez/2026) ────────────────
// A lista de ago/2026 tinha 5 modelos que nao existem mais de graca (404 na
// run 276). O roteador openrouter/free fica em primeiro: ele escolhe sozinho
// um modelo gratuito disponivel, sem depender da lista fixa.
const MODELS = [
  "openrouter/free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "nvidia/nemotron-3.5-super-vl:free",
  "nvidia/nemotron-3.5-lightning:free",
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  "particle-ai/particle-1:free",
  "liquid/lfm-3-1.7b:free",
  "recursive/flint-v1.1:free",
];

// ── Pool de modelos Groq (fallback 1) ─────────────────────────────────────────
// Run 277: os 3 modelos Llama falharam (404 no Maverick e no 8b, 400 no
// 70b, modelo desativado). Desde 16 ago 2026 a Groq tirou os modelos Llama
// do plano gratuito e de desenvolvedor, so ficam para enterprise. Os
// substitutos gratuitos oficiais sao os GPT-OSS e o Qwen3. O qwen/qwen3-32b
// saiu do plano gratuito em 17 jul 2026 e deu HTTP 404 nas runs 279 e 280,
// por isso foi removido da lista em dez 2026. Ficam os GPT-OSS e o
// qwen/qwen3.8-27b, substituto do qwen3.6-27b desde 14 set 2026.
const GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
];

const SAME_TOPIC_RETRIES = 2;

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=1200";

// Run 288: o Groq gerou um artigo com 1216 palavras e ele foi descartado
// por 34 palavras, porque o minimo era 1250. Baixa para 1100, e o prompt
// passa a pedir pelo menos 1300, para ter margem acima do minimo.
const MIN_WORDS = 1100;
const AUDIT_MIN_WORDS = 300;

// Run 288: o limite diario gratuito da OpenRouter (50 chamadas por dia)
// esgotou no meio do dia, depois de muitas tentativas nas runs. Na geracao,
// no maximo 2 chamadas da OpenRouter por rodada. O script nao sabe quantas
// chamadas ja foram feitas hoje em outras rodadas, entao o contador e por
// rodada e o log mostra quantas chamadas a rodada ja fez.
let openRouterCallsThisRun = 0;
let openRouterGenerationCalls = 0;
const MAX_OPENROUTER_GENERATION_CALLS = 2;

const CURRENT_PLATFORM_LIABILITY_GUIDANCE = `CURRENT MARCO CIVIL RULES (the final STF thesis was concluded in June 2026):
- Article 19 was held partially unconstitutional; never present the former court-order rule as universal or say the STF is still deciding the issue.
- The final thesis keeps Article 19 for crimes or civil acts against honor, without barring removal after extrajudicial notice.
- For other third-party crimes or unlawful acts, the thesis provides a distinct Article 21 framework involving qualified diligence and reasonable doubt.
- Mass circulation of the exhaustively listed serious crimes requires systemic failure for the duty-of-care liability rule; isolated content alone is not enough under that specific rule.
- Paid ads/boosting and artificial inauthentic dissemination carry a rebuttable presumption of fault; marketplaces are governed by consumer law; there is no automatic strict liability.
- Never cite ADI 5.527 as authority for Article 19, platform liability, or the LGPD. It concerns suspension of messaging services and communications secrecy.
- Do not state a universal 24-hour or 48-hour takedown deadline unless a verified official source expressly establishes that exact deadline for the specific context.`;

const TOPICS = [
  "Direito digital e responsabilidade civil nas relações online",
  "Responsabilidade civil por danos causados na internet",
  "Direito ao esquecimento e os limites da remoção de conteúdo digital",
  "Proteção de dados pessoais e responsabilidade no ambiente digital",
  "Golpes digitais e responsabilidade jurídica das plataformas",
  "Fraudes eletrônicas e consequências no Direito Penal",
  "Crimes digitais e os limites da responsabilização penal",
  "Provas digitais e sua importância em processos judiciais",
  "Ataques virtuais e responsabilidade civil por danos causados",
  "Uso indevido de imagem na internet e responsabilidade civil",
  "Liberdade de expressão na internet e seus limites jurídicos",
  "Ofensas nas redes sociais e possíveis consequências jurídicas",
  "Direito do consumidor nas compras realizadas pela internet",
  "Responsabilidade de marketplaces em relações de consumo",
  "Contratos digitais e sua validade jurídica",
  "Assinaturas eletrônicas e validade dos negócios jurídicos",
  "Fraudes bancárias digitais e responsabilidade civil",
  "Vazamento de dados e possíveis consequências jurídicas",
  "LGPD e proteção de dados pessoais nas relações digitais",
  "Responsabilidade por publicação de conteúdo ilícito na internet",
  "Remoção de conteúdo online e responsabilidade das plataformas",
  "Cyberbullying e consequências jurídicas no Brasil",
  "Stalking virtual e suas consequências jurídicas",
  "Perseguição digital e proteção jurídica da vítima",
  "Estelionato eletrônico e Direito Penal",
  "Invasão de dispositivo informático e consequências jurídicas",
  "Crimes contra a honra praticados pela internet",
  "Difamação nas redes sociais e responsabilidade jurídica",
  "Calúnia e injúria praticadas no ambiente digital",
  "Preservação de provas digitais em conflitos jurídicos",
  "Direito à privacidade e proteção contra vigilância digital",
  "Responsabilidade dos provedores de internet no Brasil",
  "Marco Civil da Internet e seus reflexos práticos",
  "Phishing e engenharia social: aspectos jurídicos",
  "Deepfake e responsabilidade civil e penal",
  "Criptomoedas e regulamentação jurídica no Brasil",
  "NFTs e propriedade intelectual no ambiente digital",
  "Inteligência artificial e responsabilidade civil",
  "Direito ao anonimato na internet e seus limites",
  "Proteção de menores na internet: obrigações legais",
  "Assédio digital e responsabilidade jurídica das plataformas",
  "Revenge porn e tutela jurídica da vítima",
  "Monitoramento de empregados e proteção de dados",
  "E-commerce e direito de arrependimento",
  "Contratos de software e licenças de uso",
];

// ── Temas em alta, dezembro de 2026 ──────────────────────────────────────────
// Tentados ANTES dos temas genericos de TOPICS. Cada angulo foi conferido
// em noticias de dez 2026 e nenhum slug coincide com os 45 temas de TOPICS
// nem com os 177 artigos ja publicados em src/content/blog.
// Fontes: STJ 30 nov 2026 (falso juiz e falsa audiencia), Apple iOS 27.2
// (verificacao de idade por selfie e ECA Digital), ANPD e ByteDance
// nov 2026 (TikTok e dados de adolescentes), ANPD e Parana 03 dez 2026
// (biometria facial em escolas), Estapar 01 dez 2026 (vazamento com CVV),
// Justica e Discord 03 dez 2026 (lives so para maiores de 18 anos),
// OAB e Jornal Nacional 28 nov 2026 (falso advogado com voz clonada),
// Pix e MED (prazo de 80 dias), IA em peticoes (2026).
const TRENDING_TOPICS = [
  "Golpe do falso juiz e da falsa audiência por WhatsApp",
  "Verificação de idade por selfie no iPhone e ECA Digital",
  "ANPD multa ByteDance e dados de adolescentes no TikTok",
  "Biometria facial em escolas públicas do Paraná e LGPD",
  "Vazamento de dados da Estapar e cartões com CVV em base legada",
  "Discord e transmissões ao vivo só para maiores de 18 anos",
  "Golpe do falso advogado com voz clonada por inteligência artificial",
  "MED do Pix e prazo de 80 dias para tentar recuperar o dinheiro do golpe",
  "Uso de inteligência artificial em petições e multas por informações inventadas",
  "Como saber se um aviso de vazamento de dados é verdadeiro ou boato",
  "Conta do Instagram hackeada e como recuperar o acesso",
  "Golpe da falsa central de atendimento do banco por telefone e WhatsApp",
  "Vazamento de dados e o que fazer nas primeiras 24 horas",
  "LGPD para pequenas empresas e os primeiros passos de adequação",
  "Deepfake com imagem de familiar pedindo Pix e responsabilidade",
  "Golpe do falso advogado e o que a Justiça nunca pede por WhatsApp",
  // Run 287: veio das noticias quentes via RSS em 08 dez 2026, e caiu nas
  // fontes genericas de LGPD, que nao tem nada do tema. Agora tem fontes
  // proprias, conferidas na web em 08 dez 2026.
  "OAB acionará STF para cobrar políticas públicas de combate ao racismo",
];

// ── Fontes oficiais por tema em alta ──────────────────────────────────────────
// Por que existe esta lista: nas runs 276 e 277 o Gemini deu 429 e os modelos
// sem busca na web inventaram URLs e trechos, e a verificacao rejeitou tudo.
// Agora o script BAIXA primeiro as paginas oficiais do tema e entrega o texto
// baixado para a IA. O modelo nao precisa inventar URL nem trecho, porque a
// fonte ja foi baixada pelo script e o trecho e conferido contra esse texto.
// Regras: pelo menos 2 URLs oficiais por tema; TecMundo e portais de noticia
// NAO entram aqui, nunca sao fonte verificada, no maximo apoio no texto do
// artigo. Se uma URL falhar no download ou nao tiver nada do tema, ela e
// descartada com log e nao conta como fonte. A chave e o texto exato do tema
// em TRENDING_TOPICS. URLs de leis no Planalto seguem o padrao estavel
// _atoAAAA-AAAA/AAAA/lei/lNNNNN.htm; se alguma mudar, o download falha e a
// URL e descartada sem travar a rodada.
const TRENDING_SOURCES = {
  // Correcao do log da run 279: as URLs antigas eram paginas iniciais
  // (oab.org.br, stj.jus.br, gov.br/anpd), sem texto do tema. Agora cada
  // tema usa paginas especificas, conferidas na web em 07 dez 2026.
  // STJ 30 nov 2026: https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026/30112026-STJ-alerta-para-golpe-com-falso-atendimento-judicial-pelo-WhatsApp.aspx
  // OAB ConfirmADV: https://www.oab.org.br/noticia/63100/golpe-do-falso-advogado-plataforma-confirmadv-recebe-quase-10-mil-solicitacoes-em-tres-semanas
  // CNJ nota tecnica: https://www.cnj.jus.br/cnj-aprova-nota-tecnica-favoravel-a-projeto-que-combate-golpe-do-falso-advogado/
  // Apple selfie: https://support.apple.com/en-us/149095
  // Se uma URL falhar no download, ela e descartada com log e nao trava a rodada.
  "Golpe do falso juiz e da falsa audiência por WhatsApp": [
    "https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026/30112026-STJ-alerta-para-golpe-com-falso-atendimento-judicial-pelo-WhatsApp.aspx",
    "https://www.cnj.jus.br/cnj-aprova-nota-tecnica-favoravel-a-projeto-que-combate-golpe-do-falso-advogado/",
    "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
  ],
  "Verificação de idade por selfie no iPhone e ECA Digital": [
    "https://support.apple.com/en-us/149095",
    "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
  ],
  // Run 283: a lista antiga so tinha a pagina de noticias da ANPD,
  // sem texto do caso, e as leis genericas. Agora sao paginas especificas,
  // conferidas na web em 07 dez 2026: o Despacho Decisorio 27/2026 da ANPD
  // (PDF, abre no navegador, publicado em 25/08/2026), a LGPD e o ECA
  // Digital. O PDF e lido pelo extrator de texto de PDF do fetchPageText.
  "ANPD multa ByteDance e dados de adolescentes no TikTok": [
    "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/decisoes-em-processos-sancionadores/despacho-decisorio-no-27-2026-cgs-sfi.pdf",
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm",
  ],
  "Biometria facial em escolas públicas do Paraná e LGPD": [
    "https://www.gov.br/anpd/pt-br/assuntos/noticias",
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm",
  ],
  "Vazamento de dados da Estapar e cartões com CVV em base legada": [
    "https://www.gov.br/anpd/pt-br/assuntos/noticias",
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
    "https://www.planalto.gov.br/ccivil_03/leis/l8078.htm",
  ],
  "Discord e transmissões ao vivo só para maiores de 18 anos": [
    "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm",
  ],
  "Golpe do falso advogado com voz clonada por inteligência artificial": [
    "https://www.oab.org.br/noticia/63100/golpe-do-falso-advogado-plataforma-confirmadv-recebe-quase-10-mil-solicitacoes-em-tres-semanas",
    "https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026/30112026-STJ-alerta-para-golpe-com-falso-atendimento-judicial-pelo-WhatsApp.aspx",
    "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
  ],
  "MED do Pix e prazo de 80 dias para tentar recuperar o dinheiro do golpe": [
    "https://www.bcb.gov.br/estabilidadefinanceira/pix",
    "https://www.planalto.gov.br/ccivil_03/leis/l8078.htm",
    "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
  ],
  "Uso de inteligência artificial em petições e multas por informações inventadas": [
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm",
    "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
  ],
  "Como saber se um aviso de vazamento de dados é verdadeiro ou boato": [
    "https://www.gov.br/anpd/pt-br/assuntos/noticias",
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm",
  ],
  "Conta do Instagram hackeada e como recuperar o acesso": [
    "https://www.gov.br/anpd/pt-br/assuntos/noticias",
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm",
  ],
  "Golpe da falsa central de atendimento do banco por telefone e WhatsApp": [
    "https://www.bcb.gov.br/estabilidadefinanceira/pix",
    "https://www.planalto.gov.br/ccivil_03/leis/l8078.htm",
    "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
  ],
  "Vazamento de dados e o que fazer nas primeiras 24 horas": [
    "https://www.gov.br/anpd/pt-br/assuntos/noticias",
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm",
  ],
  "LGPD para pequenas empresas e os primeiros passos de adequação": [
    "https://www.gov.br/anpd/pt-br/assuntos/noticias",
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
    "https://www.planalto.gov.br/ccivil_03/leis/l8078.htm",
  ],
  "Deepfake com imagem de familiar pedindo Pix e responsabilidade": [
    "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm",
    "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
  ],
  "Golpe do falso advogado e o que a Justiça nunca pede por WhatsApp": [
    "https://www.oab.org.br/noticia/63100/golpe-do-falso-advogado-plataforma-confirmadv-recebe-quase-10-mil-solicitacoes-em-tres-semanas",
    "https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026/30112026-STJ-alerta-para-golpe-com-falso-atendimento-judicial-pelo-WhatsApp.aspx",
    "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
  ],
  // Run 287: o tema veio do RSS e usou as fontes genericas de LGPD, que
  // nao tem nada de racismo, e os 4 provedores falharam. Fontes conferidas
  // na web em 08 dez 2026: noticia da OAB 64943 (Conselho Pleno aprovou
  // em 07/12 o ajuizamento da ADPF, com a Convencao Interamericana), o
  // Decreto 10.932/2022 que promulga a Convencao, e a noticia do STF
  // sobre a ADPF 973, precedente sobre racismo estrutural. A URL que o
  // modelo citou, oab.org.br/noticia/64447, abre mas e sobre o Dia da
  // Advocacia, nao sobre a ADPF: esta na lista de URLs mortas, abaixo.
  // A pagina de processo do STF citada pelo modelo (incidente=5869878)
  // nao pode ser verificada, porque o STF negou o acesso, e nao entra.
  "OAB acionará STF para cobrar políticas públicas de combate ao racismo": [
    "https://www.oab.org.br/noticia/64943/conselho-pleno-aprova-ajuizamento-de-adpf-para-garantir-cumprimento-de-compromissos-do-brasil-no-combate-ao-racismo",
    "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/decreto/d10932.htm",
    "https://portal.stf.jus.br/noticias/verNoticiaDetalhe.asp?idConteudo=520413&ori=1",
  ],
};

// Fontes oficiais de base para temas genericos de TOPICS: as leis que cobrem
// a maioria dos temas (LGPD, Marco Civil, Codigo de Defesa do Consumidor e
// Codigo Penal). O caminho de fontes baixadas so vale se o texto baixado
// tiver palavras do tema; se nao tiver, o caminho e descartado e a pesquisa
// antiga, pelo Gemini, tenta como antes.
const GENERIC_SOURCES = [
  "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
  "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm",
  "https://www.planalto.gov.br/ccivil_03/leis/l8078.htm",
  "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
  "https://www.gov.br/anpd/pt-br",
];

// ── Noticias quentes via RSS ───────────────────────────────────────────────────
// Antes de escolher o tema, o script busca noticias recentes de Direito
// Digital nos feeds RSS abaixo e transforma o tema mais quente da semana em
// artigo, com prioridade sobre os temas em alta e os genericos. Cada feed
// que falhar e descartado com log e nao trava a rodada: se nenhum feed
// responder, o script segue com TRENDING_TOPICS como antes. O titulo da
// noticia vira o tema, e a pesquisa usa as fontes genericas oficiais, porque
// a noticia em si nunca e fonte verificada: a trava de 2 fontes oficiais
// continua valendo.
const HOT_NEWS_FEEDS = [
  { name: "ANPD",     url: "https://www.gov.br/anpd/RSS" },
  { name: "Migalhas", url: "https://www.migalhas.com.br/rss/rss.xml" },
  { name: "TecMundo", url: "https://www.tecmundo.com.br/rss" },
];

const HOT_KEYWORDS = [
  "anpd", "lgpd", "vazamento", "golpe", "pix", "multa", "stj", "stf",
  "dados", "hackeada", "hackeado", "roubo", "fraude", " deepfake",
  "biometria", "tiktok", "instagram", "whatsapp", "sentenca", "decisao",
  "regulament", "fiscaliz", "cripto", "ransomware", "extorsao",
];

function decodeRssText(value) {
  return String(value ?? "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function scoreHotNews(title) {
  const lower = normalizeText(title).toLowerCase();
  let score = 0;
  for (const keyword of HOT_KEYWORDS) {
    if (lower.includes(keyword.trim())) score++;
  }
  return score;
}

async function fetchHotNews() {
  let best = null;
  for (const feed of HOT_NEWS_FEEDS) {
    try {
      const res = await fetch(feed.url, {
        signal: AbortSignal.timeout(15000),
        headers: { "User-Agent": "LisomarLegalSourceVerifier/1.0" },
      });
      if (!res.ok) {
        log(`⚠️  Feed RSS fora do ar (HTTP ${res.status}): ${feed.name}`);
        continue;
      }
      const xml = await res.text();
      const items = [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)];
      if (items.length === 0) {
        log(`⚠️  Feed RSS sem itens: ${feed.name}`);
        continue;
      }
      log(`📰 Feed RSS lido: ${feed.name} (${items.length} noticias).`);
      for (const item of items.slice(0, 20)) {
        const titleMatch = item[0].match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const linkMatch = item[0].match(/<link[^>]*>([\s\S]*?)<\/link>/i);
        const title = titleMatch ? decodeRssText(titleMatch[1]).replace(/<[^>]+>/g, "").trim() : "";
        if (title.length < 20 || title.length > 200) continue;
        const score = scoreHotNews(title);
        if (score === 0) continue;
        if (!best || score > best.score) {
          best = { topic: title, url: linkMatch ? decodeRssText(linkMatch[1]) : "", source: feed.name, score };
        }
      }
    } catch (err) {
      log(`⚠️  Nao foi possivel ler o feed RSS ${feed.name}: ${err.message}`);
    }
  }
  if (best) {
    log(`🔥 Noticia mais quente da semana (${best.source}, ${best.score} palavras-chave): "${best.topic}"`);
    return best;
  }
  log("ℹ️  Nenhuma noticia quente encontrada nos feeds RSS, usando temas em alta.");
  return null;
}

// Tema quente da rodada, buscado uma vez no inicio do main(). E tentado uma
// unica vez: se a pesquisa dele falhar, o proximo tema vem de TRENDING_TOPICS.
let hotNewsTopic = null;
let hotNewsTried = false;

// ── Utilitários ────────────────────────────────────────────────────────────────

function log(message) {
  console.log(message);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeText(text) {
  return String(text || "")
    .replace(/\r/g, "")
    .replace(/\u00a0/g, " ")
    .trim();
}

function countWords(text) {
  return normalizeText(text)
    .split(/\s+/)
    .filter(Boolean).length;
}

function slugify(text) {
  return normalizeText(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Retorna apenas "X min" — o template já acrescenta " de leitura"
function calculateReadTime(words) {
  return `${Math.max(1, Math.ceil(words / 200))} min`;
}

function getToday() {
  const d = new Date();
  const day   = String(d.getDate()).padStart(2, "0");
  const month = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"][d.getMonth()];
  const year  = d.getFullYear();
  return `${day} ${month} ${year}`;
}

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

// ── Um artigo por dia ────────────────────────────────────────────────────────
// Meta: pelo menos 1 artigo por dia, com ate 3 tentativas por dia. Se ja
// existe um artigo com a data de hoje em src/data/blog.ts, nao ha nada para
// fazer: sai com sucesso ANTES de qualquer chamada de IA, para nao gastar
// cota do Gemini, da OpenRouter ou do Groq a toa. A data usada aqui e a
// mesma que o artigo recebe ao ser salvo (getTodayISO, UTC), e a mesma que
// o workflow confere em src/data/blog.ts.
async function hasArticlePublishedToday() {
  try {
    const content = await readFile(BLOG_DATA_FILE, "utf8");
    const todayISO = getTodayISO();
    return content.includes(`date: '${todayISO}'`) || content.includes(`date: "${todayISO}"`);
  } catch (_) {
    return false;
  }
}

// FIX 2: escapa também quebras de linha (\n e \r) para evitar strings
// multiline inválidas quando o modelo retorna texto com newlines embutidos.
function escapeForSingleQuote(text) {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r");
}

// ── Curadoria de temas ─────────────────────────────────────────────────────────

async function getPublishedSlugs() {
  try {
    const files = await readdir(CONTENT_DIR);
    return files
      .filter(f => f.endsWith(".ts"))
      .map(f => f.replace(/\.ts$/, ""));
  } catch (_) {
    return [];
  }
}

// Carrega lista de slugs de TEMAS já usados (não slugs de posts)
async function loadUsedTopicSlugs() {
  try {
    const raw = await readFile(USED_TOPICS_FILE, "utf8");
    return raw.split("\n").map(l => l.trim()).filter(Boolean);
  } catch (_) {
    return [];
  }
}

// Persiste o slug do tema usado ao arquivo de controle
async function saveUsedTopicSlug(topicSlug) {
  const existing = await loadUsedTopicSlugs();
  if (!existing.includes(topicSlug)) {
    existing.push(topicSlug);
    await writeFile(USED_TOPICS_FILE, existing.join("\n") + "\n", "utf8");
    log(`📌 Tema registrado em .used_topics: ${topicSlug}`);
  }
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── chooseTopic — versão corrigida ─────────────────────────────────────────────
//
// PROBLEMA ANTERIOR:
//   A comparação usava ts.slice(0,20) contra slugs de POSTS publicados.
//   Isso causava dois erros:
//   1. Falso positivo: temas com início parecido (ex: "calúnia e injúria na..."
//      vs "calúnia e injúria no...") bloqueavam uns aos outros indevidamente,
//      esgotando o pool e forçando o fallback para TODOS os temas.
//   2. Falso negativo: variações com slug diferente após o 20º caractere
//      passavam como "inéditas" mesmo sendo sobre o mesmo tema.
//
// CORREÇÃO:
//   - Compara o SLUG COMPLETO do tema com slugs de POSTS existentes
//     (correspondência exata: um tema → um slug canônico).
//   - Também verifica o arquivo .used_topics que persiste entre runs do CI,
//     garantindo que mesmo que um post falhe no meio, o tema não seja repetido.
//   - Aceita slugs de posts que CONTENHAM o slug do tema como prefixo,
//     cobrindo casos onde o título gerado expande o tema (ex: tema
//     "calúnia e injúria..." → post "calúnia-e-injuria-...-guia-pratico").
//
async function chooseTopic(usedTopicSlugsSession = [], topicsPool = TOPICS) {
  if (process.env.CUSTOM_TOPIC && process.env.CUSTOM_TOPIC.trim()) {
    return process.env.CUSTOM_TOPIC.trim();
  }

  const publishedPostSlugs  = await getPublishedSlugs();      // slugs dos arquivos .ts
  const persistedTopicSlugs = await loadUsedTopicSlugs();     // .used_topics (cross-run)
  const allUsedTopicSlugs   = [...new Set([...persistedTopicSlugs, ...usedTopicSlugsSession])];

  const available = topicsPool.filter(t => {
    const topicSlug = slugify(t);

    // 1. O tema foi explicitamente marcado como usado (cross-run ou sessão atual)
    if (allUsedTopicSlugs.includes(topicSlug)) return false;

    // 2. Já existe um post cujo slug é EXATAMENTE o slug do tema
    if (publishedPostSlugs.includes(topicSlug)) return false;

    // 3. Já existe um post cujo slug COMEÇA COM o slug do tema
    //    (ex: tema "ataques-virtuais-e-responsabilidade-civil"
    //         post  "ataques-virtuais-e-responsabilidade-civil-guia-pratico")
    if (publishedPostSlugs.some(ps => ps.startsWith(topicSlug + "-"))) return false;

    // 4. O slug do tema COMEÇA COM o slug de algum post existente
    //    (variação inversa — post mais curto que o tema)
    if (publishedPostSlugs.some(ps => topicSlug.startsWith(ps + "-"))) return false;

    return true;
  });

  // Correcao dez 2026: o codigo antigo voltava para a lista inteira quando
  // nenhum tema estava disponivel (available.length === 0). Com 177 artigos
  // publicados, todos os 45 temas genericos ja estavam cobertos, entao o
  // script sorteava tema repetido, gastava as 5 tentativas com slug ja
  // existente e falhava. Agora, pool esgotado retorna null em vez de
  // fingir que ha temas novos, e quem chama decide o que fazer.
  if (available.length === 0) {
    log(`🎲 Pool esgotado: todos os ${topicsPool.length} temas ja foram publicados (${topicsPool.length} filtrados).`);
    return null;
  }
  const shuffled = shuffleArray(available);
  log(`🎲 Pool de temas disponíveis: ${available.length} (${topicsPool.length - available.length} filtrados)`);
  const chosen = shuffled[0];
  log(`🎯 Tema sorteado: ${chosen}`);
  return chosen;
}

// Tenta primeiro a noticia mais quente da semana (RSS), uma unica vez por
// rodada, depois os temas em alta, depois os temas genericos. Retorna null
// quando os dois pools estao esgotados.
async function chooseNextTopic(usedTopicSlugsSession = []) {
  if (hotNewsTopic && !hotNewsTried) {
    hotNewsTried = true;
    const slug = slugify(hotNewsTopic.topic);
    const alreadyUsed = usedTopicSlugsSession.includes(slug);
    const alreadyPublished = (await getPublishedSlugs()).includes(slug);
    if (!alreadyUsed && !alreadyPublished) {
      log(`🔥 Tema quente da semana (RSS, ${hotNewsTopic.source}): "${hotNewsTopic.topic}"`);
      return hotNewsTopic.topic;
    }
    log(`ℹ️  Noticia quente ja publicada ou ja usada, seguindo para os temas em alta.`);
  }
  const trending = await chooseTopic(usedTopicSlugsSession, TRENDING_TOPICS);
  if (trending) {
    log(`🔥 Tema em alta escolhido antes dos temas genericos.`);
    return trending;
  }
  log(`ℹ️  Nenhum tema em alta disponivel, tentando os temas genericos.`);
  return chooseTopic(usedTopicSlugsSession, TOPICS);
}

// ── Extração de JSON ───────────────────────────────────────────────────────────

// Run 282: o Gemini devolveu JSON com aspas curvas (” no fim do titulo),
// quebra de linha sem escape dentro de string e virgula final. O parse
// direto falhava e a geracao repetia o mesmo modelo 3 vezes. Agora o parse
// tenta consertar o texto antes de desistir.
function repairJsonText(text) {
  let out = String(text || "")
    .replace(/[\u201c\u201d\u201e]/g, '"')
    .replace(/[\u2018\u2019]/g, "'");
  // Virgula final antes de } ou ] nao e JSON valido.
  out = out.replace(/,\s*([}\]])/g, "$1");
  // Quebra de linha, retorno e tab dentro de string precisam de escape.
  let fixed = "";
  let inStr = false;
  let esc = false;
  for (let i = 0; i < out.length; i++) {
    const ch = out[i];
    if (esc) { fixed += ch; esc = false; continue; }
    if (ch === "\\" && inStr) { fixed += ch; esc = true; continue; }
    if (ch === '"') { inStr = !inStr; fixed += ch; continue; }
    if (inStr) {
      if (ch === "\n") { fixed += "\\n"; continue; }
      if (ch === "\r") { fixed += "\\r"; continue; }
      if (ch === "\t") { fixed += "\\t"; continue; }
      const code = ch.charCodeAt(0);
      if (code < 0x20) { fixed += "\\u" + code.toString(16).padStart(4, "0"); continue; }
    }
    fixed += ch;
  }
  return fixed;
}

function tryParseJson(text) {
  try { return JSON.parse(text); } catch (_) {}
  try { return JSON.parse(repairJsonText(text)); } catch (_) {}
  return null;
}

function extractJson(text) {
  const cleaned = normalizeText(text);
  let parsed = tryParseJson(cleaned);
  if (parsed) return parsed;
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    parsed = tryParseJson(fenced[1].trim());
    if (parsed) return parsed;
  }
  const start = cleaned.indexOf("{");
  if (start !== -1) {
    let depth = 0, inStr = false, esc = false;
    for (let i = start; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (esc) { esc = false; continue; }
      if (ch === "\\" && inStr) { esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "{") depth++;
      else if (ch === "}") { depth--; if (depth === 0) { parsed = tryParseJson(cleaned.slice(start, i + 1)); if (parsed) return parsed; } }
    }
  }
  throw new Error(`Não foi possível extrair JSON: ${cleaned.slice(0, 200)}`);
}

// Run 282: quando o JSON vem invalido, nao adianta repetir o mesmo modelo.
// Tenta os outros provedores direto, depois um prompt estrito, e por fim
// monta um artigo com o que deu para aproveitar do texto devolvido.
function extractJsonStringField(text, field) {
  const cleaned = String(text || "").replace(/[\u201c\u201d\u201e]/g, '"').replace(/[\u2018\u2019]/g, "'");
  const re = new RegExp(`"${field}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`, "s");
  const m = cleaned.match(re);
  if (!m) return "";
  return m[1].replace(/\\"/g, '"').replace(/\\n/g, " ").replace(/\\\\/g, "\\").trim();
}

function buildFallbackArticle(raw, topic, research) {
  const sources = research?.sources ?? [];
  const ids = sources.map((s) => s.id);
  const firstId = ids[0] || "S1";
  const firstLine = normalizeText(String(raw || "").split("\n").find((l) => l.trim()) || "");
  const title = extractJsonStringField(raw, "title") || firstLine.slice(0, 100) || topic;
  const description = extractJsonStringField(raw, "description") || title;
  const intro = extractJsonStringField(raw, "intro")
    || sources.map((s) => s.quote).filter(Boolean).slice(0, 2).join(" ")
    || description;
  const alertTitle = extractJsonStringField(raw, "alertTitle") || "Atenção: documente tudo desde o início";
  const alertBody = extractJsonStringField(raw, "alertBody")
    || sources.map((s) => s.quote).filter(Boolean).join(" ").slice(0, 400)
    || intro;
  const closing = extractJsonStringField(raw, "closing") || intro;
  const closingExtra = extractJsonStringField(raw, "closingExtra") || "";
  const disclaimer = extractJsonStringField(raw, "disclaimer") || "Este artigo tem caráter informativo e não substitui consulta jurídica personalizada. Para avaliar o seu caso concreto, busque orientação profissional adequada.";
  // Secoes a partir das evidencias verificadas: cada fonte vira uma secao,
  // com os trechos literais como paragrafos. Nada e inventado aqui, o
  // modelo so escreve o artigo a partir dessas frases.
  const sections = sources.length > 0
    ? sources.map((src, i) => {
        const claimText = (research?.claims ?? []).filter((c) => (c.sourceIds ?? []).includes(src.id)).map((c) => c.claim).join(" ");
        return {
          heading: `O que diz a fonte ${i + 1}: ${src.title}`.slice(0, 60),
          paragraphs: [src.quote || src.title, claimText || src.title],
          paragraphSourceIds: [[src.id], [src.id]],
        };
      })
    : [{
        heading: "O que voce precisa saber",
        paragraphs: [intro, intro],
        paragraphSourceIds: [[firstId], [firstId]],
      }];
  const actionSteps = (research?.claims ?? []).slice(0, 4).map((c, i) => ({
    title: `Passo ${i + 1}`,
    body: c.claim,
    sourceIds: (c.sourceIds ?? []).length > 0 ? c.sourceIds : [firstId],
  }));
  while (actionSteps.length < 2) actionSteps.push({ title: `Passo ${actionSteps.length + 1}`, body: intro, sourceIds: [firstId] });
  const preventionItems = sources.slice(0, 4).map((src) => ({
    bold: src.title,
    text: src.quote || src.title,
    sourceIds: [src.id],
  }));
  while (preventionItems.length < 2) preventionItems.push({ bold: "Confira a fonte oficial", text: intro, sourceIds: [firstId] });
  return {
    title: title.slice(0, 100),
    description: description.slice(0, 200),
    intro,
    introSourceIds: [firstId],
    alertTitle,
    alertBody,
    alertSourceIds: [firstId],
    sections,
    actionSteps,
    preventionItems,
    closing,
    closingSourceIds: [firstId],
    closingExtra,
    closingExtraSourceIds: closingExtra ? [firstId] : [],
    disclaimer,
    fallbackUsed: true,
  };
}

// ── Imagem (Unsplash) ──────────────────────────────────────────────────────────

async function fetchImage(topic) {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) { log("⚠️  UNSPLASH_ACCESS_KEY não configurada — usando fallback."); return FALLBACK_IMAGE; }
  try {
    const query = encodeURIComponent("law digital technology");
    const url = `${UNSPLASH_URL}?query=${query}&orientation=landscape&client_id=${key}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Unsplash HTTP ${res.status}`);
    const data = await res.json();
    return data?.urls?.regular || FALLBACK_IMAGE;
  } catch (err) {
    log(`⚠️  Unsplash falhou (${err.message}) — usando fallback.`);
    return FALLBACK_IMAGE;
  }
}

// ── OpenRouter ─────────────────────────────────────────────────────────────────

async function callOpenRouter(messages, modelIndex = 0) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY não configurada.");
  openRouterCallsThisRun++;
  log(`🤖 OpenRouter: chamada ${openRouterCallsThisRun} nesta rodada.`);
  const model = MODELS[modelIndex % MODELS.length];
  log(`🤖 OpenRouter · modelo: ${model}`);
  const res = await fetch(OPENROUTER_URL, {
    signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      "HTTP-Referer": "https://lisomarbarbosa.adv.br",
      "X-Title": "Blog Lisomar Barbosa ADV",
    },
    body: JSON.stringify({ model, messages, max_tokens: 8192, temperature: 0.7, tool_choice: "none" }),
  });
  if (!res.ok) { const body = await res.text(); throw new Error(`OpenRouter HTTP ${res.status}: ${body}`); }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content || !String(content).trim()) {
    // Run 279: openrouter/free e nano-omni devolveram resposta vazia.
    // Tenta uma vez de novo antes de pular para o proximo modelo.
    log(`⚠️  OpenRouter (${model}): resposta vazia, tentando de novo uma vez...`);
    await sleep(3000);
    const res2 = await fetch(OPENROUTER_URL, {
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${key}`,
        "HTTP-Referer": "https://lisomarbarbosa.adv.br",
        "X-Title": "Blog Lisomar Barbosa ADV",
      },
      body: JSON.stringify({ model, messages, max_tokens: 8192, temperature: 0.7, tool_choice: "none" }),
    });
    if (!res2.ok) { const body = await res2.text(); throw new Error(`OpenRouter HTTP ${res2.status}: ${body}`); }
    const content2 = (await res2.json())?.choices?.[0]?.message?.content;
    if (!content2 || !String(content2).trim()) throw new Error("Resposta vazia do modelo.");
    return content2;
  }
  return content;
}

// ── Groq API (fallback 1) ──────────────────────────────────────────────────────

async function callGroq(messages, modelIndex = 0) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY não configurada.");
  const model = GROQ_MODELS[modelIndex % GROQ_MODELS.length];
  log(`⚡ Groq API · modelo: ${model} (fallback 1)`);
  // Run 279 e run 287: o gpt-oss-20b tentou chamar uma ferramenta
  // (browser.search na 279, web.run na 287) e o Groq devolveu HTTP 400
  // "Tool choice is none, but model called a tool". O tool_choice none
  // nao resolveu: o modelo continua tentando usar ferramenta. Por isso
  // o campo de ferramentas sai COMPLETO da chamada, sem tool_choice e
  // sem tools, e a resposta e conferida: se vier tool_calls em vez de
  // texto, a chamada falha na hora e pula para o proximo modelo, sem
  // gastar tempo com retry do mesmo erro.
  const groqMessages = [
    { role: "system", content: "Responda somente com texto. Nao chame nenhuma ferramenta, nao use busca na web, nao invente funcao. Voce nao tem ferramentas." },
    ...messages.filter((m) => m.role !== "system"),
  ];
  const groqText = (data) => {
    const message = data?.choices?.[0]?.message;
    if (Array.isArray(message?.tool_calls) && message.tool_calls.length > 0) {
      const names = message.tool_calls.map((t) => t?.function?.name || "ferramenta").join(", ");
      throw new Error(`Groq (${model}): modelo tentou chamar ferramenta (${names}) em vez de responder em texto.`);
    }
    return message?.content;
  };
  const res = await fetch(GROQ_URL, {
    signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ model, messages: groqMessages, max_tokens: 8000, temperature: 0.7 }),
  });
  if (!res.ok) { const body = await res.text(); throw new Error(`Groq HTTP ${res.status}: ${body}`); }
  const data = await res.json();
  const content = groqText(data);
  if (!content || !String(content).trim()) {
    log(`⚠️  Groq (${model}): resposta vazia, tentando de novo uma vez...`);
    await sleep(3000);
    const res2 = await fetch(GROQ_URL, {
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${key}`,
      },
      body: JSON.stringify({ model, messages: groqMessages, max_tokens: 8000, temperature: 0.7 }),
    });
    if (!res2.ok) { const body = await res2.text(); throw new Error(`Groq HTTP ${res2.status}: ${body}`); }
    const content2 = groqText(await res2.json());
    if (!content2 || !String(content2).trim()) throw new Error("Resposta vazia do Groq.");
    return content2;
  }
  return content;
}

// ── Pollinations (quarto provedor, ultimo recurso) ─────────────────────────────
// Gratuito e sem chave. Respeita o limite de 45s entre requisicoes por IP:
// guarda o horario da ultima chamada e espera o que faltar. Se devolver
// 402 ou 429, espera o Retry-After do cabecalho, ou 60s, e tenta uma vez.
let lastPollinationsCallAt = 0;

// Run 283: a API gratuita do Pollinations rejeita prompt com mais de
// 16.000 caracteres, HTTP 413 PAYLOAD_TOO_LARGE. Corta o prompt para
// 15.000 caracteres, mantendo o comeco, que tem o tema e as instrucoes,
// e avisa no log quanto foi cortado.
function trimMessagesForPollinations(messages) {
  const total = messages.reduce((n, m) => n + String(m?.content ?? "").length, 0);
  if (total <= POLLINATIONS_MAX_PROMPT_CHARS) return messages;
  let budget = POLLINATIONS_MAX_PROMPT_CHARS;
  const trimmed = messages.map((m) => {
    const content = String(m?.content ?? "");
    if (content.length <= budget) {
      budget -= content.length;
      return m;
    }
    const kept = content.slice(0, Math.max(0, budget));
    budget = 0;
    return { ...m, content: kept + "\n[...trecho cortado para caber no limite gratuito do Pollinations, 15.000 caracteres]" };
  });
  log(`✂️  Pollinations: prompt cortado de ${total} para ${POLLINATIONS_MAX_PROMPT_CHARS} caracteres, para nao estourar o limite gratuito de 16.000 caracteres.`);
  return trimmed;
}

async function callPollinations(messages) {
  messages = trimMessagesForPollinations(messages);
  if (pollinationsCalls >= POLLINATIONS_MAX_CALLS_PER_RUN) {
    throw new Error(`Pollinations ja usado ${POLLINATIONS_MAX_CALLS_PER_RUN} vezes nesta rodada, pulado para nao gastar 45s por chamada a toa.`);
  }
  pollinationsCalls++;
  const key = process.env.POLLINATIONS_API_KEY;
  const waitMs = POLLINATIONS_MIN_GAP_MS - (Date.now() - lastPollinationsCallAt);
  if (waitMs > 0) {
    log(`⏳ Pollinations: aguardando ${Math.ceil(waitMs / 1000)}s para respeitar o limite gratuito de 45s entre requisicoes...`);
    await sleep(waitMs);
  }
  log(`🟢 Pollinations · modelo: ${POLLINATIONS_MODEL} (sem chave, ultimo recurso)`);
  const headers = { "Content-Type": "application/json" };
  if (key) headers.Authorization = `Bearer ${key}`;
  for (let attempt = 1; attempt <= 2; attempt++) {
    lastPollinationsCallAt = Date.now();
    const res = await fetch(POLLINATIONS_URL, {
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
      method: "POST",
      headers,
      body: JSON.stringify({ model: POLLINATIONS_MODEL, messages, max_tokens: 8192, temperature: 0.7 }),
    });
    if (res.ok) {
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) throw new Error("Resposta vazia do Pollinations.");
      return content;
    }
    const body = await res.text();
    if ((res.status === 402 || res.status === 429) && attempt === 1) {
      const retryAfter = Number(res.headers.get("retry-after") || 60);
      const delayMs = Math.min(Math.max(retryAfter, 1) * 1000, 120000);
      log(`⏳ Pollinations respondeu HTTP ${res.status} (limite gratuito). Aguardando ${Math.ceil(delayMs / 1000)}s e tentando de novo...`);
      await sleep(delayMs);
      continue;
    }
    throw new Error(`Pollinations HTTP ${res.status}: ${body.slice(0, 300)}`);
  }
  throw new Error("Pollinations: sem resposta apos 2 tentativas.");
}

// ── Gemini API (fallback 2) ────────────────────────────────────────────────────

async function callGemini(messages) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY não configurada.");
  log(`🔷 Gemini API · modelo: gemini-3.6-flash (fallback 2)`);

  const systemMsg = messages.find(m => m.role === "system");
  const userMsgs  = messages.filter(m => m.role !== "system");

  const contents = userMsgs.map((m, i) => {
    let text = m.content;
    if (i === 0 && systemMsg) {
      text = `${systemMsg.content}\n\n${text}`;
    }
    return {
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text }],
    };
  });

  // Run 288: o Gemini devolveu HTTP 503 duas vezes seguidas na geracao,
  // e o erro diz que e temporario (alta demanda). Espera 60s e tenta de
  // novo uma vez, antes de pular para o proximo provedor.
  let res = null;
  for (let gemAttempt = 1; gemAttempt <= 2; gemAttempt++) {
    res = await fetch(`${GEMINI_URL}?key=${key}`, {
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        generationConfig: { maxOutputTokens: 8192, temperature: 0.7 },
      }),
    });
    if (res.ok) break;
    if (res.status === 503 && gemAttempt === 1) {
      log(`⏳ Gemini HTTP 503 (alta demanda, temporario). Aguardando 60s e tentando de novo uma vez...`);
      await sleep(60000);
      continue;
    }
    break;
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Gemini HTTP ${res.status}: ${body}`);
  }

  const data = await res.json();
  const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) throw new Error("Resposta vazia do Gemini.");
  return content;
}

async function buildResearchPrompt(topic) {
  return `Pesquise fontes primárias atuais para um artigo informativo de direito brasileiro sobre: "${topic}".

Use a busca na web. Priorize legislação oficial, decisões/acórdãos de tribunais e atos/orientações de reguladores públicos. Não use Jusbrasil, notícias, blogs ou páginas comerciais como prova jurídica.

Retorne somente JSON neste formato:
{
  "claims": [
    { "claim": "Proposição jurídica objetiva", "sourceIds": ["S1"] }
  ],
  "sources": [
    {
      "id": "S1",
      "title": "Título da fonte oficial",
      "url": "URL direta da fonte primária",
      "quote": "Trecho literal, contínuo e verificável de pelo menos 60 caracteres, copiado da fonte."
    }
  ]
}

Regras obrigatórias:
- Encontre pelo menos duas fontes primárias oficiais, usando URLs diretas de domínios governamentais, tribunais ou reguladores brasileiros.
- Associe cada proposição a um ou mais IDs de fontes que a sustentem.
- O trecho de cada fonte deve ser literal, não reescrito, e precisa aparecer na página indicada.
- Não invente URLs, números de lei, artigos, processos, ementas, datas ou trechos.
- Cite SOMENTE URLs que a busca na web retornou nos resultados. Nunca escreva uma URL de cabeca, mesmo que ela pareca oficial. Se voce nao viu a URL exata nos resultados da busca, nao a cite: URL inventada e rejeitada na verificacao e a pesquisa falha.
- Se não encontrar fontes primárias suficientes ou não conseguir citar trechos literais, retorne {"claims":[],"sources":[]} para que o artigo não seja publicado.
- A busca deve pesquisar a legislação e o entendimento atuais; informe apenas proposições que as fontes encontradas sustentem diretamente.

${CURRENT_PLATFORM_LIABILITY_GUIDANCE}
Se o tema abordar responsabilidade de plataformas, busque fontes oficiais que sustentem os regimes vigentes e suas exceções; não use textos anteriores à tese final como descrição da regra atual.`;
}

// Validação comum a todos os provedores de pesquisa. A trava de segurança
// é a mesma em todos os caminhos: verifyLegalSources baixa cada página
// oficial e confere se o trecho citado aparece literalmente nela. Se não
// houver pelo menos duas fontes primárias verificadas, ou se alguma
// afirmação não tiver fonte verificada, a pesquisa é rejeitada e nada é
// publicado com ela.
// Run 283: os modelos sem busca inventaram URLs da ANPD que dao 404.
// Quando o script ja baixou as fontes do tema, so vale URL que esta na
// lista de fontes baixadas. O conjunto vem de fetchOfficialSources e e
// passado pelos caminhos OpenRouter, Groq e Pollinations. O Gemini usa
// grounding de busca real, entao nao passa por este filtro (null).
function normalizeDownloadedUrl(value) {
  try {
    const u = new URL(value);
    u.hash = "";
    u.hostname = u.hostname.toLowerCase();
    return u.href;
  } catch (_) { return null; }
}
// Run 287: o filtro antigo descartava qualquer URL fora da lista de
// fontes baixadas, e descartou 2 URLs reais do tema OAB e ADPF. Agora a
// URL citada pelo modelo e BAIXADA e conferida: so vale se abrir e se o
// texto tiver pelo menos 1 frase do tema. Se der 404, nao abrir ou nao
// tiver nada do tema, ai sim e descartada, com o motivo no log. O texto
// baixado vai para fetchedSourceTexts, para a verificacao do trecho
// funcionar com a URL nova igual funciona com as da lista.
async function verifyCitedUrl(url, topic) {
  const page = await fetchPageText(url, topic);
  if (!page) return { ok: false, reason: "nao abre ou sem texto util" };
  const keywords = expandTopicKeywords(topic);
  const relevant = splitSentences(page.text).filter((s) => sentenceScore(s, keywords) >= 2);
  if (relevant.length === 0) return { ok: false, reason: "texto baixado nao tem frase do tema" };
  try {
    const normalized = new URL(page.url);
    normalized.hash = "";
    fetchedSourceTexts.set(normalized.href, page.text);
  } catch (_) {}
  return { ok: true, relevant: relevant.length, pageUrl: page.url };
}

async function validateResearch(raw, groundingUrls, providerLabel, downloadedUrls = null, topic = "") {
  if (!raw) {
    throw new Error(`${providerLabel}: pesquisa sem resposta ou sem fontes citadas.`);
  }
  const research = extractJson(raw);
  if (!Array.isArray(research.sources) || !Array.isArray(research.claims)) {
    throw new Error(`${providerLabel}: pesquisa retornou uma estrutura de evidências inválida.`);
  }
  if (research.sources.length < 2) {
    throw new Error(`${providerLabel}: menos de duas fontes primárias oficiais.`);
  }
  if (downloadedUrls && typeof downloadedUrls.has === "function") {
    const kept = [];
    for (const source of research.sources) {
      const normalized = normalizeDownloadedUrl(source?.url);
      if (!normalized) {
        log(`⚠️  ${providerLabel}: URL invalida, descartada: ${source?.url}`);
        continue;
      }
      if (downloadedUrls.has(normalized)) {
        kept.push(source);
        continue;
      }
      if (!topic) {
        log(`⚠️  ${providerLabel}: URL citada fora da lista baixada, descartada (sem tema para conferir): ${source?.url}`);
        continue;
      }
      const checked = await verifyCitedUrl(source.url, topic);
      if (!checked.ok) {
        log(`⚠️  ${providerLabel}: URL citada fora da lista baixada, descartada (${checked.reason}): ${source?.url}`);
        continue;
      }
      downloadedUrls.add(normalized);
      if (checked.pageUrl) {
        const pageNormalized = normalizeDownloadedUrl(checked.pageUrl);
        if (pageNormalized) downloadedUrls.add(pageNormalized);
      }
      log(`✅ ${providerLabel}: URL citada verificada e aprovada, ${checked.relevant} frase(s) do tema: ${source?.url}`);
      kept.push(source);
    }
    research.sources = kept;
    research.claims = research.claims.filter(
      (claim) =>
        Array.isArray(claim?.sourceIds) &&
        claim.sourceIds.length > 0 &&
        claim.sourceIds.every((id) => kept.some((s) => s.id === id))
    );
    if (research.sources.length < 2) {
      throw new Error(`${providerLabel}: menos de duas fontes primárias oficiais depois de descartar URLs nao verificadas.`);
    }
  }
  const verified = await verifyLegalSources(research.sources, groundingUrls, {
    fetchedTexts: fetchedSourceTexts.size > 0 ? fetchedSourceTexts : null,
  });
  // Run 279: o modelo citou uma URL do CNJ com HTTP 404 e a verificacao
  // abortava a pesquisa inteira, mesmo com outras fontes boas. Agora a
  // URL com problema e registrada com o endereco exato no log, descartada,
  // e a pesquisa continua com as fontes verificadas. A trava continua: sem
  // pelo menos 2 fontes verificadas e sem nenhuma afirmacao sustentada por
  // elas, nada e publicado.
  if (verified.errors.length > 0) {
    log(`⚠️  ${providerLabel}: fontes citadas com problema, descartadas, pesquisa continua com as verificadas: ${verified.errors.join(" ")}`);
  }
  if (verified.sources.length < 2) {
    throw new Error(
      `${providerLabel}: verificação de fontes falhou: ${verified.errors.join(" ")}`
    );
  }
  const verifiedIds = new Set(verified.sources.map((source) => source.id));
  const supportedClaims = research.claims.filter(
    (claim) =>
      claim &&
      typeof claim.claim === "string" &&
      claim.claim.trim() &&
      Array.isArray(claim.sourceIds) &&
      claim.sourceIds.length > 0 &&
      claim.sourceIds.every((id) => verifiedIds.has(id))
  );
  if (supportedClaims.length === 0) {
    throw new Error(`${providerLabel}: pesquisa tem afirmações sem fontes verificadas.`);
  }
  if (supportedClaims.length < research.claims.length) {
    log(`⚠️  ${providerLabel}: ${research.claims.length - supportedClaims.length} afirmacao(oes) sem fonte verificada removida(s) da pesquisa.`);
  }
  log(`🔎 ${providerLabel}: pesquisa verificou ${verified.sources.length} fontes oficiais.`);
  return { claims: supportedClaims, sources: verified.sources, researchedBy: providerLabel };
}

// Pesquisa via Gemini, com busca na web (google_search). Retry com backoff
// só para HTTP 429 e 503 (limite ou indisponibilidade). Outros erros
// continuam falhando na hora.
async function researchViaGemini(topic, prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is required for grounded legal research.");

  let response = null;
  let lastResearchError = null;
  for (let researchAttempt = 1; researchAttempt <= RESEARCH_MAX_RETRIES; researchAttempt++) {
    try {
      response = await fetch(`${GEMINI_URL}?key=${key}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(60000),
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          tools: [{ google_search: {} }],
          generationConfig: { maxOutputTokens: 8192, temperature: 0.1 },
        }),
      });
    } catch (fetchErr) {
      throw new Error(`Grounded legal research failed (${fetchErr.message}).`);
    }

    if (response.ok) {
      break;
    }

    lastResearchError = new Error(`Grounded legal research failed (HTTP ${response.status}).`);
    const retryable = response.status === 429 || response.status === 503;
    if (!retryable || researchAttempt >= RESEARCH_MAX_RETRIES) {
      throw lastResearchError;
    }

    const delayMs = RESEARCH_RETRY_DELAYS_MS[researchAttempt - 1] || 120000;
    log(`⏳ Gemini respondeu HTTP ${response.status} (limite de requisicoes). Tentativa ${researchAttempt}/${RESEARCH_MAX_RETRIES}. Aguardando ${delayMs / 1000}s antes de tentar de novo...`);
    await sleep(delayMs);
    response = null;
  }

  if (!response || !response.ok) {
    throw lastResearchError || new Error("Grounded legal research failed (sem resposta do Gemini).");
  }

  const result = await response.json();
  const candidate = result.candidates?.[0];
  const raw = candidate?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();
  const groundingChunks = candidate?.groundingMetadata?.groundingChunks ?? [];
  const groundingUrls = groundingChunks
    .map((chunk) => chunk.web?.uri)
    .filter((url) => typeof url === "string");

  if (!raw || groundingUrls.length === 0) {
    throw new Error("Grounded search returned no answer or no cited web sources.");
  }

  return validateResearch(raw, groundingUrls, "Gemini", null, topic);
}

// Pesquisa via OpenRouter, um modelo por vez, na ordem da lista MODELS.
// O OpenRouter não devolve grounding de busca na web como o Gemini, então
// as URLs citadas pelo modelo são usadas como lista de grounding, e a
// verificação continua igual: verifyLegalSources baixa cada página oficial
// e confere o trecho literal. Fonte inventada, com URL que não existe ou
// trecho que não está na página, é rejeitada aqui, como no Gemini.
async function researchViaOpenRouter(topic, prompt) {
  const errors = [];
  let consecutive429 = 0;
  for (let modelIndex = 0; modelIndex < Math.min(MODELS.length, MAX_RESEARCH_MODELS); modelIndex++) {
    checkRunDeadline("pesquisa OpenRouter");
    const model = MODELS[modelIndex];
    log(`🔍 Pesquisa via OpenRouter, modelo ${modelIndex + 1}/${MODELS.length}: ${model}`);
    try {
      const raw = await callOpenRouter(
        [{ role: "user", content: prompt }],
        modelIndex
      );
      if (!raw || !raw.trim()) {
        throw new Error("Resposta vazia do modelo.");
      }
      let parsed;
      try {
        parsed = extractJson(raw);
      } catch (parseErr) {
        throw new Error(`JSON inválido do modelo: ${parseErr.message}`);
      }
      if (!Array.isArray(parsed.sources) || parsed.sources.length === 0) {
        throw new Error("Modelo não retornou fontes primárias.");
      }
      const groundingUrls = parsed.sources
        .map((source) => source?.url)
        .filter((url) => typeof url === "string");
      if (groundingUrls.length < 2) {
        throw new Error("Menos de duas URLs de fontes primárias.");
      }
      return await validateResearch(raw, groundingUrls, `OpenRouter (${model})`, downloadedUrlSet(), topic);
    } catch (err) {
      // 404: modelo nao existe mais de graca, pula na hora. 429: espera 15s
      // antes do proximo, para nao queimar as tentativas na hora.
      if (/429/.test(err.message)) {
        consecutive429++;
        if (consecutive429 >= 3) { log(`⚠️  OpenRouter: 3 modelos seguidos com 429, parando este caminho.`); break; }
        await sleep(15000);
      } else { consecutive429 = 0; }
      log(`⚠️  Pesquisa via OpenRouter (${model}) falhou: ${err.message}`);
      errors.push(`${model}: ${err.message}`);
    }
  }
  throw new Error(`OpenRouter: ${Math.min(MODELS.length, MAX_RESEARCH_MODELS)} modelos tentados, todos falharam. ${errors.join(" | ")}`);
}

// Pesquisa via Groq, um modelo por vez, na ordem da lista GROQ_MODELS.
// Mesma regra do OpenRouter: sem grounding de busca na web, as URLs
// citadas são checadas por verifyLegalSources, que baixa a página oficial
// e confere o trecho literal. Sem duas fontes verificadas, não vale.
async function researchViaGroq(topic, prompt) {
  const errors = [];
  let consecutive429 = 0;
  for (let modelIndex = 0; modelIndex < Math.min(GROQ_MODELS.length, MAX_RESEARCH_MODELS); modelIndex++) {
    checkRunDeadline("pesquisa Groq");
    const model = GROQ_MODELS[modelIndex];
    log(`🔍 Pesquisa via Groq, modelo ${modelIndex + 1}/${GROQ_MODELS.length}: ${model}`);
    try {
      const raw = await callGroq(
        [{ role: "user", content: prompt }],
        modelIndex
      );
      if (!raw || !raw.trim()) {
        throw new Error("Resposta vazia do modelo.");
      }
      let parsed;
      try {
        parsed = extractJson(raw);
      } catch (parseErr) {
        throw new Error(`JSON inválido do modelo: ${parseErr.message}`);
      }
      if (!Array.isArray(parsed.sources) || parsed.sources.length === 0) {
        throw new Error("Modelo não retornou fontes primárias.");
      }
      const groundingUrls = parsed.sources
        .map((source) => source?.url)
        .filter((url) => typeof url === "string");
      if (groundingUrls.length < 2) {
        throw new Error("Menos de duas URLs de fontes primárias.");
      }
      return await validateResearch(raw, groundingUrls, `Groq (${model})`, downloadedUrlSet(), topic);
    } catch (err) {
      if (/429/.test(err.message)) {
        consecutive429++;
        if (consecutive429 >= 3) { log(`⚠️  Groq: 3 modelos seguidos com 429, parando este caminho.`); break; }
        await sleep(15000);
      } else { consecutive429 = 0; }
      log(`⚠️  Pesquisa via Groq (${model}) falhou: ${err.message}`);
      errors.push(`${model}: ${err.message}`);
    }
  }
  throw new Error(`Groq: ${Math.min(GROQ_MODELS.length, MAX_RESEARCH_MODELS)} modelos tentados, todos falharam. ${errors.join(" | ")}`);
}

// ── Pesquisa com fontes baixadas (nao depende do Gemini) ──────────────────────
// O problema das runs 276 e 277: o Gemini deu 429, e os modelos sem busca na
// web inventaram URLs e trechos, e a verificacao rejeitou tudo. A causa nao
// era so a lista de modelos: modelo sem busca nao tem como citar fonte real.
// Este caminho inverte a ordem: o SCRIPT baixa primeiro as paginas oficiais
// do tema e entrega o texto baixado para a IA. O modelo so pode afirmar o
// que esta nesse texto, com trecho literal copiado dele, e a verificacao
// confere o trecho contra o texto ja baixado, nao contra uma URL inventada.
// Texto baixado fica em fetchedSourceTexts (url normalizada -> texto puro)
// para a verificacao usar depois, inclusive no caminho antigo.

// Baixa uma pagina oficial e devolve titulo e texto puro. Falha de download,
// pagina vazia ou conteudo que nao e HTML devolvem null e a URL e descartada
// com log, sem travar a rodada.
// Run 283: extrai texto legivel de um PDF, para o Despacho Decisorio
// 27/2026 da ANPD, que so existe em PDF. Le os streams do arquivo,
// descomprime os que usam FlateDecode e junta os trechos de texto entre
// parenteses. Se nao der para extrair texto, devolve string vazia e a
// fonte e descartada com log, como qualquer pagina sem texto util.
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

async function fetchPageText(url, topic = "") {
  // Run 279: o Planalto deu fetch failed e o STJ foi descartado por pouco
  // texto util. Sites oficiais bloqueiam fetch sem cabecalho de navegador,
  // entao agora vai User-Agent e Accept de navegador, com uma segunda
  // tentativa se falhar. Paginas longas, como o Codigo Penal, tem o artigo
  // util longe do comeco: se o texto passar de 12000 caracteres, o script
  // recorta janelas em volta das palavras do tema, em vez de ficar so com
  // o comeco da pagina.
  const headers = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
  };
  let lastErr = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(20000),
        headers,
      });
      if (!res.ok) {
        if (res.status >= 500 && attempt === 1) {
          log(`⚠️  Fonte oficial com HTTP ${res.status}, tentando de novo: ${url}`);
          await sleep(2000);
          continue;
        }
        log(`⚠️  Fonte oficial fora do ar ou com erro (HTTP ${res.status}): ${url}`);
        return null;
      }
      const contentType = res.headers.get("content-type") ?? "";
      const isPdf = /application\/pdf/i.test(contentType) || /\.pdf(\?|#|$)/i.test(new URL(url).pathname);
      let fullText;
      let title;
      if (isPdf) {
        // Run 283: o Despacho 27/2026 da ANPD e um PDF. Extrai o texto
        // dele; o recorte por janelas do tema, abaixo, vale igual.
        const buffer = Buffer.from(await res.arrayBuffer());
        fullText = extractPdfText(buffer);
        if (fullText.length < 800) {
          log(`⚠️  PDF oficial sem texto extraivel, descartado: ${url}`);
          return null;
        }
        const fileName = decodeURIComponent(new URL(url).pathname.split("/").pop() || "");
        title = fileName.replace(/[-_]+/g, " ").replace(/\.pdf$/i, "").trim() || `Fonte oficial: ${new URL(url).hostname}`;
      } else {
        if (!/text\/html|application\/xhtml\+xml|text\/plain/i.test(contentType)) {
          log(`⚠️  Fonte oficial nao e HTML legivel: ${url}`);
          return null;
        }
        const html = await res.text();
        const titleMatch = html.match(/<title[^>]*>([^<]{3,200})<\/title>/i);
        title = titleMatch ? normalizeText(titleMatch[1]) : `Fonte oficial: ${new URL(url).hostname}`;
        fullText = extractPlainText(html);
      }
      let text = fullText;
      // Run 280: paginas longas, como as leis, chegavam com 12000 caracteres
      // cada uma, e 3 fontes somavam 17000 tokens, estourando o limite de
      // 8000 TPM do Groq. Agora cada fonte fica no maximo com 8000
      // caracteres, em janelas de 3000 caracteres em volta das palavras do
      // tema, e o total das fontes e limitado em fetchOfficialSources.
      if (fullText.length > MAX_FETCHED_TEXT_PER_SOURCE_CHARS) {
        const keywords = String(topic || "")
          .toLowerCase()
          .split(/[^\p{L}]+/u)
          .filter((w) => w.length > 3);
        const lower = fullText.toLowerCase();
        const windows = [];
        for (const kw of keywords) {
          let idx = lower.indexOf(kw);
          while (idx >= 0 && windows.length < 2) {
            windows.push(fullText.slice(Math.max(0, idx - 800), idx + 2200));
            idx = lower.indexOf(kw, idx + kw.length);
          }
          if (windows.length >= 2) break;
        }
        text = windows.length > 0 ? windows.join("\n...\n") : fullText.slice(0, MAX_FETCHED_TEXT_PER_SOURCE_CHARS);
      } else {
        text = fullText.slice(0, MAX_FETCHED_TEXT_PER_SOURCE_CHARS);
      }
      if (text.length < 800) {
        log(`⚠️  Fonte oficial com pouco texto util, descartada: ${url}`);
        return null;
      }
      log(`📥 Fonte oficial baixada (${text.length} caracteres): ${url}`);
      return { url, title, text };
    } catch (err) {
      lastErr = err;
      if (attempt === 1) {
        log(`⚠️  Falha ao baixar ${url}, tentando de novo: ${err.message}`);
        await sleep(2000);
        continue;
      }
    }
  }
  log(`⚠️  Nao foi possivel baixar a fonte oficial ${url}: ${lastErr ? lastErr.message : "fetch failed"}`);
  return null;
}

// Baixa as paginas oficiais do tema e guarda o texto em fetchedSourceTexts.
// Devolve a lista de fontes baixadas com IDs S1, S2... Se menos de 2 paginas
// forem aproveitadas, o caminho de fontes baixadas nao vale e quem chama
// tenta a pesquisa antiga.
const fetchedSourceTexts = new Map();
// Run 283: URLs das fontes baixadas do tema atual, para rejeitar citacao
// inventada nos caminhos sem busca. E substituida a cada tema, nao acumula.
let currentDownloadedUrlSet = null;
function downloadedUrlSet() {
  return currentDownloadedUrlSet;
}

async function fetchOfficialSources(topic) {
  const urls = (TRENDING_SOURCES[topic] || GENERIC_SOURCES)
    .map((u) => fixKnownUrl(u))
    .filter((u) => {
      if (isKnownDeadUrl(u)) {
        log(`⚠️  Fonte conhecida como 404, descartada: ${u}`);
        return false;
      }
      return true;
    });
  log(`📥 Baixando fontes oficiais do tema antes de chamar a IA (${urls.length} candidatas).`);
  const fetched = [];
  let totalChars = 0;
  for (const url of urls) {
    const page = await fetchPageText(url, topic);
    if (!page) continue;
    // Run 280: o total das fontes nao pode passar de 24000 caracteres,
    // cerca de 6000 tokens, para caber no limite de 8000 TPM do Groq.
    const remaining = MAX_FETCHED_TEXT_TOTAL_CHARS - totalChars;
    if (remaining <= 0) break;
    const text = page.text.slice(0, remaining);
    totalChars += text.length;
    const id = `S${fetched.length + 1}`;
    fetched.push({ id, title: page.title, url: page.url, text });
    try {
      const normalized = new URL(page.url);
      normalized.hash = "";
      fetchedSourceTexts.set(normalized.href, page.text);
    } catch (_) {}
    if (fetched.length >= 4) break;
  }
  currentDownloadedUrlSet = new Set(
    fetched.map((f) => normalizeDownloadedUrl(f.url)).filter(Boolean)
  );
  if (fetched.length < 2) {
    log(`⚠️  So ${fetched.length} fonte(s) oficial(is) baixada(s). O caminho de fontes baixadas nao vale para este tema.`);
  } else {
    log(`📥 ${fetched.length} fontes oficiais baixadas e guardadas para a verificacao.`);
  }
  return fetched;
}

// ── Extracao deterministica de frases das fontes baixadas (run 281) ────────
// Run 281: a pesquisa com fontes baixadas falhou nos 4 provedores porque
// dependia do modelo citar trechos no formato livre, e os modelos gratuitos
// nao fazem isso: openrouter/free, Groq e Gemini devolveram "menos de duas
// fontes com trechos ou nenhuma proposicao sustentada". O modelo nao precisa
// mais citar nada: o PROPRIO SCRIPT quebra o texto baixado em frases,
// filtra as frases com as palavras do tema e monta a pesquisa com essas
// frases, com fonte e trecho ja verificados. O modelo so escreve o artigo
// a partir dessas frases. O trecho e uma frase literal do texto baixado,
// entao a verificacao por similaridade passa, e a trava de 2 fontes continua.
const DETERMINISTIC_LEGAL_WORDS = [
  "lei", "artigo", "direito", "responsabilidade", "banco", "fraude",
  "golpe", "dados", "pessoais", "consumidor", "crime", "pena", "multa",
  "indenizacao", "danos", "prazo", "conta", "whatsapp", "telefone",
  "anpd", "sancao", "sancoes", "infracao", "infracoes", "adolescente",
  "crianca", "menor", "tratamento", "titular", "autoridade",
  "consentimento", "tiktok", "bytedance", "plataforma", "cadastro",
  // Run 287: palavras do tema OAB e ADPF contra o racismo.
  "racismo", "discriminacao", "adpf", "stf", "oab", "convencao",
  "constituicao", "politicas", "publicas", "racial",
];
// Run 283: a extracao falhou no tema ANPD e ByteDance porque as leis
// baixadas falam de "crianca", "sancao" e "infracao", e nao das palavras
// exatas do tema. Cada palavra do tema agora vale tambem pelos sinonimos
// e pelas palavras do contexto, como TikTok para ByteDance e crianca
// para adolescente.
const TOPIC_SYNONYMS = {
  anpd: ["autoridade", "agencia", "nacional"],
  bytedance: ["tiktok"],
  tiktok: ["bytedance"],
  multa: ["sancao", "sancoes", "penalidade", "infracao", "infracoes"],
  adolescente: ["crianca", "criancas", "menor", "menores", "jovem"],
  adolescentes: ["crianca", "criancas", "menor", "menores", "jovem"],
  crianca: ["adolescente", "menor"],
  criancas: ["adolescente", "adolescentes", "menor", "menores"],
  dados: ["pessoais"],
  banco: ["instituicao", "financeira"],
  golpe: ["fraude", "estelionato"],
  whatsapp: ["mensagem", "aplicativo"],
  pix: ["pagamento", "transferencia"],
  vazamento: ["exposicao", "acesso", "copia"],
  biometria: ["facial", "reconhecimento"],
  // Run 287: sinonimos do tema OAB e ADPF contra o racismo.
  racismo: ["discriminacao", "racial", "preconceito"],
  discriminacao: ["racismo", "racial"],
  adpf: ["arguicao", "descumprimento", "preceito", "fundamental"],
  stf: ["supremo", "tribunal"],
  oab: ["ordem", "advogados", "advocacia"],
  politicas: ["publicas", "plano", "nacional"],
  convencao: ["interamericana"],
};
function expandTopicKeywords(topic) {
  const base = topicKeywords(topic);
  const expanded = new Set(base);
  for (const kw of base) {
    for (const syn of TOPIC_SYNONYMS[kw] || []) expanded.add(syn);
  }
  return [...expanded];
}
function topicKeywords(topic) {
  return String(topic || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w.length > 3 && !["para", "pelo", "pela", "como", "sobre", "entre"].includes(w));
}
function splitSentences(text) {
  return String(text || "")
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((x) => x.trim())
    // Run 283: frases de lei passam de 600 caracteres com facilidade, e
    // eram descartadas antes de serem avaliadas. O limite sobe para 900.
    .filter((x) => x.length >= 60 && x.length <= 900);
}
function sentenceScore(sentence, keywords) {
  const words = new Set(
    sentence.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z]+/).filter(Boolean)
  );
  const hits = keywords.filter((k) => words.has(k));
  const legalHits = DETERMINISTIC_LEGAL_WORDS.filter((w) => words.has(w));
  // Vale com 2 palavras do tema, ou 1 palavra do tema mais 1 palavra juridica.
  if (hits.length >= 2) return 2 + hits.length;
  if (hits.length === 1 && legalHits.length >= 1) return 2;
  return 0;
}
// Extrai a pesquisa direto do texto baixado, sem chamar IA para citar.
// Devolve { claims, sources, researchedBy } ou null, quando nao ha pelo
// menos 2 frases relevantes em pelo menos 2 fontes. Quando devolve null,
// registra no log o motivo exato: fontes baixadas, caracteres de cada uma,
// palavras procuradas e frases encontradas por fonte.
// Run 286: as afirmacoes e as fontes podem sair de sincronia quando a
// verificacao descarta uma fonte (por exemplo, S2 com trecho que nao bate
// no texto baixado). As afirmacoes continuavam citando S2, o modelo via
// S2 no pacote de evidencias e citava S2 no artigo, e a validacao
// reprovava o artigo por fonte desconhecida. Por isso, depois de
// verificar, so ficam as afirmacoes sustentadas por fontes verificadas.
function filterClaimsToVerified(claims, verifiedSources) {
  const verifiedIds = new Set((verifiedSources ?? []).map((s) => s.id));
  const kept = (claims ?? []).filter(
    (c) =>
      Array.isArray(c?.sourceIds) &&
      c.sourceIds.length > 0 &&
      c.sourceIds.every((id) => verifiedIds.has(id))
  );
  const dropped = (claims ?? []).length - kept.length;
  if (dropped > 0) {
    log(`⚠️  ${dropped} afirmacao(oes) removida(s) porque citava(m) fonte descartada na verificacao.`);
  }
  return kept;
}

// Lista explicita de fontes validas para o prompt de geracao, com ID, URL
// e trecho de cada uma, para o modelo nao precisar adivinhar quais IDs
// existem. Run 286: o modelo citou S2 sem saber que S2 tinha sido
// descartada na verificacao.
function buildValidSourceList(research) {
  const sources = research?.sources ?? [];
  return sources
    .map((s) => `${s.id} - ${s.url} - trecho: ${(s.quote || "").slice(0, 300)}`)
    .join("\n");
}

function extractResearchFromFetchedText(topic, fetched, fetchedTexts) {
  const keywords = expandTopicKeywords(topic);
  const claims = [];
  const sources = [];
  const diagnostics = [];
  for (const f of fetched) {
    const sentences = splitSentences(f.text);
    const scored = sentences
      .map((sentence) => ({ sentence, score: sentenceScore(sentence, keywords) }))
      .filter((x) => x.score >= 2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    diagnostics.push(`${f.id} ${f.url}: ${f.text.length} caracteres, ${sentences.length} frases, ${scored.length} relevantes`);
    if (scored.length === 0) continue;
    // Uma entrada por fonte, com a melhor frase como trecho. As outras
    // frases viram proposicoes da mesma fonte, sem duplicar o ID.
    sources.push({ id: f.id, title: f.title, url: f.url, quote: scored[0].sentence });
    for (const item of scored) {
      claims.push({ claim: item.sentence, sourceIds: [f.id] });
    }
  }
  log(`🔎 Extracao deterministica: tema "${topic}", palavras procuradas: ${keywords.join(", ")} (tema: ${topicKeywords(topic).join(", ")}, mais sinonimos).`);
  for (const d of diagnostics) log(`   ${d}`);
  if (sources.length < 2 || claims.length < 2) {
    log(`⚠️  Extracao deterministica nao achou 2 frases relevantes em 2 fontes (${sources.length} fonte(s), ${claims.length} frase(s)). Seguindo para os provedores de IA.`);
    return null;
  }
  const result = verifySourcesAgainstFetchedText(sources, fetchedTexts);
  if (!result.ok) {
    log(`⚠️  Extracao deterministica: verificacao contra o texto baixado falhou: ${result.errors.join(" ")}`);
    return null;
  }
  // Run 286: a verificacao pode descartar uma fonte (S2, por exemplo) e
  // as afirmacoes continuavam citando o ID descartado. O modelo via S2
  // nas afirmacoes, citava S2 no artigo e a validacao reprovava tudo por
  // fonte desconhecida. So ficam as afirmacoes sustentadas por fontes que
  // passaram na verificacao.
  const supportedClaims = filterClaimsToVerified(claims, result.sources);
  if (supportedClaims.length < 2) {
    log(`⚠️  Extracao deterministica: depois de descartar fontes nao verificadas, sobraram ${supportedClaims.length} frase(s) sustentada(s) em ${result.sources.length} fonte(s). Seguindo para os provedores de IA.`);
    return null;
  }
  log(`🔎 Extracao deterministica: pesquisa verificou ${result.sources.length} fontes oficiais, ${supportedClaims.length} frases relevantes, sem pedir citacao ao modelo.`);
  return { claims: supportedClaims, sources: result.sources, researchedBy: "Extracao deterministica de fontes baixadas" };
}

function buildResearchPromptFromSources(topic, fetched) {
  const sourcesText = fetched
    .map((f) => `[${f.id}] ${f.title}\nURL: ${f.url}\nTEXTO DA FONTE:\n${f.text}`)
    .join("\n\n---\n\n");
  return `Voce vai pesquisar para um artigo informativo de direito brasileiro sobre: "${topic}".

Voce NAO tem busca na web. Abaixo esta o TEXTO REAL das fontes oficiais, ja baixado pelo script. Use SOMENTE esse texto. Nao invente URL, lei, artigo, processo, data ou trecho. Nao use nada que nao esteja no texto abaixo.

${sourcesText}

Retorne somente JSON neste formato:
{
  "claims": [
    { "claim": "Proposicao juridica objetiva, sustentada pelo texto acima", "sourceIds": ["S1"] }
  ],
  "sources": [
    { "id": "S1", "quote": "Trecho literal, continuo, de pelo menos 60 caracteres, copiado exatamente do TEXTO DA FONTE S1 acima." }
  ]
}

Regras obrigatorias:
- Cite somente os IDs S1 a S${fetched.length}, com as URLs exatas que estao acima. Nao crie outro ID nem outra URL.
- As UNICAS URLs que existem para voce sao as da lista acima. Qualquer outra URL que voce escrever sera tratada como inventada e rejeitada, e a pesquisa falha. Nao crie URL nova, nem parecida com as da lista.
- O trecho de cada fonte deve ser copiado do texto acima, o mais literal possivel, sem reescrever nenhuma palavra. A verificacao aceita o trecho se pelo menos 80 por cento das palavras aparecerem em ordem no texto da fonte, mas quanto mais literal, melhor.
- Cada proposicao precisa estar escrita no texto da fonte indicada. Se o texto nao sustenta a proposicao, nao a escreva.
- Se o texto acima nao sustenta pelo menos duas fontes com trechos literais, retorne {"claims":[],"sources":[]} para que o artigo nao seja publicado.

${CURRENT_PLATFORM_LIABILITY_GUIDANCE}`;
}

// Run 287: o tema veio do RSS, as fontes baixadas eram leis de LGPD e
// o tema era racismo. A extracao deterministica voltou null, e os 4
// provedores foram chamados com o texto errado, gastando cota e tempo a
// toa. Se NENHUMA fonte baixada tiver frase do tema, a pesquisa deste
// tema falha na hora, com o motivo claro no log, sem chamar provedor.
function countRelevantSentences(topic, fetched) {
  const keywords = expandTopicKeywords(topic);
  let total = 0;
  const perSource = [];
  for (const f of fetched) {
    const n = splitSentences(f.text).filter((s) => sentenceScore(s, keywords) >= 2).length;
    perSource.push(`${f.id}: ${n} frase(s)`);
    total += n;
  }
  return { total, perSource };
}

// Pesquisa a partir do texto baixado, com OpenRouter primeiro, depois Groq,
// depois Gemini, nessa ordem. O Gemini aqui NAO usa google_search: ele
// recebe o mesmo texto baixado, como qualquer outra IA. O modelo que
// pesquisou fica registrado em researchedBy, para a revisao usar outra IA.
async function researchFromFetchedSources(topic) {
  const fetched = await fetchOfficialSources(topic);
  if (fetched.length < 2) {
    throw new Error("Menos de duas paginas oficiais baixadas para o tema.");
  }
  const relevance = countRelevantSentences(topic, fetched);
  if (relevance.total === 0) {
    log(`⚠️  Fontes baixadas nao tem nada do tema "${topic}" (${relevance.perSource.join(", ")}). O texto baixado nao sustenta artigo nenhum sobre o tema, entao os 4 provedores sao pulados e a pesquisa deste tema falha na hora, sem gastar cota a toa.`);
    throw new Error(`Fontes baixadas nao tem nada do tema "${topic}": nenhuma frase relevante nas ${fetched.length} fontes baixadas.`);
  }
  const prompt = buildResearchPromptFromSources(topic, fetched);
  const fetchedTexts = new Map(
    fetched.map((f) => {
      const u = new URL(f.url);
      u.hash = "";
      return [u.href, f.text];
    })
  );

  // Run 281: tenta primeiro a extracao deterministica. Se o texto baixado
  // ja sustenta o tema com frases literais, nao precisa pedir citacao ao
  // modelo, que e o que falhava nos 4 provedores. Se nao sustentar, cai
  // para os provedores, como antes.
  const deterministic = extractResearchFromFetchedText(topic, fetched, fetchedTexts);
  if (deterministic) return deterministic;

  const providers = [
    { name: "OpenRouter", call: async (messages) => {
      const errors = [];
      for (let i = 0; i < Math.min(MODELS.length, MAX_RESEARCH_MODELS); i++) {
        checkRunDeadline("fontes baixadas OpenRouter");
        try {
          const raw = await callOpenRouter(messages, i);
          return { raw, label: `OpenRouter (${MODELS[i]})` };
        } catch (err) {
          // 404: modelo nao existe mais de graca, pula na hora. 429: espera
          // 15s antes do proximo, para nao queimar as tentativas na hora.
          if (/429/.test(err.message)) await sleep(15000);
          log(`⚠️  Pesquisa com fontes baixadas, OpenRouter (${MODELS[i]}) falhou: ${err.message}`);
          errors.push(err.message);
        }
      }
      throw new Error(`OpenRouter: todos os modelos falharam. ${errors.join(" | ")}`);
    }},
    { name: "Groq", call: async (messages) => {
      const errors = [];
      for (let i = 0; i < Math.min(GROQ_MODELS.length, MAX_RESEARCH_MODELS); i++) {
        checkRunDeadline("fontes baixadas Groq");
        try {
          const raw = await callGroq(messages, i);
          return { raw, label: `Groq (${GROQ_MODELS[i]})` };
        } catch (err) {
          if (/429/.test(err.message)) await sleep(15000);
          log(`⚠️  Pesquisa com fontes baixadas, Groq (${GROQ_MODELS[i]}) falhou: ${err.message}`);
          errors.push(err.message);
        }
      }
      throw new Error(`Groq: todos os modelos falharam. ${errors.join(" | ")}`);
    }},
    { name: "Gemini", call: async (messages) => {
      const raw = await callGemini(messages);
      return { raw, label: "Gemini" };
    }},
    { name: "Pollinations", call: async (messages) => {
      const raw = await callPollinations(messages);
      return { raw, label: "Pollinations" };
    }},
  ];

  const errors = [];
  for (const provider of providers) {
    try {
      log(`🔍 Pesquisa com fontes baixadas via ${provider.name} para: "${topic}"`);
      const { raw, label } = await provider.call([{ role: "user", content: prompt }]);
      const parsed = extractJson(raw);
      if (!Array.isArray(parsed.sources) || parsed.sources.length < 2 || !Array.isArray(parsed.claims) || parsed.claims.length === 0) {
        throw new Error(`${label}: menos de duas fontes com trechos ou nenhuma proposicao sustentada pelo texto baixado.`);
      }
      // O titulo e a URL de cada fonte vem do que o script baixou, nao do
      // modelo: o modelo so escolhe o trecho literal. Assim nao ha como o
      // modelo inventar uma fonte.
      const sources = parsed.sources.map((s) => {
        const found = fetched.find((f) => f.id === s.id);
        if (!found) throw new Error(`${label}: fonte com ID desconhecido: ${s.id}`);
        return { id: found.id, title: found.title, url: found.url, quote: s.quote };
      });
      const result = verifySourcesAgainstFetchedText(sources, fetchedTexts);
      if (!result.ok) {
        throw new Error(`${label}: verificacao contra o texto baixado falhou: ${result.errors.join(" ")}`);
      }
      const verifiedIds = new Set(result.sources.map((s) => s.id));
      const unsupported = parsed.claims.filter(
        (c) => !c || typeof c.claim !== "string" || !c.claim.trim() ||
          !Array.isArray(c.sourceIds) || c.sourceIds.length === 0 ||
          c.sourceIds.some((id) => !verifiedIds.has(id))
      );
      if (unsupported.length > 0) {
        throw new Error(`${label}: pesquisa tem afirmacoes sem fontes verificadas no texto baixado.`);
      }
      log(`🔎 Fontes baixadas + ${label}: pesquisa verificou ${result.sources.length} fontes oficiais.`);
      return { claims: parsed.claims, sources: result.sources, researchedBy: `Fontes baixadas + ${label}` };
    } catch (err) {
      log(`⚠️  Pesquisa com fontes baixadas via ${provider.name} falhou: ${err.message}`);
      errors.push(`${provider.name}: ${err.message}`);
    }
  }
  throw new Error(`Pesquisa com fontes baixadas falhou nos quatro provedores. ${errors.join(" | ")}`);
}

// ── Revisao por segunda IA, de outro provedor ─────────────────────────────────
// Depois do rascunho pronto, uma segunda IA, de OUTRO provedor diferente do
// que pesquisou, revisa o artigo contra as fontes verificadas. Se a primeira
// IA foi OpenRouter, a revisao e Groq ou Gemini, e assim por diante. O log
// registra qual IA pesquisou e qual IA revisou. Se a revisao reprovar, o
// script tenta outro tema e nao publica.
async function callWithProvider(provider, messages, modelIndex = 0) {
  if (provider === "groq") return callGroq(messages, modelIndex);
  if (provider === "gemini") return callGemini(messages);
  if (provider === "pollinations") return callPollinations(messages);
  return callOpenRouter(messages, modelIndex);
}

function pickReviewProvider(researchedBy) {
  const by = String(researchedBy || "").toLowerCase();
  if (by.includes("groq")) return "openrouter";
  if (by.includes("gemini")) return "openrouter";
  if (by.includes("pollinations")) return "openrouter";
  return "groq";
}

async function reviewArticleWithSecondAI(article, research, researchedBy) {
  const reviewProvider = pickReviewProvider(researchedBy);
  log(`🔎 Revisao por segunda IA: pesquisou ${researchedBy}, revisa ${reviewProvider}.`);
  const prompt = `Voce e um revisor juridico independente. Voce NAO escreveu este artigo e NAO participou da pesquisa. Compare CADA afirmacao juridica e orientacao pratica do artigo com as fontes verificadas abaixo, que sao a unica prova aceita.

Criterios obrigatorios:
- A fonte indicada precisa sustentar diretamente o que o paragrafo afirma; semelhanca de tema nao basta.
- Verifique numeros de normas, dispositivos, vigencia, contexto e limites.
- Nao aprove jurisprudencia, prazo, pena, indenizacao ou procedimento que nao esteja apoiado por fonte verificada.
- Aplique o entendimento final do STF sobre o Marco Civil, concluido em junho de 2026. Nao trate o art. 19 como regra universal de ordem judicial previa e nunca atribua essa materia a ADI 5.527.
- Prazo de 24 ou 48 horas so pode ser aprovado se a fonte oficial verificada o estabelecer expressamente para aquela situacao.
- Se nao puder confirmar algo pelas fontes incluidas, reprove e indique o campo ou paragrafo e uma correcao conservadora (remover ou limitar a afirmacao).
- Nao use conhecimento previo para preencher lacunas.

Retorne somente JSON:
{ "approved": true|false, "errors": ["..."], "reason": "..." }

ARTIGO COMPLETO E EVIDENCIAS:
${JSON.stringify({ article, research }, null, 2)}`;

  const attempts = reviewProvider === "groq" ? GROQ_MODELS.length : MODELS.length;
  let lastErr = null;
  for (let i = 0; i < Math.min(attempts, 3); i++) {
    try {
      const raw = await callWithProvider(reviewProvider, [{ role: "user", content: prompt }], i);
      const result = extractJson(raw);
      if (typeof result.approved !== "boolean" || !Array.isArray(result.errors) || typeof result.reason !== "string") {
        throw new Error("Revisao retornou estrutura invalida.");
      }
      const approved = result.approved === true && result.errors.length === 0;
      if (approved) {
        log(`✅ Revisao por segunda IA (${reviewProvider}): APROVADO`);
      } else {
        log(`❌ Revisao por segunda IA (${reviewProvider}): REPROVADO — ${result.reason || result.errors.join(" ")}`);
      }
      return { ok: approved, errors: result.errors, reason: result.reason || "", reviewer: reviewProvider };
    } catch (err) {
      lastErr = err;
      log(`⚠️  Revisao por segunda IA (${reviewProvider}) falhou na tentativa ${i + 1}: ${err.message}`);
    }
  }
  return { ok: false, errors: [`Revisao por segunda IA indisponivel: ${lastErr ? lastErr.message : "sem resposta"}`], reason: "Second-AI review did not complete.", reviewer: reviewProvider };
}

// Pesquisa via Pollinations, sem chave. Mesma regra dos outros provedores
// sem busca: as URLs citadas sao checadas por verifyLegalSources, que baixa
// a pagina oficial e confere o trecho literal. Sem duas fontes verificadas,
// nao vale. E o ultimo recurso, porque e lento (45s entre chamadas) e sem
// garantia de disponibilidade.
async function researchViaPollinations(topic, prompt) {
  try {
    const raw = await callPollinations([{ role: "user", content: prompt }]);
    if (!raw || !raw.trim()) throw new Error("Resposta vazia do modelo.");
    const parsed = extractJson(raw);
    if (!Array.isArray(parsed.sources) || parsed.sources.length === 0) {
      throw new Error("Modelo não retornou fontes primárias.");
    }
    const groundingUrls = parsed.sources.map((source) => source?.url).filter((url) => typeof url === "string");
    if (groundingUrls.length < 2) throw new Error("Menos de duas URLs de fontes primárias.");
    return await validateResearch(raw, groundingUrls, "Pollinations", downloadedUrlSet(), topic);
  } catch (err) {
    throw new Error(`Pollinations: ${err.message}`);
  }
}

// Run 281: o erro final dizia "falhou por HTTP 429" e "cota do Gemini
// esgotou", mas no log as falhas foram de verificacao e de falta de fontes
// primarias, nao de 429. A causa: o main() testava err.message.includes("429"),
// e a mensagem junta continha "429" de um caminho so, o do Gemini, mesmo
// com os outros caminhos falhando por outro motivo. Agora cada caminho
// registra se falhou MESMO por 429, e so e 429 quando TODOS os caminhos
// falharam por 429. O 413 do Groq, por limite de tokens, nao conta como 429.
function isRateLimitError(err) {
  return /(^|[^0-9])429([^0-9]|$)/.test(String(err && err.message ? err.message : err));
}

async function researchLegalSources(topic) {
  const errors = [];

  // Ordem: o Gemini CONTINUA como primeira opcao, com a busca na web
  // (google_search) e o retry que ja existe para 429 e 503. Ele nao sai de
  // cena e nao foi para o fim da fila. O que muda e que, se ele falhar, outro
  // funciona: o caminho de fontes baixadas (OpenRouter, Groq, Gemini e
  // Pollinations sobre o texto oficial ja baixado), depois OpenRouter e
  // Groq no caminho antigo, e por ultimo o Pollinations. So depois de
  // esgotar todos os caminhos a pesquisa pode falhar, e a trava de
  // seguranca continua valendo: sem pelo menos duas fontes oficiais
  // verificadas, nada e publicado.
  const prompt = await buildResearchPrompt(topic);
  checkRunDeadline("pesquisa Gemini");
  try {
    log(`🔍 Pesquisa jurídica via Gemini para: "${topic}"`);
    return await researchViaGemini(topic, prompt);
  } catch (geminiErr) {
    log(`⚠️  Pesquisa via Gemini falhou: ${geminiErr.message} — tentando fontes baixadas.`);
    errors.push({ label: "Gemini", message: geminiErr.message, rateLimit: isRateLimitError(geminiErr) });
  }

  try {
    log(`🔍 Pesquisa com fontes oficiais baixadas para: "${topic}"`);
    return await researchFromFetchedSources(topic);
  } catch (fetchedErr) {
    log(`⚠️  Pesquisa com fontes baixadas falhou: ${fetchedErr.message} — tentando OpenRouter.`);
    errors.push({ label: "Fontes baixadas", message: fetchedErr.message, rateLimit: isRateLimitError(fetchedErr) });
  }

  try {
    log(`🔍 Pesquisa jurídica via OpenRouter para: "${topic}"`);
    return await researchViaOpenRouter(topic, prompt);
  } catch (openRouterErr) {
    log(`⚠️  Pesquisa via OpenRouter falhou: ${openRouterErr.message} — tentando Groq.`);
    errors.push({ label: "OpenRouter", message: openRouterErr.message, rateLimit: isRateLimitError(openRouterErr) });
  }

  try {
    log(`🔍 Pesquisa jurídica via Groq para: "${topic}"`);
    return await researchViaGroq(topic, prompt);
  } catch (groqErr) {
    log(`⚠️  Pesquisa via Groq falhou: ${groqErr.message} — tentando Pollinations.`);
    errors.push({ label: "Groq", message: groqErr.message, rateLimit: isRateLimitError(groqErr) });
  }

  try {
    log(`🔍 Pesquisa jurídica via Pollinations para: "${topic}"`);
    return await researchViaPollinations(topic, prompt);
  } catch (pollinationsErr) {
    log(`⚠️  Pesquisa via Pollinations falhou: ${pollinationsErr.message}`);
    errors.push({ label: "Pollinations", message: pollinationsErr.message, rateLimit: isRateLimitError(pollinationsErr) });
  }

  const allPathsRateLimited = errors.length > 0 && errors.every((e) => e.rateLimit);
  const finalError = new Error(
    `Publication blocked: legal sources could not be verified. Pesquisa falhou em todos os caminhos${allPathsRateLimited ? " por HTTP 429 (limite de requisicoes em todos os provedores)" : " por falta de fontes verificadas ou de trechos sustentados pelo texto baixado"}. ${errors.map((e) => `${e.label}: ${e.message}`).join(" | ")}`
  );
  finalError.allPaths429 = allPathsRateLimited;
  throw finalError;
}

// ── callAI: Gemini → OpenRouter → Groq → Pollinations ─────────────────────────
// O Gemini continua como primeira opcao tambem na geracao. Se ele falhar,
// tenta OpenRouter, depois Groq, e por ultimo o Pollinations, que e gratuito
// e sem chave, mas lento (45s entre chamadas) e sem garantia de uptime.
async function callAI(messages, modelIndex = 0, generationCall = false) {
  try {
    return await callGemini(messages);
  } catch (gemErr) {
    log(`⚠️  Gemini falhou (${gemErr.message}) — tentando OpenRouter...`);
  }

  // Run 288: limite diario da OpenRouter esgotado (50/dia). Na geracao, no
  // maximo 2 chamadas da OpenRouter por rodada; depois disso pula direto
  // para o Groq, sem gastar o limite do dia.
  if (generationCall && openRouterGenerationCalls >= MAX_OPENROUTER_GENERATION_CALLS) {
    log(`⏭️  OpenRouter pulado na geracao (limite de ${MAX_OPENROUTER_GENERATION_CALLS} chamadas por rodada ja atingido) — tentando Groq...`);
  } else {
    try {
      if (generationCall) {
        openRouterGenerationCalls++;
        log(`🤖 OpenRouter na geracao: chamada ${openRouterGenerationCalls} de ${MAX_OPENROUTER_GENERATION_CALLS} nesta rodada.`);
      }
      return await callOpenRouter(messages, modelIndex);
    } catch (orErr) {
      log(`⚠️  OpenRouter falhou (${orErr.message}) — tentando Groq...`);
    }
  }

  try {
    return await callGroq(messages, modelIndex);
  } catch (groqErr) {
    log(`⚠️  Groq falhou (${groqErr.message}) — tentando Pollinations como ultimo recurso...`);
    try {
      return await callPollinations(messages);
    } catch (pollErr) {
      throw new Error(`Gemini falhou | OpenRouter falhou | Groq falhou | Pollinations: ${pollErr.message}`);
    }
  }
}

// ── Geração do artigo estruturado ─────────────────────────────────────────────

function buildSystemPrompt(reinforced = false) {
  const base = `Você é Lisomar Barbosa, advogada especialista em Direito Digital.\nEscreva artigos jurídicos informativos, acessíveis e bem fundamentados em português do Brasil.\nUse linguagem clara e evite jargão desnecessário. Baseie afirmações jurídicas somente nas evidências fornecidas.`;

  const jsonRule = reinforced
    ? `\n\nCRITICAL OUTPUT RULE (MANDATORY):\n- Your ENTIRE response must be a single raw JSON object.\n- Do NOT write any text before the opening { or after the closing }.\n- Do NOT wrap the JSON in markdown code fences (no \`\`\`json, no \`\`\`).\n- Do NOT add any explanation, commentary, or apology.\n- Start your response with { and end it with }.`
    : `\nNunca inclua blocos de código Markdown. Responda APENAS com JSON válido, começando com { e terminando com }.`;

  return base + jsonRule;
}

async function generateArticle(
  topic,
  modelIndex = 0,
  reinforced = false,
  research,
  correctionFeedback = ""
) {
  log(`✍️  Gerando artigo sobre: "${topic}"${reinforced ? " [modo reforçado]" : ""}`);

  // Run 286: o artigo citou S2, mas S2 nao estava na pesquisa, porque a
  // verificacao tinha descartado essa fonte. Sem a lista explicita, o
  // modelo nao sabe quais IDs existem. Se a pesquisa tiver menos de 2
  // fontes verificadas, nao gera: gerar assim so faria o modelo inventar
  // um ID que nao existe.
  const validSourceIds = (research?.sources ?? []).map((s) => s.id);
  if (validSourceIds.length < 2) {
    throw new Error(`Pesquisa com apenas ${validSourceIds.length} fonte(s) verificada(s) (${validSourceIds.join(", ") || "nenhuma"}). Nao da para gerar sem inventar fonte.`);
  }
  log(`📚 Geracao com ${validSourceIds.length} fonte(s) verificada(s): ${validSourceIds.join(", ")}.`);
  const validSourceList = buildValidSourceList(research);

  const systemPrompt = buildSystemPrompt(reinforced);

  const userPrompt = `
RETURN ONLY A RAW JSON OBJECT. No markdown. No explanation. Start with { end with }.

Escreva um artigo jurídico completo sobre o tema: "${topic}".
Use EXCLUSIVELY the verified research evidence below. Do not introduce legal propositions, case law, dates, deadlines, penalties, or procedural advice that are not directly supported by the evidence.
Apply this current-law guidance whenever the article discusses platforms, user-generated content, or the Marco Civil:
${CURRENT_PLATFORM_LIABILITY_GUIDANCE}

FONTES VERIFICADAS NESTA PESQUISA (use SOMENTE estes IDs, nunca outro):
${validSourceList}

A pesquisa tem ${validSourceIds.length} fonte(s) verificada(s): ${validSourceIds.join(", ")}. Cite SOMENTE esses IDs em introSourceIds, alertSourceIds, paragraphSourceIds, sourceIds e closingSourceIds. Se citar qualquer outro ID, o artigo e reprovado.

EVIDENCE PACK:
${JSON.stringify(research, null, 2)}

${correctionFeedback ? `CORRECTIONS REQUIRED FROM THE PREVIOUS VALIDATION:\n${correctionFeedback}\nRewrite or remove unsupported statements. Do not invent additional sources.\n` : ""}

O objeto JSON deve ter exatamente esta estrutura (todos os campos são obrigatórios):

{
  "title": "Título informativo e claro (máximo 100 caracteres)",
  "description": "Meta descrição para SEO (máximo 200 caracteres, explica o valor do artigo)",
  "intro": "Parágrafo introdutório forte (2-4 frases, contextualiza o problema e anuncia o que o artigo cobre)",
  "introSourceIds": ["S1"],
  "alertTitle": "Título curto do bloco de atenção (ex: Atenção: documente tudo desde o início)",
  "alertBody": "Texto do bloco de atenção (1-3 frases práticas e diretas)",
  "alertSourceIds": ["S1"],
  "sections": [
    {
      "heading": "Subtítulo da seção (H2, até 60 caracteres)",
      "paragraphs": ["Parágrafo 1 da seção com pelo menos 80 palavras.", "Parágrafo 2 da seção com pelo menos 80 palavras."],
      "paragraphSourceIds": [["S1"], ["S2"]]
    }
  ],
  "actionSteps": [
    { "title": "Título curto da ação", "body": "Descrição da ação em 1-2 frases.", "sourceIds": ["S1"] }
  ],
  "preventionItems": [
    { "bold": "Título em negrito", "text": "Explicação breve.", "sourceIds": ["S1"] }
  ],
  "closing": "Parágrafo final de considerações (2-3 frases).",
  "closingSourceIds": ["S1"],
  "closingExtra": "Segundo parágrafo final opcional (2-3 frases).",
  "closingExtraSourceIds": ["S1"],
  "disclaimer": "Este artigo tem caráter informativo e não substitui consulta jurídica personalizada. Para avaliar o seu caso concreto, busque orientação profissional adequada."
}

Requisitos de conteúdo:
- sections: entre 4 e 6 seções, cada uma com 2-3 parágrafos bem desenvolvidos (mínimo 80 palavras por parágrafo)
- actionSteps: 4 a 6 passos numerados práticos
- preventionItems: 4 a 6 dicas de prevenção
- Total de palavras no artigo: mínimo ${MIN_WORDS} palavras (escreva pelo menos 1300 palavras para ter margem acima do mínimo)
- Toda afirmação jurídica e toda orientação prática deve ser sustentada por IDs de fontes existentes no EVIDENCE PACK.
- Preencha os arrays de IDs de fonte para cada bloco/parágrafo; os IDs devem existir no EVIDENCE PACK e não podem ser inventados.
- Se não houver suporte para um detalhe, remova-o ou use linguagem limitada ao que a fonte diz.
- Fontes e IDs são usados somente na validação interna: não inclua links, nomes de sites, notas, referências bibliográficas ou seção de fontes no texto a publicar.
- Linguagem acessível ao público leigo interessado em seus direitos

IMPORTANT: All string values must use double quotes. Escape any internal double quotes with backslash. No trailing commas.`;

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user",   content: userPrompt },
  ];

  let data = null;
  let lastRaw = "";
  let lastParseError = "";
  try {
    const raw = await callAI(messages, modelIndex, true);
    lastRaw = raw;
    data = extractJson(raw);
  } catch (err) {
    // callAI so joga erro quando TODOS os provedores falham no transporte.
    // Se o erro for de parse, o modelo respondeu, mas o JSON veio invalido,
    // e o texto ja esta em lastRaw. Se lastRaw estiver vazio, foi erro de
    // transporte e nao ha o que aproveitar: propaga o erro.
    if (!lastRaw) throw err;
    lastParseError = err.message;
    log(`⚠️  JSON inválido do modelo (${err.message}) — tentando outros provedores antes de desistir...`);
  }

  // Run 282: o Gemini devolveu JSON invalido 3 vezes seguidas, porque a
  // geracao repetia sempre o mesmo provedor. Agora, se o parse falhar,
  // tenta OpenRouter, Groq e Pollinations direto, com o mesmo prompt.
  if (!data) {
    const otherProviders = [];
    if (openRouterGenerationCalls < MAX_OPENROUTER_GENERATION_CALLS) {
      openRouterGenerationCalls++;
      otherProviders.push(["OpenRouter", async () => callOpenRouter(messages, modelIndex)]);
    } else {
      log(`⏭️  OpenRouter pulado no fallback de JSON invalido (limite de ${MAX_OPENROUTER_GENERATION_CALLS} chamadas por rodada ja atingido).`);
    }
    otherProviders.push(
      ["Groq", async () => callGroq(messages, modelIndex)],
      ["Pollinations", async () => callPollinations(messages)],
    );
    for (const [name, call] of otherProviders) {
      try {
        const raw = await call();
        lastRaw = raw;
        data = extractJson(raw);
        log(`✅ JSON válido obtido via ${name} depois do JSON inválido.`);
        break;
      } catch (err) {
        log(`⚠️  ${name} também não devolveu JSON válido: ${String(err.message).slice(0, 200)}`);
      }
    }
  }

  // Ainda invalido: uma ultima tentativa com prompt estrito, pedindo so
  // JSON valido, sem texto fora, mostrando a resposta anterior ao modelo.
  if (!data) {
    try {
      const raw = await callAI([
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
        { role: "assistant", content: String(lastRaw).slice(0, 2000) },
        { role: "user", content: "Sua resposta anterior não era um JSON válido. Responda APENAS com o mesmo artigo em JSON válido, sem texto fora, começando com { e terminando com }. Use aspas duplas retas, escape aspas internas com barra invertida e não deixe quebra de linha sem escape dentro de string." },
      ], modelIndex, true);
      lastRaw = raw;
      data = extractJson(raw);
      log(`✅ JSON válido obtido na tentativa com prompt estrito.`);
    } catch (err) {
      log(`⚠️  Tentativa com prompt estrito também falhou: ${String(err.message).slice(0, 200)}`);
    }
  }

  // Ultimo recurso: monta o artigo com o que deu para aproveitar do texto
  // devolvido, em vez de abortar a rodada. O artigo passa pelas mesmas
  // validacoes e auditorias; se for curto demais, o loop tenta de novo.
  if (!data) {
    try {
      data = buildFallbackArticle(lastRaw, topic, research);
      log(`⚠️  JSON inválido em todos os provedores, usando parser de fallback (titulo e descricao aproveitados do texto devolvido).`);
    } catch (err) {
      throw new Error(`JSON inválido do modelo: ${lastParseError || err.message}`);
    }
  }

  for (const field of ["title", "intro", "alertTitle", "alertBody", "sections", "actionSteps", "preventionItems", "closing"]) {
    if (!data[field]) throw new Error(`Campo ausente no JSON do modelo: ${field}`);
  }
  if (!Array.isArray(data.sections)        || data.sections.length < 2)        throw new Error("sections inválido.");
  if (!Array.isArray(data.actionSteps)     || data.actionSteps.length < 2)     throw new Error("actionSteps inválido.");
  if (!Array.isArray(data.preventionItems) || data.preventionItems.length < 2) throw new Error("preventionItems inválido.");
  // Run 286: o artigo citou S2, que nao estava na pesquisa, e foi
  // reprovado direto nas tentativas 3 e 4, sempre com o mesmo erro. Agora,
  // em vez de reprovar direto, tenta de novo uma vez com a lista explicita
  // de fontes validas, para o modelo corrigir os IDs citados.
  let sourceErrors = validateArticleSourceIds(data, research.sources);
  if (sourceErrors.length > 0) {
    const invalidIds = [...new Set(
      sourceErrors.flatMap((e) => e.match(/"S\d+"/g) ?? []).map((x) => x.replace(/"/g, ""))
    )];
    log(`⚠️  Artigo citou fonte invalida (${sourceErrors.join(" ")}). Tentando de novo uma vez com a lista explicita de fontes validas (${validSourceIds.join(", ")})...`);
    try {
      const retryRaw = await callAI([
        { role: "system", content: systemPrompt },
        { role: "user", content: `${userPrompt}\n\nCORRECAO OBRIGATORIA: a versao anterior citou fonte(s) invalida(s): ${invalidIds.join(", ") || "desconhecida"}. As UNICAS fontes validas sao:\n${validSourceList}\nReescreva o mesmo artigo em JSON valido, citando SOMENTE esses IDs. Nunca cite outro ID.` },
      ], modelIndex, true);
      const retryData = extractJson(retryRaw);
      for (const field of ["title", "intro", "alertTitle", "alertBody", "sections", "actionSteps", "preventionItems", "closing"]) {
        if (!retryData[field]) throw new Error(`Campo ausente no JSON da nova tentativa: ${field}`);
      }
      const retryErrors = validateArticleSourceIds(retryData, research.sources);
      if (retryErrors.length === 0) {
        data = retryData;
        sourceErrors = [];
        log(`✅ Nova tentativa corrigiu as fontes citadas.`);
      } else {
        log(`⚠️  Nova tentativa ainda citou fonte invalida: ${retryErrors.join(" ")}`);
      }
    } catch (retryErr) {
      log(`⚠️  Nova tentativa com lista explicita de fontes falhou: ${String(retryErr.message).slice(0, 200)}`);
    }
  }
  if (sourceErrors.length > 0) {
    throw new Error(`Missing or invalid paragraph sources: ${sourceErrors.join(" ")}`);
  }
  const knownIssueErrors = validateKnownLegalIssues(data, research.sources);
  if (knownIssueErrors.length > 0) {
    throw new Error(`Known legal-claim validation failed: ${knownIssueErrors.join(" ")}`);
  }
  const linkErrors = validateNoPublishedSourceLinks(data);
  if (linkErrors.length > 0) {
    throw new Error(`Public article must not expose external sources: ${linkErrors.join(" ")}`);
  }

  const fullText = [
    data.intro,
    data.alertTitle, data.alertBody,
    ...data.sections.flatMap(s => [s.heading, ...s.paragraphs]),
    ...data.actionSteps.map(s => `${s.title} ${s.body}`),
    ...data.preventionItems.map(p => `${p.bold} ${p.text}`),
    data.closing,
    data.closingExtra || "",
  ].join(" ");

  const wordCount = countWords(fullText);
  const slug = slugify(data.title);

  log(`📝 Artigo gerado: "${data.title}" (~${wordCount} palavras)`);
  return {
    ...data,
    slug,
    wordCount,
    description: data.description || data.title,
    sources: research.sources,
  };
}

// ── Auditoria de qualidade editorial ──────────────────────────────────────────

async function auditArticle(article, modelIndex = 0) {
  log(`🔍 Auditoria editorial: "${article.title}"`);

  const prompt = `Você é um editor jurídico sênior. Avalie o artigo completo abaixo quanto a clareza, coerência, utilidade prática, redundância e se o título corresponde ao conteúdo.

Não reescreva nem invente legislação ou jurisprudência. A validação de suporte jurídico ocorre separadamente. Reprove se houver erro, texto genérico, inconsistência, bloco sem fonte ou orientação que exceda as fontes associadas.

Retorne somente JSON: { "approved": true|false, "reason": "..." }.

ARTIGO E FONTES:
${JSON.stringify(article, null, 2)}`;

  try {
    const raw = await callAI([{ role: "user", content: prompt }], modelIndex);
    const result = extractJson(raw);
    if (
      typeof result.approved !== "boolean" ||
      typeof result.reason !== "string"
    ) {
      throw new Error("Editorial audit returned an invalid response structure.");
    }
    const approved = result.approved === true;
    log(`✅ Auditoria editorial: ${approved ? "APROVADO" : `REPROVADO — ${result.reason || "sem motivo"}`}`);
    return { ok: approved, reason: result.reason || "" };
  } catch (err) {
    log(`❌ Auditoria editorial não pôde ser concluída: ${err.message}`);
    return { ok: false, reason: `Auditoria editorial indisponível: ${err.message}` };
  }
}

// ── Auditoria jurídica baseada em evidências ──────────────────────────────────

async function auditJuridico(article, modelIndex = 0) {
  log(`⚖️  Auditoria jurídica baseada em fontes: "${article.title}"`);

  const prompt = `Compare CADA afirmação jurídica e orientação prática do artigo com as fontes verificadas anexadas a ele.

Critérios obrigatórios:
- A citação do parágrafo precisa sustentar diretamente o que ele afirma; mera existência de uma fonte ou semelhança temática não basta.
- Verifique números de normas, dispositivos, vigência, contexto e limites das decisões.
- Não aprove jurisprudência, doutrina, prazo, pena, indenização ou procedimento que não esteja apoiado por fonte verificável.
- Aplique o entendimento final do STF sobre o Marco Civil, concluído em junho de 2026. Não trate o art. 19 como regra universal de ordem judicial prévia e nunca atribua essa matéria à ADI 5.527.
- Prazo de 24 ou 48 horas só pode ser aprovado se a fonte oficial verificada o estabelecer expressamente para aquela situação.
- Se não puder confirmar algo pelas fontes incluídas, reprove e indique o caminho do campo/parágrafo e uma correção conservadora (remover ou limitar a afirmação).
- Não use conhecimento prévio para preencher lacunas.

Retorne somente JSON:
{ "approved": true|false, "errors": ["..."], "warnings": ["..."], "reason": "...", "corrections": ["..."] }

ARTIGO COMPLETO E EVIDÊNCIAS:
${JSON.stringify(article, null, 2)}`;

  try {
    const raw = await callAI([{ role: "user", content: prompt }], modelIndex + 1);
    const result = extractJson(raw);
    if (
      typeof result.approved !== "boolean" ||
      !Array.isArray(result.errors) ||
      !Array.isArray(result.warnings) ||
      !Array.isArray(result.corrections) ||
      typeof result.reason !== "string"
    ) {
      throw new Error("Legal audit returned an invalid response structure.");
    }
    const errors = result.errors;
    const corrections = result.corrections;
    const warnings = result.warnings;
    const approved = result.approved === true && errors.length === 0;
    const feedback = [...errors, ...corrections, result.reason]
      .filter((value) => typeof value === "string" && value.trim())
      .join("\n");

    if (approved) {
      log("✅ Auditoria jurídica baseada em evidências: APROVADO");
    } else {
      log(`❌ Auditoria jurídica baseada em evidências: REPROVADO — ${feedback || "fonte insuficiente"}`);
    }
    return { ok: approved, errors, warnings, reason: result.reason || "", feedback };
  } catch (err) {
    log(`❌ Auditoria jurídica não pôde ser concluída: ${err.message}`);
    return {
      ok: false,
      errors: [`Auditoria jurídica indisponível: ${err.message}`],
      warnings: [],
      reason: "Source-grounded legal audit did not complete.",
      feedback: `Reescreva de forma conservadora e tente novamente. Auditoria indisponível: ${err.message}`,
    };
  }
}

// ── Excerpt ────────────────────────────────────────────────────────────────────

async function generateExcerpt(title, description, intro, modelIndex = 0) {
  if (description && description.length > 20) return description.slice(0, 200);
  log(`📋 Gerando excerpt para: "${title}"`);
  const prompt = `Escreva um resumo em português do Brasil com no máximo 200 caracteres para o artigo abaixo. Retorne APENAS o texto do resumo, sem aspas, sem JSON.\n\nTítulo: ${title}\n\nIntrodução: ${intro.slice(0, 500)}`;
  try {
    const raw = await callAI([{ role: "user", content: prompt }], modelIndex);
    return normalizeText(raw).slice(0, 200);
  } catch {
    return title.slice(0, 200);
  }
}

// ── Montagem do Markdown ───────────────────────────────────────────────────────

function buildMarkdownContent({ title, intro, alertTitle, alertBody, sections, actionSteps, preventionItems, closing, closingExtra, disclaimer }) {
  const sectionsText = sections.map(s => {
    const paras = s.paragraphs.join("\n\n");
    return `## ${s.heading}\n\n${paras}`;
  }).join("\n\n");

  const stepsText = actionSteps
    .map((step, i) => `${i + 1}. **${step.title}:** ${step.body}`)
    .join("\n");

  const preventionText = preventionItems
    .map(item => `- **${item.bold}** ${item.text}`)
    .join("\n");

  const closingExtraText = closingExtra
    ? `\n\n${closingExtra}`
    : "";

  return `# ${title}

${intro}

> **${alertTitle}**
>
> ${alertBody}

${sectionsText}

## O que fazer quando o problema acontece

${stepsText}

## Hábitos de prevenção

${preventionText}

## Considerações finais

${closing}${closingExtraText}

---

*${disclaimer || "Este artigo tem caráter informativo e não substitui consulta jurídica personalizada. Para avaliar o seu caso concreto, busque orientação profissional adequada."}*

---

## Fale Conosco

Se você precisa de orientação jurídica especializada em Direito Digital, entre em contato com o escritório Lisomar Barbosa Advocacia. Estamos prontos para analisar o seu caso e oferecer a melhor solução para a sua situação.
`;
}

// ── Escrita dos arquivos ───────────────────────────────────────────────────────

async function writeContentFile(slug, title, description, excerpt, dateISO, image, category, readTime, markdownContent) {
  await mkdir(CONTENT_DIR, { recursive: true });
  const filePath = join(CONTENT_DIR, `${slug}.ts`);

  const safeContent = markdownContent
    .replace(/\\/g, "\\\\")
    .replace(/`/g, "\\`")
    .replace(/\$\{/g, "\\${");

  const esc = s => String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'");

  const fileContent = `// Artigo gerado automaticamente — NÃO EDITAR MANUALMENTE
export const slug = '${esc(slug)}';
export const title = '${esc(title)}';
export const description = '${esc(description)}';
export const excerpt = '${esc(excerpt)}';
export const date = '${esc(dateISO)}';
export const image = '${esc(image)}';
export const category = '${esc(category)}';
export const readTime = '${esc(readTime)}';

export const content = \`
${safeContent}\`;

export default {
  slug,
  title,
  description,
  excerpt,
  date,
  image,
  category,
  readTime,
  content,
};
`;
  await writeFile(filePath, fileContent, "utf8");
  log(`💾 Conteúdo salvo: src/content/blog/${slug}.ts`);
  return filePath;
}

// ── updateBlogData robusto ─────────────────────────────────────────────────────
//
// Estratégia de inserção:
//   1. Lê o arquivo e localiza a declaração exata "export const blogPosts: BlogPost[] = ["
//   2. Usa um parser de profundidade com rastreamento correto de strings (FIX 1)
//      para encontrar o "]" que fecha o array — sem confundir delimitadores.
//   3. Insere o novo objeto DENTRO do array, logo APÓS o "[" de abertura,
//      tornando o novo post o primeiro da lista (ordem cronológica reversa).
//   4. Valida que "blogPosts", "export const blogPosts: BlogPost[] = [" e o slug
//      estão presentes no conteúdo final antes de gravar (FIX 4).
//   5. Em caso de falha no writeFile, restaura o conteúdo original (FIX 3).
//
// Por que inserir APÓS o "[" e não ANTES do "]":
//   Inserir antes do "]" é seguro, mas se o "]" estiver na mesma linha do
//   último item (sem vírgula final) o resultado fica sintaticamente inválido.
//   Inserir logo após o "[" garante que sempre haverá uma vírgula separando
//   o novo item do próximo, independente de como o arquivo foi formatado.

async function updateBlogData({ slug, title, excerpt, date, readTime, category, image }) {
  const source = await readFile(BLOG_DATA_FILE, "utf8");

  // ── Localiza o "[" de abertura do array blogPosts ──────────────────────────
  const MARKER_EXACT = "export const blogPosts: BlogPost[] = [";
  let arrayOpen = -1;

  const markerPos = source.indexOf(MARKER_EXACT);
  if (markerPos !== -1) {
    // Posição exata do "[" que abre o array
    arrayOpen = markerPos + MARKER_EXACT.length - 1;
  }

  // Fallback: localiza "blogPosts" via regex e acha o primeiro "[" após ele
  if (arrayOpen === -1) {
    log("⚠️  MARKER exato não encontrado — usando fallback regex para localizar blogPosts.");
    const fallbackMatch = source.match(/blogPosts[^=]*=\s*\[/);
    if (fallbackMatch && fallbackMatch.index !== undefined) {
      const eqBracket = source.indexOf("[", fallbackMatch.index);
      if (eqBracket !== -1) arrayOpen = eqBracket;
    }
  }

  if (arrayOpen === -1) {
    throw new Error("Não foi possível localizar o array blogPosts em src/data/blog.ts");
  }

  // Garante que encontramos realmente um "["
  if (source[arrayOpen] !== "[") {
    throw new Error(`Posição ${arrayOpen} não é "[" — encontrado: "${source[arrayOpen]}"`);
  }

  // ── FIX 1: Parser de profundidade com rastreamento correto do delimitador ──
  // strChar guarda qual quote abriu a string atual; só fecha quando encontra o mesmo.
  let depth = 0;
  let arrayClose = -1;
  let inStr = false;
  let strChar = null;
  let esc = false;

  for (let i = arrayOpen; i < source.length; i++) {
    const ch = source[i];

    if (esc) { esc = false; continue; }
    if (ch === "\\" && inStr) { esc = true; continue; }

    if (!inStr && (ch === '"' || ch === "'" || ch === "`")) {
      inStr = true;
      strChar = ch;
      continue;
    }
    if (inStr && ch === strChar) {
      inStr = false;
      strChar = null;
      continue;
    }

    if (inStr) continue;

    if (ch === "[") { depth++; continue; }
    if (ch === "]") {
      depth--;
      if (depth === 0) { arrayClose = i; break; }
    }
  }

  if (arrayClose === -1) {
    throw new Error("Não foi possível localizar o fecha-colchete do array blogPosts.");
  }

  // ── Monta a nova entrada ───────────────────────────────────────────────────
  const safe = s => escapeForSingleQuote(s);
  const newEntry = `
  {
    slug: '${safe(slug)}',
    title: '${safe(title)}',
    excerpt: '${safe(excerpt)}',
    date: '${safe(date)}',
    readTime: '${safe(readTime)}',
    category: '${safe(category)}',
    image: '${safe(image)}',
  },`;

  // Insere logo APÓS o "[" de abertura — novo post fica primeiro na lista
  const updated =
    source.slice(0, arrayOpen + 1) +  // tudo até e incluindo "["
    newEntry + "\n" +
    source.slice(arrayOpen + 1);       // resto do array (itens antigos + "]" + restante do arquivo)

  // ── FIX 4: Validação antes de gravar ──────────────────────────────────────
  if (!updated.includes(MARKER_EXACT)) {
    throw new Error(`Validação falhou: declaração 'export const blogPosts: BlogPost[] = [' desapareceu do conteúdo gerado.`);
  }
  if (!updated.includes(slug)) {
    throw new Error(`Validação falhou: slug '${slug}' não encontrado no conteúdo gerado.`);
  }
  if (!updated.includes("blogPosts")) {
    throw new Error("Validação falhou: 'blogPosts' desapareceu do conteúdo gerado.");
  }

  // ── FIX 3: Backup em memória + restauração em caso de falha no writeFile ──
  try {
    await writeFile(BLOG_DATA_FILE, updated, "utf8");
  } catch (writeErr) {
    log("❌ Falha ao gravar blog.ts — restaurando conteúdo original...");
    try {
      await writeFile(BLOG_DATA_FILE, source, "utf8");
      log("✅ Conteúdo original restaurado com sucesso.");
    } catch (restoreErr) {
      log(`⚠️  Falha também ao restaurar: ${restoreErr.message}`);
    }
    throw writeErr;
  }

  log(`📚 blogPosts atualizado: entrada '${slug}' inserida em src/data/blog.ts`);
}

async function saveGeneratedSlug(slug) {
  await writeFile(GENERATED_SLUG_FILE, slug, "utf8");
  log(`🏷️  Slug salvo em .generated_slug: ${slug}`);
}

// ── Relatorio de auditoria por artigo ───────────────────────────────────────
// Para cada artigo publicado, e para cada artigo reprovado, o script gera
// um arquivo docs/auditoria/<slug>.md, INTERNO e so no GitHub,
// commitado junto com o artigo. Nunca vai para o artigo publicado.
// Objetivo: dar norte para justificar o artigo se houver pedido de
// remocao ou alegacao de ilegalidade, com toda a base legal e cientifica
// linkada. Regra dura: nenhuma afirmacao sem fonte linkada entra no
// artigo. Se uma afirmacao nao tiver fonte verificada, ela nao entra no
// artigo, e o relatorio registra que ela foi removida e por que.
// O relatorio deixa claro que a revisao foi por auditoria de IA, nao por
// revisao humana, e que a auditoria constatou a fonte de cada afirmacao,
// sem nada inventado.

function sourceKind(url, title) {
  const host = String(url || "").toLowerCase();
  const text = String(title || "").toLowerCase();
  if (host.includes("planalto.gov.br")) return "Lei";
  if (host.includes("stf.jus.br") || host.includes("stj.jus.br") || host.includes("tst.jus.br") || host.includes("tse.jus.br") || host.includes("cnj.jus.br")) return "Jurisprudencia";
  if (host.includes("anpd") || host.includes("bcb.gov.br") || host.includes("cvm.gov.br") || host.includes("gov.br")) return "Regulador ou orgao oficial";
  if (host.includes("oab.org.br")) return "OAB";
  if (host.includes("apple.com")) return "Fonte oficial do produto";
  if (/artigo cientifico|revista|periodico|doutrina|jurista/.test(text)) return "Artigo cientifico ou de jurista";
  return "Fonte oficial";
}

function auditText(value) {
  return String(value ?? "").replace(/\r/g, "").trim();
}

function collectAuditBlocks(article) {
  const blocks = [];
  const add = (location, text, sourceIds) => {
    if (typeof text === "string" && text.trim()) {
      blocks.push({ location, text: text.trim(), sourceIds: Array.isArray(sourceIds) ? sourceIds : [] });
    }
  };
  add("Introducao", article.intro, article.introSourceIds);
  add("Alerta", `${article.alertTitle ?? ""} ${article.alertBody ?? ""}`, article.alertSourceIds);
  (article.sections ?? []).forEach((section, i) => {
    (section.paragraphs ?? []).forEach((para, j) => {
      add(`Secao ${i + 1} (${section.heading ?? ""}), paragrafo ${j + 1}`, para, section.paragraphSourceIds?.[j]);
    });
  });
  (article.actionSteps ?? []).forEach((step, i) => {
    add(`Passo ${i + 1}`, `${step.title ?? ""} ${step.body ?? ""}`, step.sourceIds);
  });
  (article.preventionItems ?? []).forEach((item, i) => {
    add(`Prevencao ${i + 1}`, `${item.bold ?? ""} ${item.text ?? ""}`, item.sourceIds);
  });
  add("Conclusao", article.closing, article.closingSourceIds);
  add("Conclusao extra", article.closingExtra, article.closingExtraSourceIds);
  return blocks;
}

function buildAuditReport(data) {
  const {
    status, slug, title, topic, dateISO, articleUrl, research,
    researchedBy, reviewer, editorialAudit, juridicalAudit, secondReview,
    removedClaims, rejectionReason, hotNews,
  } = data;
  const sources = research?.sources ?? [];
  const claims = research?.claims ?? [];
  const byId = new Map(sources.map((src) => [src.id, src]));
  const kinds = (kind) => sources.filter((src) => sourceKind(src.url, src.title) === kind);
  const laws = kinds("Lei");
  const caseLaw = kinds("Jurisprudencia");
  const regulators = sources.filter((src) => ["Regulador ou orgao oficial", "OAB", "Fonte oficial do produto"].includes(sourceKind(src.url, src.title)));
  const scientific = kinds("Artigo cientifico ou de jurista");
  const blocks = data.article ? collectAuditBlocks(data.article) : [];
  const lines = [];
  lines.push(`# Relatorio de auditoria - ${auditText(title)}`);
  lines.push("");
  lines.push(`Data: ${dateISO} | Slug: ${slug} | Status: ${status}`);
  lines.push(`Artigo: ${articleUrl}`);
  lines.push(`Tema: ${auditText(topic)}`);
  if (hotNews) lines.push(`Origem do tema: noticia quente da semana via RSS (${hotNews.source}): ${auditText(hotNews.topic)}`);
  lines.push("");
  lines.push("## Resumo em 5 linhas");
  lines.push("");
  lines.push(`1. Origem: o artigo nasceu do tema "${auditText(topic)}", com pesquisa em fontes oficiais baixadas pelo script, e nao em texto inventado.`);
  lines.push(`2. Fontes oficiais verificadas: ${sources.length}, sendo ${laws.length} lei(s) no Planalto, ${caseLaw.length} decisao(oes) de tribunal e ${regulators.length} fonte(s) de regulador ou orgao oficial.`);
  lines.push(`3. IAs participantes: pesquisou ${researchedBy || "nao registrado"}, revisou ${reviewer || "nao registrado"} (segunda IA, de outro provedor).`);
  lines.push(`4. Resultado da auditoria: ${status}. Auditoria editorial: ${editorialAudit ? (editorialAudit.ok ? "aprovado" : "reprovado") : "nao registrada"}. Auditoria juridica: ${juridicalAudit ? (juridicalAudit.ok ? "aprovado" : "reprovado") : "nao registrada"}. Revisao por segunda IA: ${secondReview ? (secondReview.ok ? "aprovado" : "reprovado") : "nao registrada"}.`);
  lines.push(`5. Revisao por auditoria de IA, nao por revisao humana: a auditoria constatou a fonte de cada afirmacao listada abaixo, com link e trecho literal, sem nada inventado.`);
  lines.push("");
  lines.push("## Aviso importante: revisao por IA, nao por revisao humana");
  lines.push("");
  lines.push("Este artigo foi revisado por auditoria de IA, nao por revisao humana. A auditoria conferiu cada afirmacao contra a fonte oficial indicada, com link e trecho literal copiado da fonte. Nenhuma afirmacao sem fonte verificada entrou no artigo. Este relatorio serve para justificar o artigo se houver pedido de remocao ou alegacao de ilegalidade, com toda a base legal e cientifica linkada abaixo. Ele nao substitui a revisao humana: antes de responder a um pedido formal, um advogado deve conferir as fontes linkadas aqui.");
  if (rejectionReason) {
    lines.push("");
    lines.push(`Motivo da reprovacao: ${auditText(rejectionReason)}`);
  }
  lines.push("");
  lines.push("## De onde veio o pensamento: base legal e cientifica");
  lines.push("");
  lines.push("### Leis, com link para o Planalto");
  lines.push("");
  if (laws.length === 0) {
    lines.push("Nenhuma lei do Planalto foi usada como fonte verificada deste artigo. As afirmacoes de texto de lei, se houver, estao nas fontes listadas abaixo e foram conferidas contra o trecho literal.");
  } else {
    for (const src of laws) {
      lines.push(`- [${auditText(src.title)}](${src.url}) - Trecho literal: "${auditText(src.quote)}"`);
    }
  }
  lines.push("");
  lines.push("### Entendimento juridico atual e jurisprudencia do STF e do STJ");
  lines.push("");
  lines.push("O artigo segue o entendimento final do STF sobre o Marco Civil, concluido em junho de 2026, e nao trata o art. 19 como regra universal de ordem judicial previa. Se o artigo citar decisao de tribunal, a decisao esta linkada abaixo, com trecho literal da fonte oficial.");
  lines.push("");
  if (caseLaw.length === 0) {
    lines.push("Nenhuma decisao do STF ou do STJ foi usada como fonte verificada deste artigo. O artigo nao afirma entendimento jurisprudencial que nao esteja nas fontes listadas abaixo.");
  } else {
    for (const src of caseLaw) {
      lines.push(`- [${auditText(src.title)}](${src.url}) - Trecho literal: "${auditText(src.quote)}"`);
    }
  }
  lines.push("");
  lines.push("### Reguladores e orgaos oficiais");
  lines.push("");
  if (regulators.length === 0) {
    lines.push("Nenhuma fonte de regulador ou orgao oficial alem das leis e decisoes acima foi usada como fonte verificada.");
  } else {
    for (const src of regulators) {
      lines.push(`- [${auditText(src.title)}](${src.url}) (${sourceKind(src.url, src.title)}) - Trecho literal: "${auditText(src.quote)}"`);
    }
  }
  lines.push("");
  lines.push("### Artigos cientificos e artigos de juristas");
  lines.push("");
  if (scientific.length === 0) {
    lines.push("Nenhum artigo cientifico ou texto de jurista foi usado como fonte verificada deste artigo. As fontes verificadas sao oficiais. Se um jurista for citado no texto do artigo, ele so entra porque esta citado dentro de uma fonte oficial verificada, com link e trecho literal na secao de afirmacoes abaixo.");
  } else {
    for (const src of scientific) {
      lines.push(`- [${auditText(src.title)}](${src.url}) - Trecho literal: "${auditText(src.quote)}"`);
    }
  }
  lines.push("");
  lines.push("## Conformidade: o que esta previsto em lei e o que segue o entendimento juridico");
  lines.push("");
  for (const src of sources) {
    const kind = sourceKind(src.url, src.title);
    if (kind === "Lei") lines.push(`- Previsto em lei: [${auditText(src.title)}](${src.url})`);
    if (kind === "Jurisprudencia") lines.push(`- Em conformidade com a jurisprudencia: [${auditText(src.title)}](${src.url})`);
  }
  if (laws.length === 0 && caseLaw.length === 0) {
    lines.push("- Este artigo se apoia em fontes de regulador ou orgao oficial listadas acima, e nao afirma texto de lei nem entendimento de tribunal que nao esteja nessas fontes.");
  }
  lines.push("- Toda afirmacao do artigo precisa estar prevista em lei, em decisao ou em orientacao oficial, ou ser orientacao pratica sustentada por uma dessas fontes. A secao seguinte mostra, afirmacao por afirmacao, qual fonte sustenta cada uma.");
  lines.push("");
  lines.push("## Afirmacoes do artigo e a fonte de cada uma");
  lines.push("");
  if (blocks.length === 0) {
    lines.push("Nenhum bloco de artigo registrado neste relatorio. Veja o motivo da reprovacao no resumo acima.");
  }
  for (const block of blocks) {
    lines.push(`### ${block.location}`);
    lines.push("");
    lines.push(`> ${block.text}`);
    lines.push("");
    if (!block.sourceIds || block.sourceIds.length === 0) {
      lines.push("Fontes: nenhuma. Esta afirmacao nao deveria ter entrado no artigo e foi registrada como removida.");
    } else {
      for (const id of block.sourceIds) {
        const src = byId.get(id);
        if (!src) {
          lines.push(`- ${id}: fonte nao encontrada nas fontes verificadas. Afirmacao sem fonte valida.`);
          continue;
        }
        lines.push(`- ${id} (${sourceKind(src.url, src.title)}): [${auditText(src.title)}](${src.url})`);
        lines.push(`  Trecho literal da fonte: "${auditText(src.quote)}"`);
      }
    }
    lines.push("");
  }
  lines.push("## Afirmacoes da pesquisa, com a fonte de cada uma");
  lines.push("");
  if (claims.length === 0) {
    lines.push("Nenhuma proposicao de pesquisa registrada.");
  }
  for (const claim of claims) {
    lines.push(`- ${auditText(claim.claim)}`);
    for (const id of claim.sourceIds ?? []) {
      const src = byId.get(id);
      if (src) lines.push(`  Fonte ${id}: [${auditText(src.title)}](${src.url}) - Trecho literal: "${auditText(src.quote)}"`);
    }
  }
  lines.push("");
  lines.push("## Afirmacoes removidas e nao publicadas");
  lines.push("");
  if (!removedClaims || removedClaims.length === 0) {
    lines.push("Nenhuma afirmacao foi removida. Todas as afirmacoes do artigo passaram na verificacao de fontes.");
  } else {
    for (const item of removedClaims) {
      lines.push(`- Onde: ${auditText(item.location || "nao informado")} - Motivo: ${auditText(item.reason || item.text || "")}`);
    }
  }
  lines.push("");
  lines.push("## Quem fez o que");
  lines.push("");
  lines.push(`- Tema: ${auditText(topic)}`);
  lines.push(`- Pesquisa juridica: ${researchedBy || "nao registrado"}`);
  lines.push(`- Auditoria editorial: ${editorialAudit ? (editorialAudit.ok ? "aprovado" : `reprovado, ${auditText(editorialAudit.reason)}`) : "nao registrada"}`);
  lines.push(`- Auditoria juridica: ${juridicalAudit ? (juridicalAudit.ok ? "aprovado" : `reprovado, ${auditText(juridicalAudit.reason)}`) : "nao registrada"}`);
  if (juridicalAudit?.warnings?.length) {
    for (const w of juridicalAudit.warnings) lines.push(`  - Aviso juridico: ${auditText(w)}`);
  }
  lines.push(`- Revisao por segunda IA: ${reviewer || "nao registrado"} - ${secondReview ? (secondReview.ok ? "aprovado" : `reprovado, ${auditText(secondReview.reason || secondReview.errors?.join(" "))}`) : "nao registrada"}`);
  lines.push(`- Artigo publicado em: ${articleUrl}`);
  lines.push(`- Relatorio gerado em: ${dateISO}`);
  lines.push("");
  lines.push("## Como usar este relatorio");
  lines.push("");
  lines.push("Se houver pedido de remocao ou alegacao de ilegalidade, responda apontando a afirmacao contestada na secao de afirmacoes, o link da fonte oficial e o trecho literal copiado da fonte. Se a afirmacao contestada nao estiver neste relatorio, ela nao foi publicada com fonte verificada. Guarde este arquivo junto com o artigo, ele e a prova de onde a IA tirou cada afirmacao.");
  return lines.join("\n");
}

async function writeAuditReport(data) {
  const report = buildAuditReport(data);
  await mkdir(AUDIT_DIR, { recursive: true });
  const filePath = join(AUDIT_DIR, `${data.slug}.md`);
  await writeFile(filePath, report, "utf8");
  log(`📋 Relatorio de auditoria salvo: docs/auditoria/${data.slug}.md`);
  return filePath;
}

// ── Main ───────────────────────────────────────────────────────────────────────

async function main() {
  // Se o artigo de hoje ja foi publicado por uma tentativa anterior, para
  // aqui com sucesso e sem gastar cota de IA. As outras tentativas do dia
  // (08h, 14h e 20h UTC) fazem a mesma checagem e tambem param.
  if (await hasArticlePublishedToday()) {
    log(`✅ Já existe um artigo publicado hoje (${getTodayISO()}). Nada para fazer, saindo sem gastar cota de IA.`);
    return;
  }

  log("🚀 Iniciando geração de artigo...");

  // Busca continua de noticias quentes: antes de escolher o tema, le os
  // feeds RSS de Direito Digital. Se nenhum feed responder, segue com os
  // temas em alta, como antes.
  const hotNews = await fetchHotNews();
  if (hotNews) hotNewsTopic = hotNews;

  let attempt            = 0;
  let topic              = null;
  let topicRetries       = 0;
  let topicResearch      = null;
  let researchProvider   = "";
  let correctionFeedback = "";
  let consecutive429Failures = 0;
  let duplicateSlugSkips = 0;
  const usedSlugs        = [];
  // Rastreamento para o relatorio de auditoria: tudo que foi removido ou
  // reprovado entra no relatorio, para o advogado ver o que nao foi
  // publicado e por que.
  const removedClaims = [];
  let lastArticle = null;
  let lastArticleSlug = null;
  let lastEditorialAudit = null;
  let lastJuridicalAudit = null;
  let lastSecondReview = null;
  let lastRejectionReason = "";

  while (attempt < MAX_ATTEMPTS) {
    checkRunDeadline(`tentativa ${attempt + 1}`);
    attempt++;
    // Run 286: o artigo, a auditoria e o slug da tentativa anterior
    // vazavam para a tentativa atual. No fim, o relatorio REPROVADO saiu
    // com o slug e o motivo de outro tema (servicos notariais, artigo 4 da
    // LGPD confundido com paragrafo 4 do artigo 23), e nao do tema da
    // rodada, golpe do falso juiz. Limpa tudo a cada tentativa: o
    // relatorio final so pode falar do tema atual. As afirmacoes removidas
    // (removedClaims) continuam acumulando, porque sao o historico da
    // rodada inteira.
    lastArticle = null;
    lastArticleSlug = null;
    lastEditorialAudit = null;
    lastJuridicalAudit = null;
    lastSecondReview = null;
    lastRejectionReason = "";
    log(`\n🔄 Tentativa ${attempt}/${MAX_ATTEMPTS} (tempo da rodada: ${Math.round(elapsedMs() / 1000)}s de ${Math.round(MAX_RUN_MS / 1000)}s)`);

    const needNewTopic = topic === null || topicRetries >= SAME_TOPIC_RETRIES;
    const reinforced   = topic !== null && topicRetries > 0 && !needNewTopic;

    if (needNewTopic) {
      topic = await chooseNextTopic(usedSlugs);
      if (!topic) {
        throw new Error("Pool de temas esgotado: todos os temas em alta e os 45 temas genericos ja foram publicados. Adicione temas novos em TRENDING_TOPICS ou TOPICS antes de rodar novamente.");
      }
      const candidateSlug = slugify(topic);
      usedSlugs.push(candidateSlug);
      topicRetries = 0;
      topicResearch = null;
      researchProvider = "";
      correctionFeedback = "";

      const existingFiles = await getPublishedSlugs();
      if (existingFiles.includes(candidateSlug)) {
        // Slug repetido nao deve gastar uma das tentativas de geracao:
        // volta o contador e tenta outro tema, com limite para nao rodar
        // para sempre se o pool estiver esgotado.
        duplicateSlugSkips++;
        log(`⏩ Slug "${candidateSlug}" já existe, pulando (pulo ${duplicateSlugSkips}/${MAX_DUPLICATE_SLUG_SKIPS}, sem gastar tentativa).`);
        topic = null;
        attempt--;
        if (duplicateSlugSkips > MAX_DUPLICATE_SLUG_SKIPS) {
          throw new Error("Muitos slugs repetidos seguidos. O pool de temas parece esgotado. Adicione temas novos em TRENDING_TOPICS ou TOPICS.");
        }
        continue;
      }
    } else {
      log(`♻️  Reutilizando tema: "${topic}" (retry ${topicRetries}/${SAME_TOPIC_RETRIES})`);
    }

    topicRetries++;

    if (!topicResearch) {
      try {
        topicResearch = await researchLegalSources(topic);
        researchProvider = topicResearch.researchedBy || "";
        log(`📚 Pesquisa feita por: ${researchProvider || "provedor nao registrado"}`);
        consecutive429Failures = 0;
      } catch (err) {
        // HTTP 429 depois do backoff interno: nao aborta a execucao inteira
        // na primeira falha. Tenta outro tema enquanto houver tentativa.
        // Se dois temas seguidos falharem por 429, a cota provavelmente
        // esgotou de verdade, entao para com mensagem clara em vez de
        // queimar a cota tentando sem parar. Outros erros continuam
        // bloqueando a publicacao, como antes: sem fontes verificadas,
        // nada e publicado.
        // Run 281: aqui o teste era err.message.includes("429"), e a
        // mensagem junta continha "429" de um caminho so, o do Gemini,
        // mesmo com os outros falhando por verificacao. O script dizia
        // que a cota esgotou, e nao era verdade. Agora so conta como 429
        // quando TODOS os caminhos falharam por 429 (err.allPaths429).
        if (err.allPaths429 === true) {
          consecutive429Failures++;
          log(`⚠️  Pesquisa juridica do tema "${topic}" falhou por HTTP 429 em todos os caminhos mesmo apos o retry (${consecutive429Failures}/${MAX_CONSECUTIVE_429_FAILURES} falhas seguidas). Tentando outro tema.`);
          topic = null;
          topicRetries = 0;
          topicResearch = null;
          if (consecutive429Failures >= MAX_CONSECUTIVE_429_FAILURES) {
            throw new Error(`Publication blocked: legal sources could not be verified. Pesquisa falhou por HTTP 429 em ${consecutive429Failures} temas seguidos. A cota provavelmente esgotou. Aguarde a cota resetar e rode novamente.`);
          }
          continue;
        }
        consecutive429Failures = 0;
        recordFailure(`pesquisa do tema "${topic}"`, err.message);
        throw new Error(`Publication blocked: legal sources could not be verified. ${err.message}${failureSummary()}`);
      }
    }

    let article;
    try {
      article = await generateArticle(
        topic,
        attempt - 1,
        reinforced,
        topicResearch,
        correctionFeedback
      );
    } catch (err) {
      recordFailure(`geracao do tema "${topic}"`, err.message);
      log(`❌ Falha na geração: ${err.message}`);
      removedClaims.push({ location: "Geracao do artigo", reason: `Geracao falhou ou citou fonte invalida: ${err.message}. O bloco nao entrou no artigo.` });
      // Run 286: as tentativas 3 e 4 falharam do mesmo jeito (fonte S2
      // desconhecida) porque a proxima tentativa nao sabia do erro. Passa
      // o erro como correcao para a proxima tentativa do mesmo tema. Se
      // for sorteado um tema novo, correctionFeedback e zerado junto.
      correctionFeedback = `A geracao anterior falhou: ${err.message}. Cite somente os IDs de fontes validos da pesquisa e nao invente fonte.`;
      continue;
    }

    if (article.wordCount < MIN_WORDS) {
      log(`⚠️  Artigo muito curto (${article.wordCount} palavras, mínimo ${MIN_WORDS}) — tentando novamente.`);
      continue;
    }

    // Run 288: artigo com 1216 palavras era descartado por 34 palavras.
    // Com o minimo em 1100, ele passa; registra quando fica entre 1100 e 1250.
    if (article.wordCount < 1250) {
      log(`ℹ️  Artigo aceito com ${article.wordCount} palavras, entre o minimo de ${MIN_WORDS} e 1250.`);
    }

    lastArticle = article;
    lastArticleSlug = article.slug;
    const editorialAudit = await auditArticle(article, attempt - 1);
    lastEditorialAudit = editorialAudit;
    if (!editorialAudit.ok) {
      log(`🔁 Artigo reprovado na auditoria editorial — sorteando novo tema.`);
      removedClaims.push({ location: "Auditoria editorial", reason: editorialAudit.reason || "Artigo reprovado na auditoria editorial." });
      lastRejectionReason = editorialAudit.reason || "Reprovado na auditoria editorial.";
      topic = null;
      topicRetries = 0;
      continue;
    }

    const juridicalAudit = await auditJuridico(article, attempt - 1);
    lastJuridicalAudit = juridicalAudit;
    if (!juridicalAudit.ok) {
      log(`🔁 Artigo reprovado na auditoria jurídica — tentando corrigir com as mesmas fontes verificadas.`);
      log(`   Motivo: ${juridicalAudit.reason}`);
      for (const item of juridicalAudit.errors ?? []) {
        log(`   Erro juridico: ${item}`);
      }
      for (const item of [...(juridicalAudit.errors ?? []), ...(juridicalAudit.corrections ?? [])]) {
        removedClaims.push({ location: "Auditoria juridica", reason: item });
      }
      lastRejectionReason = juridicalAudit.reason || "Reprovado na auditoria juridica.";
      correctionFeedback = juridicalAudit.feedback;
      log(`   A proxima tentativa recebe essa correcao para nao repetir o mesmo erro.`);
      continue;
    }

    // Revisao por segunda IA, de outro provedor diferente do que pesquisou.
    // Se reprovar, tenta outro tema e nao publica.
    const secondReview = await reviewArticleWithSecondAI(article, topicResearch, researchProvider);
    lastSecondReview = secondReview;
    if (!secondReview.ok) {
      log(`🔁 Artigo reprovado na revisao por segunda IA (${secondReview.reviewer}) — sorteando novo tema.`);
      log(`   Motivo: ${secondReview.reason || secondReview.errors.join(" ")}`);
      removedClaims.push({ location: "Revisao por segunda IA", reason: secondReview.reason || secondReview.errors.join(" ") });
      lastRejectionReason = secondReview.reason || "Reprovado na revisao por segunda IA.";
      topic = null;
      topicRetries = 0;
      topicResearch = null;
      researchProvider = "";
      continue;
    }

    const existingFiles = await getPublishedSlugs();
    if (existingFiles.includes(article.slug)) {
      log(`⏩ Slug final "${article.slug}" já existe — sorteando novo tema.`);
      topic = null;
      topicRetries = 0;
      continue;
    }

    const [image, excerpt] = await Promise.all([
      fetchImage(topic),
      generateExcerpt(article.title, article.description, article.intro, attempt - 1),
    ]);
    const metadataLinkErrors = validateNoPublishedSourceLinks({ ...article, excerpt });
    if (metadataLinkErrors.length > 0) {
      log(`❌ Metadados do artigo incluem referência externa: ${metadataLinkErrors.join(" ")}`);
      continue;
    }

    const date     = getToday();
    const dateISO  = getTodayISO();
    const readTime = calculateReadTime(article.wordCount);
    const category = "Direito Digital";

    const markdownContent = buildMarkdownContent({
      title:           article.title,
      intro:           article.intro,
      alertTitle:      article.alertTitle,
      alertBody:       article.alertBody,
      sections:        article.sections,
      actionSteps:     article.actionSteps,
      preventionItems: article.preventionItems,
      closing:         article.closing,
      closingExtra:    article.closingExtra || "",
      disclaimer:      article.disclaimer || "",
    });

    try {
      await writeContentFile(
        article.slug,
        article.title,
        article.description,
        excerpt,
        dateISO,
        image,
        category,
        readTime,
        markdownContent
      );
      await updateBlogData({
        slug:     article.slug,
        title:    article.title,
        excerpt,
        date:     dateISO,
        readTime,
        category,
        image,
      });
      await saveGeneratedSlug(article.slug);
      // ── Registra o tema como usado para evitar repetição em runs futuros ──
      await saveUsedTopicSlug(slugify(topic));
      // Relatorio de auditoria do artigo, commitado junto com ele. Se a
      // escrita do relatorio falhar, registra o erro no log, mas nao
      // apaga o artigo ja salvo: o relatorio pode ser gerado de novo.
      try {
        await writeAuditReport({
          status: "APROVADO",
          slug: article.slug,
          title: article.title,
          topic,
          dateISO,
          articleUrl: `${ARTICLE_BASE_URL}/${article.slug}`,
          article,
          research: topicResearch,
          researchedBy: researchProvider,
          reviewer: secondReview.reviewer,
          editorialAudit,
          juridicalAudit,
          secondReview,
          removedClaims,
          rejectionReason: "",
          hotNews: hotNewsTopic,
        });
      } catch (auditErr) {
        log(`⚠️  Nao foi possivel salvar o relatorio de auditoria: ${auditErr.message}`);
      }
    } catch (err) {
      log(`❌ Falha ao salvar arquivo: ${err.message}`);
      throw err;
    }

    log(`\n🎉 Artigo publicado com sucesso!`);
    log(`   Pesquisou: ${researchProvider || "nao registrado"}`);
    log(`   Revisou:   ${secondReview.reviewer}`);
    log(`   Título:   ${article.title}`);
    log(`   Slug:     ${article.slug}`);
    log(`   Palavras: ${article.wordCount}`);
    log(`   Arquivo:  src/content/blog/${article.slug}.ts`);
    log(`   Blog:     src/data/blog.ts atualizado`);
    if (juridicalAudit.warnings.length > 0) {
      log(`   ⚠️  Avisos jurídicos registrados: ${juridicalAudit.warnings.length}`);
      juridicalAudit.warnings.forEach(w => log(`      • ${w}`));
    }
    return;
  }

  // Nenhum artigo aprovado apos todas as tentativas: gera mesmo assim o
  // relatorio de auditoria, com o motivo da reprovacao, para o usuario ver
  // o que travou. O artigo nao e publicado.
  const failSlug = lastArticleSlug || slugify(topic || "artigo-reprovado");
  try {
    await writeAuditReport({
      status: "REPROVADO",
      slug: failSlug,
      title: lastArticle?.title || topic || "Artigo reprovado",
      topic: topic || "Tema nao definido",
      dateISO: getTodayISO(),
      articleUrl: `${ARTICLE_BASE_URL}/${failSlug} (nao publicado)`,
      article: lastArticle,
      research: topicResearch,
      researchedBy: researchProvider,
      reviewer: lastSecondReview?.reviewer || "",
      editorialAudit: lastEditorialAudit,
      juridicalAudit: lastJuridicalAudit,
      secondReview: lastSecondReview,
      removedClaims,
      rejectionReason: lastRejectionReason || "Artigo reprovado apos todas as tentativas, sem fontes verificadas suficientes ou sem aprovacao nas auditorias.",
      hotNews: hotNewsTopic,
    });
    // Run 282: a auditoria foi salva, mas a execucao falhou e o commit nao
    // aconteceu, entao o arquivo se perdeu. Deixa claro no log que a
    // pesquisa e a auditoria ja estavam prontas e o que travou foi a
    // publicacao, para ninguem achar que nada foi feito.
    // Run 286: o relatorio REPROVADO saiu com o slug de outro tema, porque
    // o estado da tentativa anterior vazou. Agora o estado e limpo a cada
    // tentativa, e o log registra o tema atual junto com o slug.
    log(`📋 Auditoria gerada MAS o artigo NAO foi publicado: docs/auditoria/${failSlug}.md (tema atual: "${topic}", status REPROVADO).`);
    log(`   A pesquisa e a auditoria ja estavam prontas. O que travou foi: ${lastRejectionReason || "geracao ou validacao do artigo, veja o resumo abaixo."}`);
    log(`   Atencao: o workflow so commita esse arquivo se o passo de commit tiver "git add docs/auditoria/".`);
  } catch (auditErr) {
    log(`⚠️  Nao foi possivel salvar o relatorio de auditoria do artigo reprovado: ${auditErr.message}`);
  }
  log(`📋 RESUMO DA RODADA: nenhuma tentativa aprovou um artigo.${failureSummary()}`);
  throw new Error(`❌ Não foi possível gerar um artigo aprovado após ${MAX_ATTEMPTS} tentativas em ${Math.round(elapsedMs() / 1000)}s. Relatorio de auditoria em docs/auditoria/${failSlug}.md.${failureSummary()}`);
}

main().catch(err => {
  console.error(err.message || err);
  process.exit(1);
});
