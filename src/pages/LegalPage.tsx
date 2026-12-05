import { useEffect } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";

type LegalDocumentId = "lgpd" | "terms" | "privacy";

type LegalSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
};

type LegalDocument = {
  path: string;
  title: string;
  description: string;
  introduction: string;
  sections: LegalSection[];
};

const updatedAt = "5 de dezembro de 2026";
const privacyEmail = "lisomarbarbosa.adv@gmail.com";

const documents: Record<LegalDocumentId, LegalDocument> = {
  privacy: {
    path: "/politica-de-privacidade",
    title: "Política de Privacidade",
    description:
      "Entenda quais dados podem ser tratados durante a navegação neste site, para quais finalidades e como exercer seus direitos.",
    introduction:
      "Esta Política explica como o site Lisomar Barbosa Advocacia trata informações pessoais relacionadas à navegação e aos canais de contato. O texto descreve os recursos atualmente presentes no site e deve ser lido junto aos termos dos serviços externos que você decidir utilizar.",
    sections: [
      {
        heading: "Quem é responsável e como entrar em contato",
        paragraphs: [
          `O controlador responsável pelas decisões sobre o tratamento descrito nesta página é Lisomar Barbosa Advocacia, com atendimento em Belém, Pará, e também online. Para assuntos de privacidade e proteção de dados, escreva para ${privacyEmail} com o assunto “Privacidade e LGPD”.`,
          "O canal acima recebe solicitações relacionadas aos dados pessoais tratados no contexto deste site. Se uma solicitação envolver dados mantidos por um serviço externo, poderemos orientar você a procurar também o próprio fornecedor.",
        ],
      },
      {
        heading: "Quais informações podem ser tratadas",
        paragraphs: [
          "Os dados dependem de como você usa o site. Não há criação de conta nem formulário enviado a um banco de dados próprio do site.",
        ],
        items: [
          "Contato: nome, e-mail, telefone opcional e mensagem que você digita no formulário. Ao enviar, o site monta um link para o WhatsApp com esses dados e abre o serviço. O site não envia esse formulário a um servidor próprio; se você prosseguir no WhatsApp, a Meta/WhatsApp tratará as informações conforme seus próprios termos e políticas.",
          "Dados técnicos de navegação: o provedor de hospedagem e segurança pode processar registros técnicos necessários para entregar e proteger o site, como endereço IP, data e hora da requisição, navegador, páginas solicitadas e informações de erros. Os detalhes e prazos dependem das configurações e políticas do provedor.",
          "Preferência de tema: o site pode guardar no armazenamento local do navegador a opção de tema claro ou escuro para manter sua preferência.",
          "Serviços externos: o site carrega fontes do Google, incorpora um mapa do Google na página inicial e utiliza o script do Google AdSense em páginas da home, do blog e de artigos. Esses fornecedores podem receber dados técnicos, identificadores e informações sobre a interação, de acordo com suas próprias configurações e políticas.",
        ],
      },
      {
        heading: "Finalidades e fundamentos do tratamento",
        paragraphs: [
          "As informações são utilizadas na medida necessária para operar e proteger o site, responder a contatos iniciados por você e apresentar recursos solicitados, como mapa, fontes e publicidade. Conforme o contexto, o tratamento pode se apoiar em procedimentos preliminares a contrato solicitados pelo titular, execução de contrato, cumprimento de obrigação legal ou regulatória e legítimo interesse, respeitados os direitos e as expectativas legítimas do titular.",
          "O site não vende os dados que você digita no formulário. O conteúdo enviado ao WhatsApp passa a ser tratado pela plataforma externa quando você decide prosseguir com o envio.",
        ],
      },
      {
        heading: "Cookies, armazenamento local e publicidade",
        paragraphs: [
          "A preferência visual pode ser guardada no armazenamento local do navegador. O Google AdSense pode utilizar cookies ou tecnologias semelhantes para veicular, limitar ou medir anúncios, conforme a configuração do serviço e as escolhas disponíveis ao usuário. As tecnologias do mapa incorporado e das fontes externas também podem envolver requisições diretas aos respectivos fornecedores.",
          "Você pode limitar cookies e armazenamento local nas configurações do navegador. Também pode consultar as opções de privacidade e anúncios oferecidas pelo Google. A desativação de certos recursos pode afetar funcionalidades do site ou de serviços incorporados.",
        ],
      },
      {
        heading: "Compartilhamento e serviços de terceiros",
        paragraphs: [
          "Para viabilizar as funções acima, informações técnicas podem ser processadas por fornecedores de hospedagem e segurança; os dados do formulário podem ser encaminhados ao WhatsApp somente quando você aciona o envio; e Google Fonts, Google Maps e Google AdSense são fornecidos pelo Google. Esses terceiros têm políticas próprias, que recomendamos consultar antes de usar seus serviços.",
          "Os fornecedores podem processar informações em outros países. Quando isso ocorrer, o tratamento estará sujeito às regras aplicáveis e às salvaguardas adotadas pelo fornecedor responsável.",
        ],
      },
      {
        heading: "Retenção e segurança",
        paragraphs: [
          "O site não mantém uma base própria de respostas do formulário. Após a abertura do WhatsApp, a guarda e a eliminação da mensagem dependem das ações do usuário e das regras da plataforma. Registros técnicos e dados mantidos por fornecedores seguem as configurações e os prazos definidos por eles.",
          "São adotadas medidas razoáveis para proteger o site, mas nenhum serviço conectado à internet pode garantir segurança absoluta. Evite inserir informações sensíveis ou documentos no formulário inicial; envie apenas o necessário para que possamos retornar o contato.",
        ],
      },
      {
        heading: "Seus direitos",
        paragraphs: [
          "Nos termos da LGPD, você pode solicitar confirmação da existência de tratamento e acesso, correção de dados incompletos ou inexatos, informação sobre compartilhamentos, anonimização, bloqueio ou eliminação nas hipóteses legais, portabilidade quando aplicável, informação sobre a possibilidade de não fornecer consentimento e suas consequências, e revisão ou oposição nos casos previstos em lei.",
          "O exercício de direitos pode estar sujeito a limites legais, inclusive quando a conservação for necessária para cumprir obrigações ou exercer direitos. Para saber como fazer um pedido, consulte a página LGPD.",
        ],
      },
      {
        heading: "Atualizações desta política",
        paragraphs: [
          "Esta política pode ser atualizada para refletir mudanças no site, nos serviços utilizados ou na legislação. A data no início da página indica a revisão mais recente.",
        ],
      },
    ],
  },
  terms: {
    path: "/termos-de-uso",
    title: "Termos de Uso",
    description:
      "Leia as regras para acessar e utilizar o site e os conteúdos publicados por Lisomar Barbosa Advocacia.",
    introduction:
      "Ao acessar este site, você concorda com estes Termos de Uso. Se não concordar com alguma condição, interrompa a navegação. Estes termos se aplicam ao site e aos conteúdos disponibilizados nele.",
    sections: [
      {
        heading: "Finalidade do site e conteúdo informativo",
        paragraphs: [
          "O site apresenta informações institucionais e conteúdos editoriais sobre Direito Digital, proteção de dados e temas relacionados, além de canais para contato.",
          "Artigos, textos e materiais têm finalidade exclusivamente informativa e geral. Não constituem consulta, parecer ou aconselhamento jurídico para uma situação concreta, nem substituem a análise individual de documentos e fatos por profissional habilitado.",
        ],
      },
      {
        heading: "Contato e contratação de serviços",
        paragraphs: [
          "Enviar uma mensagem ou navegar pelo site não cria, por si só, uma relação advogado-cliente, não estabelece mandato e não garante a aceitação de um caso. A contratação de serviços depende de avaliação e formalização próprias.",
          "O formulário de contato abre o WhatsApp com os dados que você preencheu. Confira o conteúdo antes de enviá-lo e não inclua informações sigilosas ou documentos antes de receber orientação sobre o canal adequado.",
        ],
      },
      {
        heading: "Uso permitido",
        paragraphs: [
          "Você pode consultar e compartilhar links para as páginas públicas do site de forma lícita. Não é permitido utilizar o site para violar direitos de terceiros, tentar comprometer sua segurança, interferir em seu funcionamento ou reproduzir conteúdo protegido como se fosse de sua autoria.",
        ],
      },
      {
        heading: "Propriedade intelectual",
        paragraphs: [
          "Salvo indicação em contrário, textos, identidade visual, logotipos e demais materiais do site são protegidos por direitos de propriedade intelectual. A reprodução integral, adaptação ou exploração comercial depende de autorização prévia, sem prejuízo das exceções previstas em lei. Citações e referências devem preservar a autoria e a fonte.",
        ],
      },
      {
        heading: "Disponibilidade e serviços externos",
        paragraphs: [
          "O site pode ser alterado, suspenso ou ficar temporariamente indisponível por manutenção, falha técnica ou fatores externos. Embora haja esforço para manter as informações atualizadas, não se garante ausência de erros ou atualização imediata de todo conteúdo.",
          "Links, mapas, anúncios e canais de terceiros, como WhatsApp e serviços do Google, são fornecidos por seus respectivos operadores e estão sujeitos aos termos e políticas deles. A presença de um link ou anúncio não significa endosso de todo conteúdo externo.",
        ],
      },
      {
        heading: "Privacidade e dados pessoais",
        paragraphs: [
          "O tratamento de dados pessoais relacionado à navegação e aos canais de contato é descrito na Política de Privacidade. Para exercer direitos previstos na LGPD, consulte a página específica ou escreva para " +
            privacyEmail +
            ".",
        ],
      },
      {
        heading: "Alterações e legislação aplicável",
        paragraphs: [
          "Estes termos podem ser atualizados para refletir mudanças no site ou na legislação. A versão vigente será publicada nesta página. Aplicam-se as leis brasileiras, e eventuais controvérsias serão apreciadas pelo foro competente conforme as regras legais aplicáveis.",
        ],
      },
    ],
  },
  lgpd: {
    path: "/lgpd",
    title: "LGPD e seus direitos",
    description:
      "Veja como pedir acesso, correção ou outras providências sobre dados pessoais tratados no contexto deste site.",
    introduction:
      "A Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018) assegura direitos às pessoas titulares de dados. Esta página resume os canais disponíveis e como encaminhar um pedido relacionado ao site Lisomar Barbosa Advocacia.",
    sections: [
      {
        heading: "Quem procurar",
        paragraphs: [
          `Para dúvidas ou solicitações sobre dados pessoais tratados neste site, escreva para ${privacyEmail} com o assunto “Privacidade e LGPD”. Informe um meio seguro para receber a resposta.`,
          "Este canal recebe pedidos relativos ao site. Se a informação estiver sob controle de uma plataforma externa — como WhatsApp ou Google — também pode ser necessário encaminhar a solicitação diretamente a esse fornecedor.",
        ],
      },
      {
        heading: "Direitos previstos na LGPD",
        paragraphs: [
          "A depender do caso e dos requisitos legais, a pessoa titular pode solicitar:",
        ],
        items: [
          "Confirmação da existência de tratamento e acesso aos dados pessoais.",
          "Correção de dados incompletos, inexatos ou desatualizados.",
          "Anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei.",
          "Portabilidade, observadas as regras da Autoridade Nacional de Proteção de Dados e os segredos comercial e industrial.",
          "Eliminação de dados tratados com consentimento, ressalvadas as hipóteses legais de conservação.",
          "Informação sobre entidades públicas e privadas com as quais os dados foram compartilhados.",
          "Informação sobre a possibilidade de não fornecer consentimento e sobre as consequências da negativa, quando o tratamento depender dessa base.",
          "Revogação do consentimento e oposição a tratamento, nas hipóteses e condições previstas em lei.",
        ],
      },
      {
        heading: "Como fazer uma solicitação",
        paragraphs: [
          "Envie um e-mail para o canal indicado e descreva, de forma clara, o direito que deseja exercer e o contexto do contato. Se souber, inclua a data aproximada e o canal utilizado. Não encaminhe documentos sensíveis ou cópias de identificação sem necessidade; se precisarmos confirmar sua identidade para proteger os dados, explicaremos como fazê-lo por meio apropriado.",
          "O pedido será analisado e respondido conforme a legislação e as informações disponíveis. Alguns dados podem ser mantidos quando houver obrigação legal, exercício regular de direitos ou outra hipótese legal aplicável. Também poderemos explicar quando não controlamos diretamente as informações solicitadas.",
        ],
      },
      {
        heading: "Dados tratados neste site",
        paragraphs: [
          "O formulário de contato não envia dados a um banco de dados próprio: ao acioná-lo, o navegador abre o WhatsApp com o nome, e-mail, telefone opcional e mensagem informados. O envio efetivo depende da ação do usuário na plataforma. A navegação também pode gerar registros técnicos pelo provedor de hospedagem, e o site utiliza preferência local de tema, Google Fonts, Google Maps e Google AdSense em páginas específicas.",
          "As finalidades, os serviços externos e as informações sobre retenção e segurança estão detalhados na Política de Privacidade.",
        ],
      },
      {
        heading: "Reclamações e autoridade competente",
        paragraphs: [
          "Se entender que seus direitos não foram atendidos, você pode buscar orientação junto à Autoridade Nacional de Proteção de Dados (ANPD), sem prejuízo dos demais meios previstos em lei. Consulte os canais oficiais da ANPD para informações atualizadas sobre apresentação de petições e reclamações.",
        ],
      },
      {
        heading: "Atenção sobre o alcance desta página",
        paragraphs: [
          "Esta página descreve os recursos atualmente identificados no site e não substitui a análise de um caso concreto. O tratamento realizado por serviços de terceiros é regido também pelas políticas próprias desses fornecedores.",
        ],
      },
    ],
  },
};

