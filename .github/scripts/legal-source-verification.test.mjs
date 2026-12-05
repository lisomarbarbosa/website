import test from "node:test";
import assert from "node:assert/strict";
import {
  isOfficialLegalSourceUrl,
  normalizeLegalEvidence,
  validateNoPublishedSourceLinks,
  validateArticleSourceIds,
  validateKnownLegalIssues,
  verifyLegalSources,
} from "./legal-source-verification.mjs";

test("official-source URL validation rejects lookalike domains and unsafe schemes", () => {
  assert.equal(isOfficialLegalSourceUrl("https://www.planalto.gov.br/ccivil_03/"), true);
  assert.equal(isOfficialLegalSourceUrl("https://stj.jus.br/SCON/"), true);
  assert.equal(isOfficialLegalSourceUrl("https://planalto.gov.br.attacker.test/"), false);
  assert.equal(isOfficialLegalSourceUrl("http://planalto.gov.br/"), false);
  assert.equal(isOfficialLegalSourceUrl("https://user@stj.jus.br/"), false);
});

test("evidence normalization matches text extracted from official HTML", () => {
  const quote = "A autoridade nacional poderá dispor sobre padrões de interoperabilidade.";
  const html = "<p>A autoridade&nbsp;nacional poderá dispor sobre padrões de interoperabilidade.</p>";
  assert.equal(normalizeLegalEvidence(html).includes(normalizeLegalEvidence(quote)), true);
});

test("article source validation requires a citation on every substantive block", () => {
  const sources = [{ id: "S1" }];
  const article = {
    introSourceIds: ["S1"],
    alertSourceIds: ["S1"],
    sections: [
      {
        paragraphs: ["Paragraph 1", "Paragraph 2"],
        paragraphSourceIds: [["S1"]],
      },
      {
        paragraphs: ["Paragraph 3"],
        paragraphSourceIds: [["S1"]],
      },
    ],
    actionSteps: [{ sourceIds: ["S1"] }],
    preventionItems: [{ sourceIds: ["S1"] }],
    closingSourceIds: ["S1"],
  };
  assert.ok(
    validateArticleSourceIds(article, sources).some((error) =>
      error.includes("does not provide source IDs for every paragraph")
    )
  );
});

test("known outdated platform-liability claims and the ADI misattribution are rejected", () => {
  const staleArticle = {
    intro: "O art. 19 estabelece que a plataforma só responde após ordem judicial.",
    sections: [
      {
        paragraphs: ["O STF ainda analisa o Tema 987."],
        paragraphSourceIds: [["S1"]],
      },
    ],
  };
  const errors = validateKnownLegalIssues(staleArticle, [{ id: "S1" }]);
  assert.ok(errors.some((error) => error.includes("former Article 19")));
  assert.ok(errors.some((error) => error.includes("pending")));

  const misattributedArticle = {
    intro: "A ADI 5.527 reconheceu a constitucionalidade do art. 19.",
  };
  assert.ok(
    validateKnownLegalIssues(misattributedArticle).some((error) =>
      error.includes("ADI 5.527")
    )
  );

  const honorArticle = {
    intro:
      "Para crimes contra a honra, permanece o art. 19 e pode haver pedido de remoção por notificação extrajudicial.",
  };
  assert.deepEqual(validateKnownLegalIssues(honorArticle), []);
});

test("24/48-hour removal claims require an expressly supporting verified excerpt", () => {
  const article = {
    sections: [
      {
        paragraphs: ["Solicite a remoção no prazo de 24 horas após a notificação."],
        paragraphSourceIds: [["S1"]],
      },
    ],
  };
  const source = { id: "S1", title: "Official source", quote: "A provider must act diligently." };
  assert.ok(
    validateKnownLegalIssues(article, [source]).some((error) =>
      error.includes("24/48-hour deadline")
    )
  );

  const supportedSource = {
    ...source,
    quote: "A provider must remove the content within 24 hours after notice.",
  };
  assert.deepEqual(validateKnownLegalIssues(article, [supportedSource]), []);
});

test("case citations require the exact case reference in a cited verified excerpt", () => {
  const article = {
    sections: [
      {
        paragraphs: ["O STJ decidiu no REsp 1.845.321/SP que a plataforma deve indenizar."],
        paragraphSourceIds: [["S1"]],
      },
    ],
  };
  const source = {
    id: "S1",
    title: "Decisão do Superior Tribunal de Justiça",
    quote: "A responsabilidade deve ser analisada conforme as circunstâncias do caso.",
  };
  assert.ok(
    validateKnownLegalIssues(article, [source]).some((error) =>
      error.includes("REsp 1.845.321")
    )
  );

  const verifiedSource = {
    ...source,
    title: "REsp 1.845.321/SP - Superior Tribunal de Justiça",
  };
  assert.deepEqual(validateKnownLegalIssues(article, [verifiedSource]), []);
});

test("public article text does not expose source links", () => {
  const article = {
    intro: "Informação jurídica em linguagem simples.",
    sections: [{ heading: "Contexto", paragraphs: ["A regra aplicável depende do caso concreto."] }],
    actionSteps: [],
    preventionItems: [],
    closing: "Procure orientação adequada.",
  };
  assert.deepEqual(validateNoPublishedSourceLinks(article), []);

  article.sections[0].paragraphs[0] = "Consulte https://www.planalto.gov.br para mais informações.";
  assert.ok(validateNoPublishedSourceLinks(article).length > 0);

  article.sections[0].paragraphs[0] = "Acesse planalto.gov.br para consultar a legislação.";
  assert.ok(validateNoPublishedSourceLinks(article).length > 0);
});

test("source verification requires grounded URLs, official pages, and exact excerpts", async () => {
  const body = "<html><body><p>O tratamento de dados pessoais deverá observar a boa-fé e os princípios previstos nesta Lei.</p></body></html>";
  const source = {
    id: "S1",
    title: "Lei de proteção de dados",
    url: "https://www.planalto.gov.br/ccivil_03/lei.htm",
    quote: "O tratamento de dados pessoais deverá observar a boa-fé e os princípios previstos nesta Lei.",
  };
  const fetchImpl = async () => new Response(body, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });

  const result = await verifyLegalSources(
    [source, { ...source, id: "S2", url: "https://www.stj.jus.br/noticia.html" }],
    [source.url, "https://www.stj.jus.br/noticia.html"],
    { fetchImpl }
  );
  assert.equal(result.ok, true);
  assert.equal(result.sources.length, 2);

  const missingGrounding = await verifyLegalSources(
    [source, { ...source, id: "S2", url: "https://www.stj.jus.br/noticia.html" }],
    [source.url],
    { fetchImpl }
  );
  assert.equal(missingGrounding.ok, false);
  assert.ok(missingGrounding.errors.some((error) => error.includes("not present")));
});

test("source verification rejects redirects to non-official domains", async () => {
  const source = {
    id: "S1",
    title: "Legal source",
    url: "https://www.planalto.gov.br/redirect",
    quote: "This source excerpt is long enough to pass the preliminary minimum length check.",
  };
  const fetchImpl = async () =>
    new Response(null, {
      status: 302,
      headers: { location: "https://example.com/final" },
    });
  const result = await verifyLegalSources(
    [source, { ...source, id: "S2", url: "https://www.stj.jus.br/redirect" }],
    [source.url, "https://www.stj.jus.br/redirect"],
    { fetchImpl }
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.includes("outside the official-source allowlist")));
});
