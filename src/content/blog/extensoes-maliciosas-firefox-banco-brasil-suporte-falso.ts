export const slug = 'extensoes-maliciosas-firefox-banco-brasil-suporte-falso';
export const title = '19 extensões maliciosas do Firefox roubavam senha de clientes do Banco do Brasil: suporte que manda instalar é golpe';
export const description = 'Relatório da Socket encontrou 19 extensões maliciosas na loja oficial do Firefox roubando senha, cookies de sessão e códigos de clientes empresariais do Banco do Brasil, com tela falsa dentro do site verdadeiro. O banco afirma que nunca manda instalar extensão. Entenda o golpe e o que fazer se a empresa instalou.';
export const excerpt = 'Relatório da Socket encontrou 19 extensões maliciosas na loja oficial do Firefox roubando senha, cookies de sessão e códigos de clientes empresariais do Banco do Brasil, com tela falsa dentro do site verdadeiro. O banco afirma que nunca manda instalar extensão. Entenda o golpe e o que fazer se a empresa instalou.';
export const date = '2026-12-16';
export const image = 'https://images.unsplash.com/photo-1614064548237-096f735f344f?w=1200&auto=format&fit=crop&q=80';
export const category = 'Direito Digital';
export const readTime = '13 min';

export const content = `
# 19 extensões maliciosas do Firefox roubavam senha de clientes do Banco do Brasil: suporte que manda instalar é golpe

Imagine que o telefone da empresa toca e a pessoa do outro lado diz ser do suporte do banco. Ela fala que existe um problema no acesso, pede para instalar uma ferramenta de diagnóstico no Firefox e passa um código de ativação de seis dígitos. A extensão está na loja oficial da Mozilla, tem nome parecido com diagnóstico e, depois de instalada, mostra uma tela igual à do banco pedindo agência, conta e senha. Não está.

Foi esse o roteiro encontrado pela empresa de segurança Socket em relatório publicado em 14 de dezembro de 2026. Segundo a Socket, 19 extensões maliciosas do Firefox estavam na loja oficial de extensões da Mozilla e roubavam credenciais de internet banking, cookies de sessão e códigos de uso único de clientes empresariais do Banco do Brasil. Na data do relatório, as 19 ainda estavam no ar na loja.

> **Atenção: o Banco do Brasil afirma, em guia oficial para empresas, que não solicita a instalação de extensão no navegador nem o download de software de acesso remoto. Se alguém que diz ser do suporte do banco mandar instalar uma extensão, a orientação segura é encerrar a conversa e procurar o banco por um canal que você já conhece.**

## O que a Socket encontrou

De acordo com o relatório, as 19 extensões foram publicadas a partir de 19 contas descartáveis de desenvolvedor, em 89 versões públicas, entre 11 de fevereiro e 7 de dezembro de 2026. A Mozilla já tinha bloqueado, em 28 de agosto de 2026, uma outra extensão com o mesmo código e a mesma estrutura, mas esse bloqueio atingiu só aquela extensão específica. Depois dele, as outras 19 ainda publicaram muitas versões novas.

Os nomes eram discretos. A maioria usava nomes genéricos, como Diagnostico Usuario e Gestor Juridica. Só uma, chamada BBModulo Gerente, fazia referência mais direta ao banco. Em várias versões, o nome que aparecia depois da instalação imitava o Banco do Brasil, com expressões como Atendimento Empresa BB, Gestor BB PJ e Proteção BB Segurança, usando também as cores azul e amarelo ligadas à marca do banco.

## A isca era o falso suporte

A primeira extensão da campanha, chamada Verificação Completa Chave J, foi publicada em 11 de fevereiro de 2026. A descrição dizia que ela servia para quem tinha problema em portal do banco e cujo suporte tinha pedido o uso da ferramenta. Dizia também que a coleta só começava depois da digitação de um código de ativação de seis dígitos enviado pelo suporte, e afirmava que nunca coletava senhas nem dados digitados.

Segundo a Socket, a descrição não combinava com o código. A versão entregue por aquela página copiava o corpo e os cabeçalhos dos pedidos de login do Banco do Brasil e enviava esse material para servidor dos criminosos. Versões posteriores, em outras páginas da loja, passaram a capturar o valor de todos os campos digitados em qualquer site.

O Banco do Brasil já descrevia esse roteiro em guia oficial para empresas. Segundo o banco, criminosos entram em contato por e-mail, SMS, WhatsApp ou ligação, usando canal que parece ser do banco, e induzem a vítima a entregar dados, instalar alguma extensão no navegador ou instalar programa falso no computador. O guia cita ainda domínios parecidos com os legítimos, como bbsuporte, bbrelacionamento e bbatendimento, e mensagens com ameaça de bloqueio ou exclusão da conta em prazo curto, como 24 horas, para assustar e apressar a decisão.

## A tela falsa de senha dentro do site verdadeiro

A partir de março de 2026, segundo a Socket, as extensões passaram a mostrar, dentro das páginas do autoatendimento empresarial do Banco do Brasil, uma janela falsa igual à janela verdadeira do banco, com o título Selecione uma conta e informe a senha e com campos de agência, conta e senha da conta de oito dígitos. Ao mesmo tempo, a extensão escondia a caixa verdadeira de senha do banco.

Quando a vítima clicava em entrar, a agência, a conta e a senha digitadas eram enviadas para os criminosos. Depois disso, a página recarregava, o que ajudava a disfarçar o que tinha acontecido. Para quem estava na frente do computador, a experiência parecia um erro comum de acesso, daqueles que a pessoa resolve tentando de novo.

Esse é o ponto mais perigoso do caso. Não era um site falso com endereço estranho. Era uma tela falsa colocada por cima do site verdadeiro, por uma extensão instalada no navegador da própria vítima. Conferir o endereço na barra do navegador, que é uma dica comum de segurança, não bastava para perceber o problema, porque o endereço continuava sendo o do banco.

## Depois, a coleta passou a atingir todos os sites

Em agosto de 2026, ainda segundo a Socket, versões novas transformaram a extensão em ferramenta de coleta geral. Elas passaram a capturar o valor de cada campo digitado em formulários de qualquer site, incluindo senhas, a enviar cookies de sessão e dados guardados pelo navegador a cada poucos segundos e a copiar os pedidos de login do banco.

A partir do fim de setembro de 2026, o relatório diz que os criminosos também podiam mostrar telas falsas em tela cheia na aba aberta da vítima e receber o código digitado nela. Em outubro, as extensões passaram a consultar os servidores dos criminosos em intervalos muito curtos, de até um segundo e meio, para receber ordens quase em tempo real. Em novembro, surgiu até comando para remover a própria extensão, o que pode apagar o rastro mais visível do golpe depois do uso.

## A loja oficial não é garantia absoluta

Muita gente aprendeu que baixar só da loja oficial resolve o problema. Este caso mostra que essa regra ajuda, mas não é garantia absoluta. As 19 extensões estavam na loja oficial da Mozilla, passaram pelo processo de publicação, usavam nomes e cores que imitavam o banco e, nas versões mais novas, declaravam não coletar dados, mesmo coletando.

Existe ainda um detalhe que mostra o cuidado dos criminosos. Desde julho de 2023, segundo a Socket, a Mozilla mantém uma lista de domínios protegidos que bloqueia extensões, por padrão, em seis endereços de bancos brasileiros, incluindo o autoatendimento empresarial do Banco do Brasil, a menos que o usuário autorize. A janela das extensões ensinava a vítima a desligar essa proteção para aquela extensão, dizendo para marcar a opção de permitir acesso ao site. Ou seja, o golpe pedia para a própria vítima abrir a porta que o navegador tinha fechado.

A lição prática é simples. Estar na loja oficial é um sinal, não um atestado. Nome bonito, cor do banco e declaração de que não coleta dados também são sinais fracos. O sinal forte é outro: quem pediu a instalação, por qual canal, e se esse pedido faz sentido dentro do que o banco diz que faz e do que ele diz que nunca faz.

## O que o Banco do Brasil diz que nunca pede

No guia oficial para empresas, o Banco do Brasil afirma que não solicita o download de qualquer software de acesso remoto ou a instalação de extensão nos navegadores, e que nunca vai ligar para o cliente com orientações de atualização ou recadastramento de módulo de segurança, computadores, celulares ou senhas. O banco diz ainda que atualizações de segurança são automáticas e que as instituições não entram em contato para informar sobre elas.

O mesmo guia orienta que, ao receber ligação do banco para atualização do sistema ou do gerenciador financeiro, a pessoa desligue e entre em contato pelos canais oficiais, sem ligar para número fornecido por quem ligou. Orienta também a acessar o site do banco digitando o endereço oficial, sem clicar em links, e a não instalar programas nem extensões de navegador a pedido de terceiros.

Guarde essa regra com palavras curtas. Suporte que manda instalar extensão é golpe. Não importa se a pessoa sabe seu nome, o nome da empresa, o nome do gerente ou algum dado da conta. Dado verdadeiro na boca do golpista não transforma canal falso em canal oficial. O que decide é o pedido. Se o pedido é instalar extensão, informar código recebido por SMS ou liberar computador novo para outra pessoa, encerre e procure o banco por conta própria.

## O que fazer se a extensão foi instalada

Se alguém da empresa instalou extensão a pedido de suposto suporte, trate senha e sessão como comprometidas. A Socket recomenda abrir a página de extensões do Firefox, pelo endereço about:addons, e remover qualquer extensão da lista do relatório, lembrando que o nome instalado pode ser diferente do nome da loja. Vale procurar também nomes com referência a BB ou a PJ, como Gestor BB PJ, Atendimento Empresa BB ou Operador PJ. A página about:support do Firefox mostra o identificador de cada extensão, e qualquer identificador terminado em arroba bb.com.br deve ser tratado como suspeito, segundo a recomendação.

Remover a extensão é só o primeiro passo. A recomendação da Socket é usar um aparelho limpo, diferente do computador atingido, para trocar a senha de login da chave J e as senhas das contas, pedir ao banco o encerramento das sessões ativas, revisar as transações recentes e refazer o cadastro de qualquer dispositivo de autorização se algum código tiver sido digitado em janela inesperada.

Como as versões mais novas coletavam dados de todos os sites, a Socket recomenda tratar como exposto todo site usado enquanto a extensão esteve instalada. Isso significa trocar as senhas digitadas naquele período e sair de todas as sessões, porque cookies, dados guardados no navegador e valores digitados eram coletados em qualquer página, não só na página do banco.

O guia do Banco do Brasil orienta quem acha que caiu em golpe a entrar em contato com o banco pelos canais oficiais ou com o gerente de relacionamento imediatamente. Se o golpe for percebido no momento da execução, com o criminoso com acesso total ao computador, a orientação do banco é desligar o computador da rede e falar com o gerente para bloqueio e troca de todas as senhas.

Antes de apagar tudo, sem atrasar o bloqueio das contas, guarde prova. Fotografe a tela da lista de extensões, anote nome, data de instalação se aparecer, quem ligou, número que ligou, horário, código que foi passado e o que foi digitado. Guarde e-mails, mensagens e registros de ligação. Essa prova ajuda o banco, a polícia e um eventual processo a reconstruir o que aconteceu.

## E se sair dinheiro da conta, quem responde

A resposta depende das provas de cada caso, e nenhum texto geral pode prometer resultado. Mas existe uma base jurídica importante para quem perde dinheiro em fraude bancária. O Código de Defesa do Consumidor, no artigo 14, diz que o fornecedor de serviços responde, independentemente de culpa, pela reparação dos danos causados por defeitos na prestação do serviço e por informações insuficientes ou inadequadas sobre riscos. O mesmo artigo diz que o fornecedor só não responde quando provar que o defeito não existe ou que a culpa foi exclusiva do consumidor ou de terceiro.

O Superior Tribunal de Justiça resume esse entendimento na Súmula 479, segundo a qual as instituições financeiras respondem objetivamente pelos danos gerados por fortuito interno relativo a fraudes e delitos praticados por terceiros no âmbito de operações bancárias. Em linguagem simples, fraude feita por terceiro dentro da operação bancária pode ser tratada como risco da atividade do banco, e não como problema só do cliente.

Isso não significa que o banco pague sempre, em qualquer situação. O banco costuma alegar que a senha era pessoal, que a empresa instalou a extensão e que houve descuido de quem operava a conta. A empresa, por outro lado, pode mostrar que o golpe usou tela falsa dentro do site verdadeiro, que a extensão estava na loja oficial imitando o banco, que as operações fugiam do perfil normal da conta e que o banco não bloqueou movimentações estranhas a tempo. O juiz vai pesar essas provas.

Por isso, o registro rápido faz diferença. Avise o banco assim que perceber, peça protocolo, peça bloqueio e análise das transações, guarde extratos de antes e depois, e não apague mensagens nem a lista de extensões sem registrar. Se houver prejuízo e o banco negar a devolução, a empresa pode reclamar nos canais oficiais de atendimento, na ouvidoria, no Banco Central e no Procon, além de avaliar medida judicial com os documentos reunidos. Também é prudente registrar boletim de ocorrência, porque a conduta descrita envolve fraude contra a empresa.

## Como a empresa se protege a partir de agora

A primeira proteção é de processo, não de tecnologia. Defina quem pode instalar qualquer coisa nos computadores que acessam o banco. Se a resposta for ninguém sem autorização registrada, o golpe perde a porta de entrada. Computador que movimenta dinheiro da empresa deve ter poucas extensões, só as conhecidas, revisadas de tempos em tempos por quem cuida da parte técnica.

A segunda proteção é conferir o que já está instalado. Abra a lista de extensões do Firefox nos computadores do financeiro e remova o que ninguém reconhece ou o que tenha nome de diagnóstico, módulo, gestor ou atendimento ligado a banco. Se aparecer identificador terminado em arroba bb.com.br, trate como suspeito e siga o passo a passo de troca de senhas em aparelho limpo e aviso ao banco.

A terceira proteção é separar canais. Ligação, e-mail, SMS e WhatsApp que chegam sem você ter pedido não são canal para resolver problema de acesso. Desligue, respire e ligue você para o número que já conhece, do cartão, do contrato ou do site oficial digitado por você. Pressa e ameaça de bloqueio são parte do roteiro do golpe, como o próprio Banco do Brasil descreve no guia para empresas.

No fim, este caso junta três lições em uma história só. Loja oficial não é garantia absoluta. Tela igual à do banco, dentro do site do banco, pode ser falsa quando uma extensão maliciosa está instalada. E suporte que manda instalar extensão é golpe, porque o próprio Banco do Brasil afirma que nunca faz esse pedido. Quem guarda essas três frases protege a conta da empresa.

*Este texto tem caráter informativo e não substitui a análise do caso concreto por profissional habilitado. Os fatos sobre as extensões foram reunidos a partir do relatório da Socket e do guia oficial do Banco do Brasil citados ao final, e a responsabilidade por eventual prejuízo depende das provas de cada caso.*

## Fontes

- Socket, 19 Malicious Firefox Add-ons Steal Banking Credentials From Banco do Brasil Corporate Customers, 14/12/2026: https://socket.dev/blog/malicious-firefox-add-ons-banco-do-brasil
- Banco do Brasil, Como as empresas podem se prevenir de golpes, guia oficial para empresas: https://blog.bb.com.br/como-as-empresas-podem-se-prevenir-de-golpes/
- Lei nº 8.078, de 11 de setembro de 1990, Código de Defesa do Consumidor, art. 14, texto oficial no Planalto: https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm
- Superior Tribunal de Justiça, Súmula 479, responsabilidade objetiva das instituições financeiras por fraudes de terceiros em operações bancárias: https://arquivocidadao.stj.jus.br/index.php/sumula-479?sf_culture=en&sort=date&sortDir=asc&listLimit=100
`;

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
