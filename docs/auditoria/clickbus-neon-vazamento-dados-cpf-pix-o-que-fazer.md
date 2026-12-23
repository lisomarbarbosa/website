# Auditoria interna: clickbus-neon-vazamento-dados-cpf-pix-o-que-fazer

Artigo manual de 23/12/2026, preparado porque a checagem das 05h20 em Belém não encontrou commit novo na main em 23 dez nem artigo novo publicado pelo auto-post. Último commit na main: c1f8bf4, de 22 dez, relatório de auditoria jurídica após o merge do PR 92. Execução mais recente conhecida do workflow Auto Generate Digital Law Article: #317, criada em 21 dez às 18h54 em Belém (21h54 UTC), completed/failure. https://github.com/lisomarbarbosa/website/actions/runs/50908205066

## Fontes conferidas

- Diário do Transporte, ClickBus confirma ataque cibernético e vazamento de dados; passageiros devem ficar atentos a golpes, mas passagens compradas continuam válidas, publicado em 22/12/2026, com a íntegra da nota da ClickBus. Link aberto e conferido em 23/12/2026: https://diariodotransporte.com.br/2026/12/22/clickbus-confirma-ataque-cibernetico-e-vazamento-de-dados-passageiros-devem-ficar-atentos-a-golpes-mas-passagens-compradas-continuam-validas/
- Agência Brasil, BC comunica exposição de dados de 471 mil chaves Pix, de 22/12/2026, republicada com a íntegra. Link aberto e conferido em 23/12/2026: https://www.mundopositivo.com.br/noticias/brasil/bc-comunica-exposicao-de-dados-de-471-mil-chaves-pix/
- Lei nº 13.709, de 14 de agosto de 2018, LGPD, texto compilado oficial. Link aberto e conferido em 23/12/2026: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm
- Serpro, Incidentes de Segurança com Dados Pessoais: comunicar é preciso, mas nem sempre!, sobre os arts. 46 e 48 da LGPD e a Resolução CD/ANPD nº 15, de 24 de abril de 2024. Link aberto e conferido em 23/12/2026: https://www.serpro.gov.br/menu/noticias/noticias-2025/incidentes-seguranca-dados-pessoais

## Afirmação por afirmação

1. Em 22/12/2026 a ClickBus confirmou ataque cibernético com acesso não autorizado a parte da base de dados, identificou o incidente em 10/12/2026 e tomou conhecimento da divulgação indevida em 21/12/2026. Fonte: nota da ClickBus no Diário do Transporte. Link acima.
2. A ClickBus afirmou apuração, contenção, reforço de segurança e atuação junto à ANPD e às autoridades policiais. Fonte: nota da ClickBus. Link acima.
3. Passagens adquiridas continuam válidas, embarques normais, sem remarcação, reemissão ou contato adicional, e a plataforma segue funcionando. Fonte: nota da ClickBus. Link acima.
4. Dados expostos variam por cliente: nome e e-mail em alguns casos, CPF em outros, e numa parcela menor informações bancárias de reembolso e dados parciais do cartão, 6 primeiros e 4 últimos dígitos. Número completo, validade e CVV não foram afetados em nenhum caso, segundo a empresa. Fonte: nota da ClickBus. Link acima.
5. Alegação de grupo criminoso sobre volume de registros não foi confirmada pela ClickBus na manifestação divulgada. Fonte: Diário do Transporte. Link acima.
6. Compra e alteração de passagens exclusivamente pelo site e aplicativo oficiais, recomendação da ClickBus. Fonte: nota da ClickBus. Link acima.
7. Banco Central informou em 22/12/2026 exposição de dados ligados a 471.843 chaves Pix da Neon Pagamentos S.A., de 1º/08 a 27/11/2026, por falhas pontuais nos sistemas da instituição. Sétimo incidente com o Pix em 2026 e 27º desde novembro de 2020. Fonte: Agência Brasil. Link acima.
8. Dados expostos na Neon: nome, CPF, instituição de relacionamento, número da agência, número e tipo da conta, estatísticas de fraude do usuário e chave Pix. Senhas, saldos e extratos não foram expostos e dados cadastrais não afetam a movimentação de dinheiro, segundo o Banco Central. Fonte: Agência Brasil. Link acima.
9. Exposição não significa necessariamente que tudo vazou, mas que ficou visível para terceiros e pode ter sido capturado. Caso será investigado e sanções poderão ser aplicadas, com previsão legal de multa, suspensão ou exclusão do Pix conforme a gravidade. Fonte: Agência Brasil. Link acima.
10. Atingidos serão avisados só pelo aplicativo ou internet banking, únicos meios de aviso, desconsiderando ligações, SMS, aplicativos de mensagens e e-mail. Fonte: Agência Brasil. Link acima.
11. Caso da Neon não precisaria ser comunicado pelo baixo impacto potencial, mas o Banco Central divulgou por compromisso com a transparência. Fonte: Agência Brasil. Link acima.
12. Art. 5º, I, da LGPD define dado pessoal e o inciso V define titular. Art. 6º traz princípios como finalidade, necessidade, transparência, segurança e prevenção. Fonte: LGPD compilada oficial. Link acima.
13. Art. 46 da LGPD exige medidas de segurança técnicas e administrativas contra acessos não autorizados e situações acidentais ou ilícitas. Fonte: LGPD e Serpro. Links acima.
14. Art. 48 da LGPD manda o controlador comunicar ANPD e titular em incidente que possa acarretar risco ou dano relevante. Resolução CD/ANPD nº 15/2024 fixa em regra três dias úteis do conhecimento de que dados pessoais foram afetados, ressalvado prazo em legislação específica. Fonte: LGPD e Serpro. Links acima.
15. Art. 18 da LGPD garante confirmação de tratamento, acesso e correção de dados incompletos, inexatos ou desatualizados. Fonte: LGPD compilada oficial. Link acima.
16. Mecanismo Especial de Devolução, MED, criado pelo Banco Central para fraude no Pix, aumenta chance de recuperação sem garantir devolução integral. Fonte: Diário do Transporte. Link acima.

## Ressalvas mantidas no artigo

- Números alegados por criminosos no caso ClickBus são tratados como alegação não confirmada, sem reproduzir o volume como fato.
- Sanções no caso Neon são apresentadas como possíveis e futuras, não como punição aplicada.
- Orientações de troca de senha, verificação em duas etapas e conferência por canal oficial são prevenção geral, sem afirmar caso concreto de golpe ligado a estes incidentes.
- Perguntas sobre número de atingidos na ClickBus, datas de comunicação e causa na Neon são apresentadas como abertas, não como fato.

## Afirmações removidas ou não feitas

- Total de clientes atingidos na ClickBus, senhas atingidas na ClickBus e autoria confirmada do ataque: não afirmados, porque a nota conferida não confirma.
- Vazamento confirmado de todos os dados da Neon e número de pessoas distintas por trás das 471.843 chaves: não afirmados, porque a fonte fala em chaves e em exposição.
- Indenização automática para atingidos: não afirmada, porque nenhuma fonte conferida anuncia isso.