const LegalPage = ({ documentId }: { documentId: LegalDocumentId }) => {
  const document = documents[documentId];
  const canonicalUrl = `https://www.lisomarbarbosa.adv.br${document.path}`;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [documentId]);

  return (
    <>
      <Helmet>
        <title>{document.title} | Lisomar Barbosa Advocacia</title>
        <meta name="description" content={document.description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta name="robots" content="index, follow" />
      </Helmet>

      <div className="min-h-screen bg-background text-foreground">
        <Header />

        <main className="pt-32 pb-20">
          <div className="container mx-auto px-4 lg:px-8">
            <article className="mx-auto max-w-4xl">
              <Link to="/">
                <Button
                  type="button"
                  variant="ghost"
                  className="mb-8 text-foreground/70 hover:text-foreground"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
                  Voltar ao início
                </Button>
              </Link>

              <header className="mb-12">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                  <FileText size={16} aria-hidden="true" />
                  Informações legais
                </div>
                <h1 className="mb-5 text-4xl font-bold tracking-tight md:text-5xl">
                  {document.title}
                </h1>
                <p className="mb-4 text-lg leading-relaxed text-foreground/75">
                  {document.description}
                </p>
                <p className="text-sm text-foreground/55">
                  Última atualização: {updatedAt}
                </p>
              </header>

              <div className="mb-10 rounded-2xl border border-primary/20 bg-primary/5 p-6 text-base leading-relaxed text-foreground/80">
                {document.introduction}
              </div>

              <div className="space-y-10">
                {document.sections.map((section) => (
                  <section key={section.heading}>
                    <h2 className="mb-4 text-2xl font-bold tracking-tight">
                      {section.heading}
                    </h2>
                    {section.paragraphs?.map((paragraph) => (
                      <p
                        key={paragraph}
                        className="mb-4 text-base leading-relaxed text-foreground/80"
                      >
                        {paragraph}
                      </p>
                    ))}
                    {section.items && (
                      <ul className="mb-4 list-disc space-y-3 pl-6 text-base leading-relaxed text-foreground/80 marker:text-primary">
                        {section.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              <aside className="mt-12 rounded-2xl border border-border/50 bg-card/50 p-6">
                <h2 className="mb-2 text-lg font-semibold">
                  Canal de contato
                </h2>
                <p className="text-sm leading-relaxed text-foreground/75">
                  Para dúvidas ou solicitações relacionadas a estes documentos,
                  escreva para{" "}
                  <a
                    href={`mailto:${privacyEmail}?subject=Privacidade%20e%20LGPD`}
                    className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                  >
                    {privacyEmail}
                  </a>
                  .
                </p>
              </aside>

              <nav
                aria-label="Outros documentos legais"
                className="mt-16 border-t border-border/50 pt-8"
              >
                <h2 className="mb-4 text-lg font-semibold">
                  Outros documentos
                </h2>
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                  {Object.entries(documents)
                    .filter(([id]) => id !== documentId)
                    .map(([id, relatedDocument]) => (
                      <Link
                        key={id}
                        to={relatedDocument.path}
                        className="text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                      >
                        {relatedDocument.title}
                      </Link>
                    ))}
                </div>
              </nav>
            </article>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default LegalPage;
