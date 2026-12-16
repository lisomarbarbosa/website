# Auditoria interna: extensoes-maliciosas-firefox-banco-brasil-suporte-falso

Artigo manual de 16 dez 2026, preparado na checagem das 11h20 em Belém, porque as execuções #304 e #305 do auto-post falharam no passo 6, gerar, pesquisar e auditar o artigo, e nenhuma execução nova apareceu após as 11h. Tema definido por Lisomar em 16 dez 2026 às 09h17: extensões maliciosas do Firefox contra clientes empresariais do Banco do Brasil, no lugar do brief da Gol. O campo content tem 2500 palavras exatas, contadas por len(texto.split()) em Python, incluindo título, subtítulos e lista de fontes. Linguagem simples, sem travessão, sem CTA e sem menção a autoria por IA. Data do artigo: 16 de dezembro de 2026. Slug: extensoes-maliciosas-firefox-banco-brasil-suporte-falso. Título: 19 extensões maliciosas do Firefox roubavam senha de clientes do Banco do Brasil: suporte que manda instalar é golpe.

## Fontes verificadas com link que abre

Fontes conferidas em 16/12/2026:

1. Socket, 19 Malicious Firefox Add-ons Steal Banking Credentials From Banco do Brasil Corporate Customers, publicado em 14/12/2026: https://socket.dev/blog/malicious-firefox-add-ons-banco-do-brasil
2. Banco do Brasil, Como as empresas podem se prevenir de golpes, guia oficial para empresas, página atualizada em 13/04/2026: https://blog.bb.com.br/como-as-empresas-podem-se-prevenir-de-golpes/
3. Lei nº 8.078, de 11 de setembro de 1990, Código de Defesa do Consumidor, texto oficial no Planalto, art. 14 conferido no texto: https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm
4. Superior Tribunal de Justiça, Súmula 479, página oficial do Arquivo Cidadão do STJ: https://arquivocidadao.stj.jus.br/index.php/sumula-479?sf_culture=en&sort=date&sortDir=asc&listLimit=100

## Afirmação por afirmação

