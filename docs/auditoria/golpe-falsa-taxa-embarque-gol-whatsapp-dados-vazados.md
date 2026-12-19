# Auditoria interna: golpe-falsa-taxa-embarque-gol-whatsapp-dados-vazados

Artigo manual de 19/12/2026, publicado porque a rodada das 5h do auto-post não gerou commit novo no repositório até a checagem. Último commit antes da publicação: merge do PR 88, em 18/12/2026.

## Fontes conferidas

- Kaspersky, alerta oficial da empresa de segurança: https://www.kaspersky.com.br/about/press-releases/criminosos-usam-vazamento-de-dados-de-grande-companhia-aerea-para-cobrar-falsa-taxa-de-embarque-no-whatsapp
- Gol Linhas Aéreas, aviso oficial aos clientes, 10/12/2026: https://www.voegol.com.br/w/sobre-a-gol/imprensa/golpe-whatsapp-aviso-aos-clientes
- UOL Tilt, 18/12/2026: https://www.uol.com.br/tilt/noticias/redacao/2026/12/18/criminosos-usam-vazamento-de-dados-da-gol-como-isca-pra-cobrar-taxa-via-whatsapp.ghtm
- Canaltech, 18/12/2026: https://canaltech.com.br/apps/dados-vazados-da-gol-sao-usados-por-golpistas-em-cobranca-falsa-pelo-whatsapp/
- LGPD, Lei nº 13.709/2018, texto oficial: https://portaldalegislacao.presidencia.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- Banco Central, FAQ do Mecanismo Especial de Devolução do Pix: https://www.bcb.gov.br/content/estabilidadefinanceira/pix/FAQ_Participantes.pdf
- Banco Central, nota sobre contestação pelo MED, prazos de 80 dias e 11 dias: https://www.bcb.gov.br/detalhenoticia/21251/nota
- Código Penal, art. 171, caput, § 2º, VII, § 2º-A e revogação do § 5º pela Lei nº 15.397/2026, conferido em textos que reproduzem o compilado oficial do Planalto e no padrão já auditado do blog em dezembro de 2026.

## Afirmação por afirmação

1. Campanha de fraude usa nome de grande companhia aérea e informações reais de reservas no WhatsApp, cobrando suposta taxa de embarque pendente via Pix. Fonte: Kaspersky, trecho inicial do alerta.
2. Cinco sites fraudulentos identificados e bloqueados. Fonte: Kaspersky.
3. Companhia identificada como Gol em reportagens de 18/12/2026. Fonte: UOL Tilt e Canaltech. A Kaspersky não nomeia a empresa, por isso o artigo atribui a identificação às reportagens.
4. Incidente em 10/12/2026, acesso não autorizado a ambiente tecnológico, dados pessoais, contato e reserva possivelmente acessados, incluindo CPF, data de nascimento e passaporte de quem usou o documento. Fonte: UOL Tilt e Canaltech, citando comunicado da Gol.
5. Sem vazamento identificado de senhas e dados de pagamento, caso comunicado à ANPD. Fonte: UOL Tilt e Canaltech, citando a Gol.
6. Prazo de duas horas sob ameaça de bloqueio do embarque, trecho real do voo citado na abordagem. Fonte: Kaspersky.
7. Site falso recém registrado, identidade visual clonada, infraestrutura que oculta a origem, cobrança de cerca de R$ 50. Fonte: Kaspersky.
8. QR Code Pix dinâmico com expiração, intermediadores, contas de empresas terceiras sem vínculo com a companhia, pulverização entre contas de terceiros. Fonte: Kaspersky.
9. Fala de Fabio Assolini sobre confiança imediata e pressa antes do embarque. Fonte: Kaspersky, paráfrase fiel da citação.
10. Gol não envia mensagens por WhatsApp ou outros aplicativos pedindo taxa adicional de embarque ou regularização de pendências de bilhetes emitidos, nem direciona para links externos. Fonte: aviso oficial da Gol.
11. Canais oficiais e telefone 0300 115 2121. Fonte: aviso oficial da Gol.
12. LGPD art. 46, dever de medidas de segurança. Fonte: texto oficial da Lei nº 13.709/2018.
13. LGPD art. 48, comunicação à ANPD e ao titular em incidente com risco ou dano relevante, com natureza dos dados, riscos e medidas de mitigação. Fonte: texto oficial da lei.
14. ANPD pode determinar ampla divulgação e medidas de mitigação. Fonte: LGPD art. 48, § 2º.
15. Multa de até 2% do faturamento no Brasil, limitada a R$ 50 milhões por infração. Fonte: LGPD art. 52, II.
16. Estelionato, art. 171 do Código Penal, e fraude eletrônica, § 2º-A, pena de 4 a 8 anos e multa, redação da Lei nº 15.397/2026. Fonte: Código Penal compilado.
17. Cessão de conta laranja como crime, art. 171, § 2º, VII, incluído pela Lei nº 15.397/2026. Fonte: Código Penal compilado.
18. Revogação da exigência de representação da vítima, ação penal pública incondicionada. Fonte: Lei nº 15.397/2026, padrão já auditado no blog.
19. Selo de verificado pode ser comprado por criminosos e não prova autenticidade, desconfiança de perfis recém criados. Fonte: recomendações da Kaspersky.
20. Conferir nome do recebedor do Pix, contas de terceiros como indício de golpe. Fonte: recomendações da Kaspersky.
21. Monitorar CPF pelo Registrato do Banco Central, contas, chaves Pix e empréstimos. Fonte: recomendações da Kaspersky.
22. MED permite bloqueio e devolução em fundada suspeita de fraude, contato rápido com a instituição, notificação de infração e bloqueio na conta do recebedor. Fonte: FAQ oficial do Banco Central.
23. Prazo máximo de 80 dias para solicitar devolução e até 11 dias para a instituição informar se a contestação foi procedente. Fonte: nota oficial do Banco Central sobre a jornada de contestação do MED.

## Afirmações removidas ou evitadas

- Número de clientes afetados pelo incidente: não divulgado nas fontes conferidas, não afirmado.
- Nome da companhia na boca da Kaspersky: a empresa de segurança não nomeou a Gol, o artigo atribui a identificação às reportagens.
- Responsabilidade automática da Gol pelos golpes: não afirmada. O artigo separa dever de segurança e comunicação, apuração pela ANPD e crime dos golpistas.
- Garantia de recuperação do Pix: não afirmada. O artigo condiciona a devolução a saldo disponível, confirmação da fraude e rapidez do acionamento.
