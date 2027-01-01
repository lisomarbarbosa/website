export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  image: string;
  description?: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'brb-sem-envio-pix-ocorrencia-seguranca-o-que-fazer',
    title: 'BRB segue sem envio de Pix após ocorrência de segurança: o que funciona, o que guardar e como reclamar',
    excerpt: 'O BRB suspendeu o Pix em 30 de dezembro de 2026 após identificar uma ocorrência de segurança restrita ao ambiente interno. Em 31 de dezembro, o recebimento foi normalizado, mas o envio continuava indisponível, sem prazo divulgado. O banco afirmou que nenhum cliente sofreu prejuízo e que os dados estão preservados. Entenda o que funciona no feriado, como guardar prova do prejuízo e o que o Código de Defesa do Consumidor garante.',
    date: '2027-01-01',
    readTime: '16 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/brb-sem-envio-pix-ocorrencia-seguranca-o-que-fazer.svg',
  },
  {
    slug: 'banestes-pix-sem-autorizacao-falhas-o-que-fazer',
    title: 'Banestes: Pix sem autorização e falhas desde 20 de dezembro, o que fazer se saiu dinheiro da sua conta',
    excerpt: 'Clientes do Banestes relataram falhas desde 20 de dezembro de 2026, Pix indisponível a partir de 24 de dezembro e transferências sem autorização, como mais de R$ 150 mil em menos de 30 minutos. O banco respondeu ao Ministério Público em 30 de dezembro falando em falhas técnicas, manutenção e atividades atípicas, sem explicar a causa. Entenda como contestar pelo MED e o que o Código de Defesa do Consumidor garante.',
    date: '2026-12-31',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/banestes-pix-sem-autorizacao-falhas-o-que-fazer.svg',
  },
  {
    slug: 'brasil-bitcoin-suspende-acesso-incidente-carteiras-o-que-fazer',
    title: 'Brasil Bitcoin suspende acesso após incidente nas carteiras: o que fazer se você tem saldo',
    excerpt: 'A Brasil Bitcoin suspendeu o acesso à plataforma em 29 de dezembro de 2026 após identificar um incidente de segurança em carteiras de criptoativos. A Scam Sniffer estimou saídas de cerca de US$ 6,7 milhões em 15 blockchains, mas a empresa não confirmou perda, não disse se fundos de clientes foram afetados e não deu prazo para reabrir. Entenda o que guardar, o que não fazer e o que a Lei 14.478/2022 garante.',
    date: '2026-12-30',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/brasil-bitcoin-suspende-acesso-incidente-carteiras-o-que-fazer.svg',
  },
  {
    slug: 'anpd-radar-ransomware-1236-incidentes-2026-lgpd',
    title: 'ANPD publica Radar sobre ransomware após 1.236 incidentes em 2026: o que muda para empresas e para você',
    excerpt: 'A ANPD publicou em 28 de dezembro de 2026 o Radar Tecnológico número 7, sobre ransomware, após os comunicados de incidentes saltarem de 395 em 2025 para 1.236 em 2026, alta de 235 por cento. Entre janeiro de 2021 e setembro de 2026, o sequestro de dados respondeu por cerca de 26 por cento dos 2.028 incidentes comunicados. Entenda a dupla extorsão, o prazo de três dias úteis da LGPD e as sanções.',
    date: '2026-12-29',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/anpd-radar-ransomware-1236-incidentes-2026-lgpd.svg',
  },
  {
    slug: 'mega-da-virada-2026-golpes-sites-falsos-boloes-caixa-alerta',
    title: 'Mega da Virada 2026: Caixa alerta para sites falsos, bolões que não existem e falso prêmio antes do sorteio de R$ 1 bilhão',
    excerpt: 'A Caixa alertou para quatro golpes ligados à Mega da Virada 2026: site clonado, bolão falso em rede social e grupo de mensagens, mensagem de falso prêmio pedindo taxa e falso atendimento pedindo senha e código. Apostas individuais até as 22h de 31 de dezembro, bolões digitais até as 9h de 1º de janeiro de 2027, sorteio às 11h do dia 1º e prêmio estimado em mais de R$ 1 bilhão. Entenda como se proteger e o que fazer se já pagou.',
    date: '2026-12-28',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/mega-da-virada-2026-golpes-sites-falsos-boloes-caixa-alerta.svg',
  },
  {
    slug: 'anpd-mil-comunicados-incidentes-seguranca-2026-o-que-fazer',
    title: 'ANPD passa de mil comunicados de incidentes em 2026: o que esse número diz sobre os seus dados',
    excerpt: 'A ANPD recebeu mais de mil comunicados de incidentes de segurança entre 1º de janeiro e 15 de dezembro de 2026, contra 395 em todo o ano de 2025, alta de cerca de 150 por cento. Até setembro eram 423. Entenda o que comunicado significa, por que o volume disparou e o que fazer se uma empresa avisar que seus dados foram afetados.',
    date: '2026-12-27',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/anpd-mil-comunicados-incidentes-seguranca-2026-o-que-fazer.svg',
  },
  {
    slug: 'banco-paulista-bc-alerta-evento-cibernetico-fraude-str',
    title: 'Banco Paulista: Banco Central alerta bancos sobre possível evento cibernético ou fraude e pede bloqueio de valores suspeitos',
    excerpt: 'Em 24 de dezembro de 2026, o Banco Central alertou participantes do STR sobre um possível evento cibernético ou fraude envolvendo o Banco Paulista e recomendou bloquear recursos recebidos em operações suspeitas. O banco confirmou o incidente de segurança e afirmou que sistemas, dados e valores de clientes estão preservados. Entenda o que foi confirmado, o que não foi e como não cair no golpe seguinte.',
    date: '2026-12-26',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/banco-paulista-bc-alerta-evento-cibernetico-fraude-str.svg',
  },
  {
    slug: 'golpe-kit-natal-sadia-cacau-show-bauducco-quiz-falso',
    title: 'Golpe do kit de Natal usa Sadia, Cacau Show e Bauducco: quiz falso pede seus dados e cobra frete',
    excerpt: 'Campanhas falsas usaram Sadia, Cacau Show e Bauducco prometendo kits de Natal, chocolates, panetones e cestas, com quiz, roleta, pedido de dados pessoais e cobrança de frete. As três empresas negaram vínculo. Entenda como o phishing funciona, os sinais de alerta e o que fazer se você preencheu dados ou pagou por Pix.',
    date: '2026-12-25',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/golpe-kit-natal-sadia-cacau-show-bauducco-quiz-falso.svg',
  },
  {
    slug: 'ransomware-radioterapia-unicamp-sessoes-remarcadas-lgpd',
    title: 'Ransomware trava radioterapia da Unicamp e remarca sessões: sem vazamento, o dano já aconteceu',
    excerpt: 'Um ransomware atingiu em 20 de dezembro de 2026 um computador ligado ao sistema de radioterapia do Hospital da Mulher da Unicamp, em Campinas, e sessões marcadas de 21 a 23 de dezembro foram remarcadas. Segundo a Unicamp, o sistema foi restaurado com cópias de segurança, sem perda definitiva nem vazamento de dados e sem prejuízo ao planejamento clínico. Entenda o que a LGPD exige quando o dado de saúde trava.',
    date: '2026-12-24',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/ransomware-radioterapia-unicamp-sessoes-remarcadas-lgpd.svg',
  },

  {
    slug: 'clickbus-neon-vazamento-dados-cpf-pix-o-que-fazer',
    title: 'ClickBus e Neon no mesmo dia: o que vazou, o que não vazou e como não cair no golpe seguinte',
    excerpt: 'Em 22 de dezembro de 2026, a ClickBus confirmou ataque com nome, e-mail, CPF e, para uma parcela menor, dados de reembolso e parte do cartão, sem número completo nem CVV, e a passagem continua válida. No mesmo dia, o Banco Central avisou que dados de 471.843 chaves Pix da Neon ficaram expostos, sem senhas nem saldos. Entenda o risco e o que fazer.',
    date: '2026-12-23',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/clickbus-neon-vazamento-dados-cpf-pix-o-que-fazer.svg',
  },

  {
    slug: 'concurso-anpd-primeiro-edital-50-vagas-o-que-muda',
    title: 'Primeiro concurso da ANPD: edital com 50 vagas e salário de R$ 17.726,42 muda o jogo da LGPD',
    excerpt: 'A ANPD publicou em 21 de dezembro de 2026 o edital do primeiro concurso da sua história: 50 vagas imediatas de Especialista em Regulação de Proteção de Dados, remuneração inicial de R$ 17.726,42, inscrições de 28 de dezembro a 25 de janeiro no Cebraspe e provas em 18 de abril de 2027. Entenda o que muda para empresas e titulares.',
    date: '2026-12-22',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/concurso-anpd-primeiro-edital-50-vagas-o-que-muda.svg',
  },

  {
    slug: 'marco-legal-ia-votacao-hoje-texto-mudou-81-por-cento',
    title: 'Marco Legal da IA: votação adiada para fevereiro com texto 81% diferente do Senado',
    excerpt: 'A Câmara adiou para o início de fevereiro de 2027 a votação do PL 2.338/2023, Marco Legal da IA. Análise do ITS-Rio aponta que 81% do texto aprovado pelo Senado foi alterado ou suprimido no substitutivo da Câmara, com multa de até 2% do faturamento global sem teto e prazo de adaptação de 12 meses. Ainda não é lei.',
    date: '2026-12-21',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1548092372-0d1bd40894a3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzk1OTAxOTkzfA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'pl-4932-segregacao-patrimonial-criptoativos-sancao',
    title: 'Senado aprova separar o dinheiro do cliente nas corretoras de cripto: PL 4.932/2023 vai à sanção',
    excerpt: 'O Senado aprovou o PL 4.932/2023, que separa o dinheiro e os criptoativos dos clientes do patrimônio das corretoras, e enviou o texto à sanção presidencial. Ainda não é lei. Entenda o que muda na falência, a conta individualizada, os derivativos e por que segregação não é garantia tipo FGC.',
    date: '2026-12-20',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1642060590674-0298cdeeea2a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzk2MzE1MDYyfA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'golpe-falsa-taxa-embarque-gol-whatsapp-dados-vazados',
    title: 'Golpe da falsa taxa de embarque usa dados reais de passageiros no WhatsApp: como se proteger',
    excerpt: 'Criminosos usam dados reais de reservas para cobrar uma falsa taxa de embarque de cerca de R$ 50 pelo WhatsApp, com prazo de duas horas e ameaça de bloqueio do voo. A Gol esclareceu que não cobra taxa por aplicativo de conversa. Entenda como o golpe funciona, o que diz a LGPD e o que fazer se você já pagou o Pix.',
    date: '2026-12-19',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'operacao-kryptonita-pf-criptoativos-54-milhoes-rendimento',
    title: 'Operação Kryptonita: PF investiga esquema com criptoativos que movimentou cerca de R$ 54 milhões',
    excerpt: 'A Polícia Federal deflagrou a Operação Kryptonita contra suspeitas de fraudes financeiras, lavagem de dinheiro e evasão de divisas com criptoativos. A estrutura investigada movimentou cerca de R$ 54 milhões, com promessa de administração profissional e rendimentos elevados. Entenda o sinal da carteira que só recebia e o que diz a lei.',
    date: '2026-12-18',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/operacao-kryptonita-pf-criptoativos-54-milhoes-rendimento.svg',
  },

  {
    slug: 'marco-legal-ia-urgencia-camara-pl-2338-o-que-muda',
    title: 'Câmara aprova urgência do Marco Legal da IA por 298 a 154: o que muda para quem usa inteligência artificial',
    excerpt: 'A Câmara aprovou a urgência do PL 2.338/2023, o Marco Legal da IA, por 298 votos a 154, sem aprovar ainda o conteúdo da lei. Entenda o que prevê o texto do Senado, o que já vale pela LGPD e o que acompanhar no parecer do relator.',
    date: '2026-12-17',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/marco-legal-ia-urgencia-camara-pl-2338-o-que-muda.svg',
  },

  {
    slug: 'extensoes-maliciosas-firefox-banco-brasil-suporte-falso',
    title: '19 extensões maliciosas do Firefox roubavam senha de clientes do Banco do Brasil: suporte que manda instalar é golpe',
    excerpt: 'Relatório da Socket encontrou 19 extensões maliciosas na loja oficial do Firefox roubando senha, cookies de sessão e códigos de clientes empresariais do Banco do Brasil, com tela falsa dentro do site verdadeiro. O banco afirma que nunca manda instalar extensão. Entenda o golpe e o que fazer se a empresa instalou.',
    date: '2026-12-16',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1614064548237-096f735f344f?w=1200&auto=format&fit=crop&q=80',
  },

  {
    slug: 'comandos-ocultos-ia-peticoes-tribunais-punem',
    title: 'Comandos ocultos para IA em petições já rendem multa: tribunais punem a frase que o juiz não vê',
    excerpt: 'Levantamento encontrou 31 decisões sobre comandos ocultos para IA em petições, com 21 condenações, multas e ofícios para OAB e Ministério Público. Entenda como funciona a frase invisível, quando ela é fraude e quando é só erro técnico.',
    date: '2026-12-15',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/comandos-ocultos-ia-peticoes-tribunais-punem.svg',
  },

  {
    slug: 'nubank-condenado-ressarcir-vitima-golpe-falso-advogado',
    title: 'Nubank é condenado a ressarcir vítima do golpe do falso advogado: alerta genérico não basta',
    excerpt: 'A Justiça de Goiás condenou o Nubank a restituir R$ 4.744,84 a consumidora de 64 anos vítima do golpe do falso advogado, porque o banco detectou operações fora do perfil e não impediu. Entenda por que alerta genérico e reconhecimento facial não bastaram.',
    date: '2026-12-14',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&auto=format&fit=crop&q=80',
  },

  {
    slug: 'ataque-hacker-caixa-desvio-140-milhoes-pix-o-que-fazer',
    title: 'Ataque hacker à Caixa desvia cerca de R$ 140 milhões via Pix: o que fazer agora',
    excerpt: 'Reportagem do UOL aponta desvio de cerca de R$ 140 milhões de uma conta interna da Caixa via Pix, com recuperação de cerca de 90% do valor. A Caixa afirma não haver registro de perda ou vazamento de dados de clientes. Entenda seus direitos e como se proteger.',
    date: '2026-12-13',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1607292803026-3b9d9b3d0fe7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzk1NDgzNzQxfA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'detran-rj-acesso-nao-autorizado-identificacao-civil-o-que-fazer',
    title: 'Detran RJ confirma acesso não autorizado a dados de Identificação Civil: o que fazer agora',
    excerpt: 'O Detran RJ confirmou acesso não autorizado a registros de Identificação Civil, comunicou a ANPD e acionou a Polícia Civil. Entenda o prazo de três dias úteis da LGPD, o que ainda falta saber e como se proteger de golpes.',
    date: '2026-12-12',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/detran-rj-acesso-nao-autorizado-identificacao-civil-o-que-fazer.svg',
  },

  {
    slug: 'mercado-bitcoin-admite-dados-clientes-atingidos-hack',
    title: 'Mercado Bitcoin admite que hack atingiu dados de clientes: o que fazer agora',
    excerpt: 'Depois de 38 dias dizendo que nenhum dado pessoal tinha vazado, o Mercado Bitcoin admitiu que o ataque de novembro atingiu dados de identificação e dados financeiros de clientes. Entenda o prazo da LGPD e como se proteger.',
    date: '2026-12-11',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1762340277075-a669833a035d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzk1MTI1NTYyfA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'anpd-multa-tiktok-153-milhoes-dados-criancas-adolescentes',
    title: 'ANPD multa o TikTok em R$ 153,7 milhões: o que muda para você e para os seus filhos',
    excerpt: 'A maior multa da história da LGPD foi para o TikTok: R$ 153,7 milhões por usar dados de crianças e adolescentes sem base legal. Entenda o que a ANPD decidiu e o que você pode fazer.',
    date: '2026-12-10',
    readTime: '13 min',
    category: 'Direito Digital',
    image:
'https://images.pexels.com/photos/6255944/pexels-photo-6255944.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
  },

  {
    slug: 'alerta-de-golpe-do-whatsapp-o-que-muda-e-quando-chega-ao-brasil',
    title: 'Alerta de Golpe do WhatsApp: O Que Muda, Quando Chega ao Brasil e Como se Proteger',
    excerpt: 'O WhatsApp lançou um alerta que pausa conversas suspeitas de desconhecidos. O Brasil ainda não está na lista. Entenda o que o recurso faz, quando ele chega e o que você já pode ativar hoje.',
    date: '2026-12-09',
    readTime: '13 min',
    category: 'Direito Digital',
    image:
'https://www.lisomarbarbosa.adv.br/og/alerta-de-golpe-do-whatsapp-o-que-muda-e-quando-chega-ao-brasil.svg',
  },

  {
    slug: 'golpe-do-falso-promotor-no-whatsapp-operacao-persona',
    title: 'Golpe do Falso Promotor no WhatsApp: Como Funciona e Como se Proteger',
    excerpt: 'Uma mensagem no WhatsApp com a foto de um promotor de verdade ameaça prisão e cobra Pix para resolver. Entenda o golpe desmontado pela Operação Persona e como se proteger.',
    date: '2026-12-08',
    readTime: '13 min',
    category: 'Direito Digital',
    image:
'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'golpe-da-falsa-central-de-atendimento-do-banco-por-telefone-e-whatsapp',
    title: 'Golpe da Falsa Central de Atendimento do Banco por Telefone e WhatsApp',
    excerpt: 'O telefone toca, a voz diz que é do banco e a conta está em risco. Entenda como funciona o golpe da falsa central de atendimento, o que o banco nunca pede, como pedir a devolução pelo MED e quais são os seus direitos.',
    date: '2026-12-08',
    readTime: '13 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/golpe-da-falsa-central-de-atendimento-do-banco-por-telefone-e-whatsapp.svg',
  },

















  {
    slug: 'inteligencia-artificial-e-responsabilidade-civil-quem-responde-pelos-danos',
    title: 'Inteligência Artificial e Responsabilidade Civil: Quem Responde pelos Danos?',
    excerpt: 'Entenda como a legislação brasileira trata a responsabilidade civil por danos de inteligência artificial, do CDC à LGPD e o novo marco regulatório.',
    date: '2026-11-28',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/inteligencia-artificial-e-responsabilidade-civil-quem-responde-pelos-danos.svg',
  },







  {
    slug: 'direito-do-consumidor-nas-compras-pela-internet-guia-completo-e-pratico',
    title: 'Direito do Consumidor nas Compras pela Internet: Guia Completo e Prático',
    excerpt: 'Entenda os seus direitos essenciais no e-commerce: prazo de arrependimento de 7 dias, entrega, garantia, proteção de dados e como agir em casos de fraudes.',
    date: '2026-11-24',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1677442135131-4d7c123aef1c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzk1NTYyNTkzfA&ixlib=rb-4.1.0&q=80&w=1080',
  },



  {
    slug: 'fraudes-bancarias-digitais-e-responsabilidade-civil-seus-direitos-e-como-agir',
    title: 'Fraudes Bancárias Digitais e Responsabilidade Civil: Seus Direitos e Como Agir',
    excerpt: 'Entenda a responsabilidade civil dos bancos em fraudes bancárias digitais, o entendimento do STJ, CDC e LGPD, e saiba como reaver valores subtraídos em golpes.',
    date: '2026-11-24',
    readTime: '9 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/fraudes-bancarias-digitais-e-responsabilidade-civil-seus-direitos-e-como-agir.svg',
  },























  {
    slug: 'marco-civil-da-internet-entenda-os-reflexos-praticos-e-seus-direitos-digitais',
    title: 'Marco Civil da Internet: Entenda os Reflexos Práticos e Seus Direitos Digitais',
    excerpt: 'Descubra como o Marco Civil da Internet afeta sua rotina online, a responsabilidade das redes sociais, privacidade e remoção de conteúdo de forma clara.',
    date: '2026-11-17',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1593407088324-762bb4a610e8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzk0OTM2NTUwfA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'invasao-de-dispositivo-informatico-crimes-direitos-das-vitimas-e-consequencias-juridicas',
    title: 'Invasão de Dispositivo Informático: Crimes, Direitos das Vítimas e Consequências Jurídicas',
    excerpt: 'Descubra o que caracteriza o crime de invasão de dispositivo informático no Brasil, as penalidades legais, a responsabilidade de empresas e como agir caso seja vítima.',
    date: '2026-11-16',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/invasao-de-dispositivo-informatico-crimes-direitos-das-vitimas-e-consequencias-juridicas.svg',
  },



  {
    slug: 'ofensas-nas-redes-sociais-e-suas-consequencias-juridicas',
    title: 'Ofensas nas Redes Sociais e Suas Consequências Jurídicas',
    excerpt: 'Entenda os crimes contra a honra na internet, a reparação por danos morais e os passos jurídicos para responsabilizar infratores no ambiente digital.',
    date: '2026-11-15',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1790746442364-1bb1046166a1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzk0NzcxMzE4fA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'crimes-contra-a-honra-na-internet-calunia-difamacao-e-injuria-no-ambiente-digital',
    title: 'Crimes contra a Honra na Internet: Calúnia, Difamação e Injúria no Ambiente Digital',
    excerpt: 'Entenda como o Direito Digital pune a calúnia, difamação e injúria na internet, as causas de aumento de pena e como produzir provas digitais válidas para defender sua honra.',
    date: '2026-11-15',
    readTime: '9 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1516618317270-b99d1715c58d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzk0NzU2NTQxfA&ixlib=rb-4.1.0&q=80&w=1080',
  },















  {
    slug: 'golpes-digitais-e-responsabilidade-juridica-das-plataformas-direitos-e-dever-de-seguranca',
    title: 'Golpes Digitais e Responsabilidade Jurídica das Plataformas: Direitos e Dever de Segurança',
    excerpt: 'Entenda a responsabilidade jurídica de bancos, redes sociais e marketplaces em golpes digitais. Saiba o que diz a lei e como buscar a devida reparação judicial.',
    date: '2026-11-09',
    readTime: '9 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1780723877280-753ce010ca3a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzk0MjY2MjMyfA&ixlib=rb-4.1.0&q=80&w=1080',
  },



































  {
    slug: 'responsabilidade-civil-por-danos-na-internet-direitos-e-indenizacoes',
    title: 'Responsabilidade Civil por Danos na Internet: Direitos e Indenizações',
    excerpt: 'Entenda a responsabilidade civil por danos na internet, saiba como obter indenizações por calúnia, golpes e vazamento de dados, e aprenda a produzir provas válidas.',
    date: '2026-10-30',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/responsabilidade-civil-por-danos-na-internet-direitos-e-indenizacoes.svg',
  },

  {
    slug: 'ecommerce-e-direito-de-arrependimento-guia-completo-para-consumidores-e-lojistas',
    title: 'E‑commerce e Direito de Arrependimento: Guia Completo para Consumidores e Lojistas',
    excerpt: 'Entenda como funciona o direito de arrependimento nas compras online, prazos, devoluções, reembolsos e obrigações das plataformas segundo CDC, LGPD e jurisprudência.',
    date: '2026-10-30',
    readTime: '8 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1601571047421-64e17b56cbbd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkzMzcyMjI3fA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'remocao-de-conteudo-online-e-responsabilidade-das-plataformas-no-brasil',
    title: 'Remoção de Conteúdo Online e Responsabilidade das Plataformas no Brasil',
    excerpt: 'Guia completo sobre como remover publicações ofensivas e a responsabilidade civil das redes sociais segundo o Marco Civil da Internet e LGPD.',
    date: '2026-10-29',
    readTime: '8 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1678811326980-ea1b88cd9e8c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkzMzAyMDI4fA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'responsabilidade-por-conteudo-ilicito-na-internet-direitos-e-deveres',
    title: 'Responsabilidade por Conteúdo Ilícito na Internet: Direitos e Deveres',
    excerpt: 'Entenda quem responde pela publicação de conteúdo ilícito na internet, o papel das plataformas e como agir diante de ofensas, vazamentos e fake news.',
    date: '2026-10-29',
    readTime: '9 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1571818684035-c1afe7eab7f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkzMjg2MjA1fA&ixlib=rb-4.1.0&q=80&w=1080',
  },









  {
    slug: 'contratos-digitais-e-sua-validade-juridica-guia-pratico-e-legal',
    title: 'Contratos Digitais e sua Validade Jurídica: Guia Prático e Legal',
    excerpt: 'Entenda os requisitos legais para a validade dos contratos digitais, os tipos de assinatura eletrônica segundo a legislação e como proteger seus acordos virtuais.',
    date: '2026-10-26',
    readTime: '11 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1643302528919-2fa617888ab1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkzMDQzNzM2fA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'validade-juridica-das-assinaturas-eletronicas-em-contratos-e-negocios',
    title: 'Validade Jurídica das Assinaturas Eletrônicas em Contratos e Negócios',
    excerpt: 'Entenda como funcionam as assinaturas eletrônicas no Brasil, os tipos previstos na Lei 14.063/2020 e como garantir a validade dos seus contratos digitais.',
    date: '2026-10-26',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1694283798186-90d1459eef3f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkzMDI2Njc5fA&ixlib=rb-4.1.0&q=80&w=1080',
  },













  {
    slug: 'provas-digitais-importancia-e-admissibilidade-nos-processos-judiciais',
    title: 'Provas digitais: importância e admissibilidade nos processos judiciais',
    excerpt: 'Entenda como as provas digitais são tratadas pela legislação brasileira, quais critérios garantem sua validade e como advogados podem coletá-las e preservá-las com segurança.',
    date: '2026-10-21',
    readTime: '14 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1618058313199-9037610ec161?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkyNjA2OTE2fA&ixlib=rb-4.1.0&q=80&w=1080',
  },







  {
    slug: 'deepfake-responsabilidade-civil-e-penal-no-brasil',
    title: 'Deepfake: responsabilidade civil e penal no Brasil',
    excerpt: 'Entenda como a legislação brasileira trata a criação e disseminação de deepfakes, seus impactos nos direitos de imagem, privacidade e as sanções civis e penais aplicáveis.',
    date: '2026-10-18',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1561148272-d0ef93ca98aa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkyMzQzMDEwfA&ixlib=rb-4.1.0&q=80&w=1080',
  },



  {
    slug: 'ataques-virtuais-e-responsabilidade-civil-guia-dos-seus-direitos',
    title: 'Ataques Virtuais e Responsabilidade Civil: Guia dos Seus Direitos',
    excerpt: 'Entenda como funciona a responsabilidade civil em ataques virtuais e vazamentos de dados no Brasil, e saiba como buscar indenização por danos morais e materiais.',
    date: '2026-10-17',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1569087682520-45253cc2e0ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkyMjU1ODM2fA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'nfts-e-propriedade-intelectual-protegendo-direitos-autorais-na-era-digital',
    title: 'NFTs e Propriedade Intelectual: Protegendo Direitos Autorais na Era Digital',
    excerpt: 'Entenda a relação jurídica entre NFTs, blockchain e direitos autorais no Brasil. Saiba o que você realmente adquire ao comprar um token não fungível no mercado digital.',
    date: '2026-10-17',
    readTime: '8 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1619551964399-dad708b59b8b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkyMjM4NDc0fA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'contratos-de-software-e-licencas-de-uso-guia-juridico-pratico',
    title: 'Contratos de Software e Licenças de Uso: Guia Jurídico Prático',
    excerpt: 'Entenda as cláusulas essenciais, aspectos legais e riscos envolvidos nos contratos de software e licenças de uso segundo a legislação brasileira.',
    date: '2026-10-16',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1607944023727-62f96d76b2d9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkyMTczMDEzfA&ixlib=rb-4.1.0&q=80&w=1080',
  },









  {
    slug: 'direito-ao-esquecimento-na-internet-limites-e-como-exercer-seus-direitos',
    title: 'Direito ao esquecimento na internet: limites e como exercer seus direitos',
    excerpt: 'Entenda o direito ao esquecimento, sua base legal na LGPD e Marco Civil, os limites da remoção de conteúdo e como agir para proteger sua reputação online.',
    date: '2026-10-11',
    readTime: '9 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1645562249772-970ddfe33cd9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkxNzMwMjE0fA&ixlib=rb-4.1.0&q=80&w=1080',
  },



  {
    slug: 'direito-ao-anonimato-na-internet-fundamentos-limites-e-protecao-pratica',
    title: 'Direito ao anonimato na internet: fundamentos, limites e proteção prática',
    excerpt: 'Entenda como a legislação brasileira garante o anonimato online, quais são suas exceções e como proteger sua identidade digital.',
    date: '2026-10-10',
    readTime: '7 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1643302528971-ecbe713ffb20?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkxNjQyMDUxfA&ixlib=rb-4.1.0&q=80&w=1080',
  },







  {
    slug: 'monitoramento-de-empregados-e-protecao-de-dados-limites-trabalhistas-e-a-lgpd',
    title: 'Monitoramento de Empregados e Proteção de Dados: Limites Trabalhistas e a LGPD',
    excerpt: 'Entenda como a LGPD e a CLT regulam a vigilância no trabalho, protegendo a privacidade do empregado sem anular o poder diretivo do empregador.',
    date: '2026-10-06',
    readTime: '8 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkxMjk4MjE3fA&ixlib=rb-4.1.0&q=80&w=1080',
  },



  {
    slug: 'criptomoedas-e-regulamentacao-juridica-no-brasil-o-guia-completo-para-investidores',
    title: 'Criptomoedas e Regulamentação Jurídica no Brasil: O Guia Completo para Investidores',
    excerpt: 'Entenda as leis de criptomoedas no Brasil, o Marco Legal (Lei 14.478/2022), regulação da Receita Federal, CDC, LGPD e como proteger seus investimentos.',
    date: '2026-10-03',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1585079374502-415f8516dcc3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkxMDQ5NDY2fA&ixlib=rb-4.1.0&q=80&w=1080',
  },









  {
    slug: 'fraudes-eletronicas-como-o-direito-penal-protege-vitimas-e-responsabiliza-autores',
    title: 'Fraudes eletrônicas: como o Direito Penal protege vítimas e responsabiliza autores',
    excerpt: 'Entenda os tipos de fraudes eletrônicas, as penas previstas no Código Penal e as medidas de prevenção e ação para quem foi vítima.',
    date: '2026-09-27',
    readTime: '8 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1760548425298-22aa4b60fc16?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkwNTE2Mzg4fA&ixlib=rb-4.1.0&q=80&w=1080',
  },







  {
    slug: 'estelionato-eletronico-e-direito-penal-direitos-provas-e-responsabilidades-das-instituicoes',
    title: 'Estelionato Eletrônico e Direito Penal: Direitos, Provas e Responsabilidades das Instituições',
    excerpt: 'Entenda o crime de estelionato eletrônico no Direito Penal brasileiro, a responsabilidade das instituições financeiras, o mecanismo do Pix e como reaver seus valores.',
    date: '2026-09-24',
    readTime: '11 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1782338938305-9c52ddef6bdc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkwMjU2NDcyfA&ixlib=rb-4.1.0&q=80&w=1080',
  },

  {
    slug: 'protecao-de-dados-pessoais-e-responsabilidade-no-ambiente-digital',
    title: 'Proteção de dados pessoais e responsabilidade no ambiente digital',
    excerpt: 'Entenda os pilares da LGPD, Marco Civil e CDC para garantir direitos e definir responsabilidades no tratamento de dados online.',
    date: '2026-09-23',
    readTime: '7 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1782330300716-63c167c5efac?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzkwMTg2OTE3fA&ixlib=rb-4.1.0&q=80&w=1080',
  },











  {
    slug: 'calunia-e-injuria-no-ambiente-digital-o-que-voce-precisa-saber',
    title: 'Calúnia e Injúria no Ambiente Digital: O que Você Precisa Saber',
    excerpt: 'Entenda como a lei trata calúnia e injúria cometidas na internet, quais provas coletar e como se defender.',
    date: '2026-09-18',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/calunia-e-injuria-no-ambiente-digital-o-que-voce-precisa-saber.svg',
  },







  {
    slug: 'assedio-digital-e-responsabilidade-das-plataformas-guia-juridico',
    title: 'Assédio Digital e Responsabilidade das Plataformas: Guia Jurídico',
    excerpt: 'Entenda como o direito brasileiro trata o assédio digital e a responsabilidade civil das redes sociais. Saiba como remover conteúdos e agir perante a lei.',
    date: '2026-09-16',
    readTime: '9 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/assedio-digital-e-responsabilidade-das-plataformas-guia-juridico.svg',
  },







  {
    slug: 'liberdade-de-expressao-na-internet-e-seus-limites-juridicos',
    title: 'Liberdade de Expressão na Internet e Seus Limites Jurídicos',
    excerpt: 'Compreenda os limites da liberdade de expressão nas redes sociais, o que diz a lei brasileira e como agir juridicamente em casos de abusos e ofensas virtuais.',
    date: '2026-09-14',
    readTime: '8 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1748609523112-da78cb7210a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzg5Mzk3OTA1fA&ixlib=rb-4.1.0&q=80&w=1080',
  },





  {
    slug: 'responsabilidade-de-marketplaces-nas-relacoes-de-consumo-o-que-diz-a-lei',
    title: 'Responsabilidade de marketplaces nas relações de consumo: o que diz a lei',
    excerpt: 'Entenda como a legislação brasileira define a responsabilidade de marketplaces por produtos e serviços vendidos por terceiros, incluindo CDC, LGPD e jurisprudência.',
    date: '2026-09-12',
    readTime: '9 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1677442135136-760c813028c0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzg5MjMxNTE0fA&ixlib=rb-4.1.0&q=80&w=1080',
  },



  {
    slug: 'vazamento-de-dados-e-possiveis-consequencias-juridicas',
    title: 'Vazamento de Dados e Possíveis Consequências Jurídicas',
    excerpt: 'Entenda as consequências jurídicas do vazamento de dados pessoais no Brasil, a responsabilidade das empresas segundo a LGPD e o CDC, e saiba como agir.',
    date: '2026-09-11',
    readTime: '9 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/vazamento-de-dados-e-possiveis-consequencias-juridicas.svg',
  },

  {
    slug: 'direito-a-privacidade-e-protecao-contra-vigilancia-digital',
    title: 'Direito à Privacidade e Proteção contra Vigilância Digital',
    excerpt: 'Entenda como a LGPD, o Marco Civil e a Constituição protegem seus dados contra monitoramento indevido e quais medidas práticas adotar para resguardar sua intimidade online.',
    date: '2026-09-11',
    readTime: '8 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1718241905439-3562f088758d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzg5MTMwNDY4fA&ixlib=rb-4.1.0&q=80&w=1080',
  },













  {
    slug: 'protecao-de-menores-na-internet-guia-completo-sobre-as-obrigacoes-legais-das-plataformas-e-pais',
    title: 'Proteção de Menores na Internet: Guia Completo sobre as Obrigações Legais das Plataformas e Pais',
    excerpt: 'Entenda o panorama legal da proteção de crianças no ambiente digital, os deveres das empresas de tecnologia e a responsabilidade dos pais segundo o ECA e a LGPD.',
    date: '2026-09-06',
    readTime: '11 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1702368198452-d89194714d70?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzg4NzEzMjE3fA&ixlib=rb-4.1.0&q=80&w=1080',
  },



  {
    slug: 'phishing-e-engenharia-social-aspectos-juridicos-e-direitos-das-vitimas',
    title: 'Phishing e Engenharia Social: Aspectos Jurídicos e Direitos das Vítimas',
    excerpt: 'Entenda os aspectos jurídicos do phishing e da engenharia social no Brasil, as leis aplicáveis, a responsabilidade dos bancos e como buscar o ressarcimento dos prejuízos.',
    date: '2026-09-05',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1595896424050-f70867364590?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzg4NjQ1OTA4fA&ixlib=rb-4.1.0&q=80&w=1080',
  },











  {
    slug: 'uso-indevido-de-imagem-na-internet-responsabilidade-civil-e-protecao-de-direitos',
    title: 'Uso indevido de imagem na internet: responsabilidade civil e proteção de direitos',
    excerpt: 'Entenda como a lei brasileira protege sua imagem online, quais danos podem ser reparados e como agir diante de uso não autorizado.',
    date: '2026-09-02',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1782330421256-c65e36240e05?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzg4MzUyODY1fA&ixlib=rb-4.1.0&q=80&w=1080',
  },



  {
    slug: 'cyberbullying-e-consequencias-juridicas-no-brasil-direitos-e-responsabilidades',
    title: 'Cyberbullying e Consequências Jurídicas no Brasil: Direitos e Responsabilidades',
    excerpt: 'Descubra os aspectos jurídicos do cyberbullying no Brasil, as novidades da Lei 14.811/2024, a reparação por danos morais e como agir em casos de ataques virtuais.',
    date: '2026-09-01',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1636484227749-9bbeaf58be1e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzg4MjY4NzQxfA&ixlib=rb-4.1.0&q=80&w=1080',
  },





  {
    slug: 'stalking-virtual-consequencias-juridicas-e-como-se-proteger-da-perseguicao-online',
    title: 'Stalking Virtual: Consequências Jurídicas e Como se Proteger da Perseguição Online',
    excerpt: 'Entenda o enquadramento penal do stalking virtual, as sanções cíveis, a produção de provas válidas e as medidas de proteção cabíveis contra perseguidores virtuais.',
    date: '2026-08-30',
    readTime: '11 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1758525589668-6fe313595396?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzg4MTEzMTgwfA&ixlib=rb-4.1.0&q=80&w=1080',
  },









  {
    slug: 'crimes-digitais-e-os-limites-da-responsabilizacao-penal',
    title: 'Crimes Digitais e os Limites da Responsabilização Penal',
    excerpt: 'Entenda a legislação brasileira sobre crimes virtuais, a prova digital e as fronteiras da punição penal na internet segundo o Código Penal e jurisprudência.',
    date: '2026-08-29',
    readTime: '8 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1540569876033-6e5d046a1d77?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzg3OTk3NzI2fA&ixlib=rb-4.1.0&q=80&w=1080',
  },





  {
    slug: 'difamacao-nas-redes-sociais-e-responsabilidade-juridica',
    title: 'Difamação nas redes sociais e responsabilidade jurídica',
    excerpt: 'Entenda como a difamação digital gera responsabilidade civil e penal, direitos de resposta e proteção de dados pessoais.',
    date: '2026-08-25',
    readTime: '8 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1776243365952-1f103dea9bec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMDM3NzY4fDB8MXxyYW5kb218fHx8fHx8fHwxNzg3NjE4MjkzfA&ixlib=rb-4.1.0&q=80&w=1080',
  },














  {
    slug: 'custodia-criptoativos',
    title: 'Custódia de Criptoativos: Aspectos Jurídicos e Melhores Práticas',
    excerpt: 'Análise dos aspectos jurídicos da custódia de criptoativos, responsabilidade das exchanges e boas práticas de segurança.',
    date: '2024-12-15',
    readTime: '12 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=1200&auto=format&fit=crop&q=80',
  },

  {
    slug: 'instagram-hackeado',
    title: 'Instagram Hackeado: O Que Fazer e Seus Direitos',
    excerpt: 'Passo a passo para recuperar conta hackeada, avaliar responsabilidade e proteger dados nas redes sociais.',
    date: '2024-11-05',
    readTime: '10 min',
    category: 'Direito Digital',
    image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=1200&auto=format&fit=crop&q=80',
  },
  {
    slug: 'golpes-criptomoedas',
    title: 'Golpes com Criptomoedas: Como Identificar e Recuperar Valores',
    excerpt: 'Os golpes mais comuns no mercado de criptomoedas, sinais de alerta e medidas jurídicas possíveis.',
    date: '2024-10-15',
    readTime: '13 min',
    category: 'Cripto',
    image: 'https://images.unsplash.com/photo-1605792657660-596af9009e82?w=1200&auto=format&fit=crop&q=80',
  },



  {
    slug: 'revenge-porn-e-tutela-juridica-da-vitima-seus-direitos-e-como-agir',
    title: 'Revenge Porn e Tutela Jurídica da Vítima: Seus Direitos e Como Agir',
    excerpt: 'Entenda o enquadramento legal do revenge porn no Brasil, as penalidades para os agressores e as medidas jurídicas urgentes para proteger as vítimas.',
    description: 'Entenda o enquadramento legal do revenge porn no Brasil, as penalidades para os agressores e as medidas jurídicas urgentes para proteger as vítimas.',
    date: '2026-08-29',
    readTime: '9 min',
    category: 'Direito Digital',
    image: 'https://www.lisomarbarbosa.adv.br/og/revenge-porn-e-tutela-juridica-da-vitima-seus-direitos-e-como-agir.svg',
  },
];
// trigger build Fri Sep 4 00:46:25 UTC 2026