1. A Socket encontrou 19 extensões maliciosas do Firefox na loja oficial de extensões da Mozilla, roubando credenciais de internet banking, cookies de sessão e códigos de uso único de clientes empresariais do Banco do Brasil, ainda no ar na data do relatório, publicado em 14/12/2026. Fonte: link 1, abertura e data de publicação conferidas.
2. As extensões se passavam por ferramentas de diagnóstico que o suporte do banco supostamente pede para instalar. Fonte: link 1.
3. Foram 19 contas descartáveis de desenvolvedor e 89 versões públicas entre 11/02/2026 e 07/12/2026. Fonte: link 1.
4. A Mozilla bloqueou em 28/08/2026 uma outra extensão com o mesmo código e a mesma estrutura, e o bloqueio atingiu só aquela extensão. Fonte: link 1. O artigo não afirma o número exato de versões posteriores, só que foram muitas, porque o relatório registra 81 versões depois do bloqueio.
5. Nomes genéricos como Diagnostico Usuario e Gestor Juridica, só BBModulo Gerente com referência mais direta ao banco, nomes instalados imitando o banco como Atendimento Empresa BB, Gestor BB PJ e Proteção BB Segurança, com cores azul e amarelo. Fonte: link 1.
6. A primeira extensão, Verificação Completa Chave J, publicada em 11/02/2026, dizia servir para quem tinha problema em portal do banco e cujo suporte pediu a ferramenta, com código de ativação de seis dígitos enviado pelo suporte, e afirmava não coletar senhas nem dados digitados. Fonte: link 1.
7. A descrição não combinava com o código: a versão copiava corpo e cabeçalhos dos pedidos de login do Banco do Brasil e enviava para servidor dos criminosos, e versões posteriores capturavam todos os campos digitados em qualquer site. Fonte: link 1.
8. O guia oficial do Banco do Brasil descreve contato por e-mail, SMS, WhatsApp ou ligação em canal que parece ser do banco, induzindo a entregar dados, instalar extensão ou programa falso, com domínios parecidos como bbsuporte, bbrelacionamento e bbatendimento e ameaça de bloqueio ou exclusão em 24 horas. Fonte: link 2, trechos conferidos.
9. A partir de março de 2026, as extensões mostravam janela falsa Selecione uma conta e informe a senha, com agência, conta e senha da conta de oito dígitos, escondendo a caixa verdadeira de senha do banco, e enviavam os dados aos criminosos ao clicar em entrar, com recarregamento da página. Fonte: link 1.
10. Em agosto de 2026, versões novas capturavam cada campo digitado em qualquer site, incluindo senhas, enviavam cookies e dados guardados pelo navegador a cada poucos segundos e copiavam pedidos de login do banco. Fonte: link 1.
11. No fim de setembro de 2026 surgiram telas falsas em tela cheia para receber código digitado, em outubro consultas aos servidores em intervalos de até um segundo e meio e em novembro comando para remover a própria extensão. Fonte: link 1.
12. As versões mais novas declaravam não coletar dados mesmo coletando. Fonte: link 1.
13. Desde julho de 2023 a Mozilla bloqueia extensões por padrão em seis endereços de bancos brasileiros, incluindo o autoatendimento empresarial do Banco do Brasil, salvo autorização do usuário, e a janela da extensão ensinava a desligar essa proteção. Fonte: link 1.
14. O Banco do Brasil afirma que não solicita download de software de acesso remoto nem instalação de extensão, nunca liga com orientações de atualização ou recadastramento de módulo de segurança, computadores, celulares ou senhas, e que atualizações de segurança são automáticas. Fonte: link 2, trecho literal conferido.
15. O guia do banco orienta desligar ligação de atualização e procurar canais oficiais sem usar número de quem ligou, acessar o site digitando o endereço oficial sem clicar em links e não instalar programas nem extensões a pedido de terceiros. Fonte: link 2.
16. Recomendação de remover extensões em about:addons, procurar nomes com BB ou PJ como Gestor BB PJ, Atendimento Empresa BB ou Operador PJ, e tratar identificador terminado em arroba bb.com.br, visto em about:support, como suspeito. Fonte: link 1, seção de recomendações.
17. Recomendação de trocar senha da chave J e das contas em aparelho limpo, pedir encerramento de sessões ativas, revisar transações recentes e refazer cadastro de dispositivo de autorização se código foi digitado em janela inesperada. Fonte: link 1.
18. Recomendação de tratar como exposto todo site usado com a extensão instalada, trocar senhas do período e sair de todas as sessões. Fonte: link 1.
19. Orientação do banco de contato imediato pelos canais oficiais ou gerente em caso de golpe e, na execução com acesso total ao computador, desligar da rede e pedir bloqueio e troca de todas as senhas. Fonte: link 2.
20. CDC, art. 14: fornecedor de serviços responde independentemente de culpa por danos de defeitos do serviço e por informações insuficientes ou inadequadas sobre riscos, e só não responde se provar defeito inexistente ou culpa exclusiva do consumidor ou de terceiro. Fonte: link 3, texto conferido.
21. Súmula 479 do STJ: instituições financeiras respondem objetivamente por danos de fortuito interno relativo a fraudes e delitos de terceiros em operações bancárias. Fonte: link 4, ementa conferida.
22. O artigo não promete devolução automática e apresenta os dois lados prováveis, alegação de senha pessoal e instalação pela empresa de um lado e tela falsa no site verdadeiro, loja oficial, operações fora do perfil e falta de bloqueio do outro, como pontos que o juiz pesa. Isso é análise jurídica geral a partir dos links 3 e 4, sem afirmar resultado de caso concreto.
23. Canais de reclamação citados, atendimento, ouvidoria, Banco Central, Procon, medida judicial e boletim de ocorrência, são orientação prática geral, sem prazo nem promessa de resultado.

## Ressalvas e afirmações removidas

- Não afirma número de vítimas nem de empresas atingidas, porque a Socket diz expressamente que os 53 usuários médios diários não são contagem de vítimas. O número foi retirado do artigo para não induzir leitura errada.
- Não afirma que o Banco do Brasil ou a Mozilla tenham se manifestado sobre esta campanha específica, porque as fontes abertas não trazem manifestação específica sobre as 19 extensões. O guia do banco é orientação geral anterior, e o artigo trata o guia como regra geral, não como resposta ao caso.
- Não afirma que as extensões continuam no ar em 16/12/2026, só que estavam no ar na data do relatório da Socket, em 14/12/2026.
- Não atribui a campanha a grupo conhecido, porque a Socket diz não ter atribuído a atividade a grupo ou pessoa conhecida.
- Não afirma crime específico nem pena, porque a classificação penal depende da investigação de cada caso.
