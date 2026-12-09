# Streamly — escopo do MVP

## 1. Objetivo do MVP

Permitir que uma pessoa encontre filmes e séries, veja onde estão disponíveis no Brasil e abra o título no serviço oficial. A pessoa também poderá filtrar resultados pelos serviços que assina, guardar títulos em sua conta e importar nomes de uma lista exportada do Letterboxd.

O MVP será um site usado no navegador de um computador.

## 2. Usuário e problema

O Streamly atende pessoas que assinam serviços de streaming e querem encontrar o que assistir sem procurar título por título em cada serviço.

No teste do protótipo, algumas pessoas tiveram dificuldade para encontrar a seleção de serviços ou marcar mais de um serviço. Também houve resultados sem indicação de onde assistir. O MVP deve tornar a seleção de serviços visível e informar a disponibilidade em cada resultado.

## 3. Fluxos principais

1. **Entrar e configurar serviços:** a pessoa entra com Google, cria uma conta com e-mail e senha (ou entra com ela) ou segue sem conta. Com conta, abre a seleção de serviços e marca todos os que assina.
2. **Buscar um título:** a pessoa pesquisa pelo nome, aplica filtros e consulta a disponibilidade no Brasil.
3. **Consultar um resultado:** a pessoa abre o título, vê onde assistir e, quando houver uma opção, segue para o serviço oficial. Também pode registrar uma nota pessoal e adicionar o título a “Quero ver”.
4. **Organizar “Quero ver”:** a pessoa abre sua lista, salva na conta e consulta títulos nela.
5. **Importar uma lista:** a pessoa envia o arquivo `watchlist.csv` exportado do Letterboxd. Os nomes e anos da lista são importados como estão; o título só é procurado no catálogo, com a disponibilidade, quando ela abre cada um.

## 4. Funcionalidades incluídas

### 4.1 Conta e acesso

- **Necessidade:** manter serviços marcados, lista e demais dados pessoais associados à pessoa.
- **Quem usa:** toda pessoa que usa o MVP.
- **Comportamento esperado:** a tela de entrada oferece três opções: entrar com Google; criar conta ou entrar com e-mail e senha; entrar sem conta. Sem conta, a pessoa busca, filtra por gênero e tipo, vê onde assistir e abre o serviço oficial, mas não marca serviços, não salva em “Quero ver” ou “Já vi”, não dá nota e não importa listas; essas opções pedem que ela crie uma conta ou entre. O clique em “assistir” de quem está sem conta também entra na contagem (login anônimo do Firebase, sem dado pessoal).
- **O que fica fora:** recuperação de senha por e-mail, troca de senha e verificação de e-mail; outros provedores de login.
- **Dúvidas:** nenhuma decisão pendente registrada para esta funcionalidade (alterado em 09/12).
- **Critérios de aceite observáveis:** a pessoa consegue entrar com Google, criar conta com e-mail e senha e entrar com ela depois, ou seguir sem conta; sem conta, as funções de lista, nota, serviços e importação não ficam disponíveis e a tela indica como criar conta.

### 4.2 Seleção dos serviços assinados

- **Necessidade:** ajudar a pessoa a encontrar títulos incluídos nos serviços que assina.
- **Quem usa:** pessoas que têm um ou mais serviços de streaming.
- **Comportamento esperado:** permitir marcar vários serviços e apresentar essa seleção de forma bem visível. A seleção é usada pelo filtro “só nos meus streamings”.
- **O que fica fora:** recomendações de assinatura ou compra de serviços.
- **Dúvidas:** nenhuma decisão pendente registrada para esta funcionalidade.
- **Critérios de aceite observáveis:** a pessoa consegue marcar mais de um serviço; os serviços marcados ficam visíveis; o filtro por serviços próprios usa essa seleção.

### 4.3 Busca e filtros

- **Necessidade:** encontrar um título e reduzir os resultados às preferências da pessoa.
- **Quem usa:** pessoas que procuram um filme ou uma série.
- **Comportamento esperado:** permitir buscar pelo nome e filtrar por gênero, filme ou série e “só nos meus streamings”.
- **O que fica fora:** filtros ou formas de busca além dos definidos neste escopo.
- **Dúvidas:** nenhuma decisão pendente registrada para esta funcionalidade.
- **Critérios de aceite observáveis:** a pessoa consegue buscar um título e aplicar cada um dos filtros definidos; os resultados respeitam os filtros selecionados.

### 4.4 Disponibilidade e acesso ao serviço oficial

- **Necessidade:** saber onde assistir a um título no Brasil e chegar ao serviço correspondente.
- **Quem usa:** pessoas que consultam resultados de busca ou títulos importados.
- **Comportamento esperado:** consultar os dados de uma API de catálogo com plano grátis limitado a 1.000 consultas por mês. Cada resultado informa se o título está incluído em uma assinatura, disponível para aluguel ou compra, ou “não disponível no Brasil”. O botão “assistir” abre o título no serviço oficial.
- **O que fica fora:** direcionamento por um site concorrente.
- **Dúvidas:** o que mostrar ou fazer quando a cota mensal de consultas se esgotar está pendente.
- **Critérios de aceite observáveis:** todo resultado informa uma das situações de disponibilidade definidas; quando houver opção de assistir, o botão leva ao serviço oficial.

### 4.5 Nota pessoal

- **Necessidade:** permitir que a pessoa registre sua avaliação de um filme.
- **Quem usa:** pessoas que querem guardar uma nota para si.
- **Comportamento esperado:** permitir registrar uma nota pessoal associada ao título.
- **O que fica fora:** notas públicas, avaliações de outras pessoas e funções de comunidade.
- **Dúvidas:** nenhuma decisão pendente registrada para esta funcionalidade.
- **Critérios de aceite observáveis:** a pessoa consegue registrar e consultar sua própria nota; a nota não é apresentada como avaliação comunitária.

### 4.6 Lista pessoal “Quero ver”

- **Necessidade:** guardar títulos que a pessoa pretende assistir.
- **Quem usa:** pessoas que querem organizar títulos para ver depois.
- **Comportamento esperado:** permitir adicionar títulos à lista “Quero ver”, que fica salva na conta.
- **O que fica fora:** progresso de reprodução e funções de comunidade.
- **Dúvidas:** nenhuma. "Quero ver" e "Já vi" são listas separadas; marcar "Já vi" tira o título de "Quero ver".
- **Critérios de aceite observáveis:** a pessoa consegue adicionar um título a “Quero ver” e encontrá-lo novamente na lista associada à sua conta.

### 4.7 Importação da lista do Letterboxd

- **Necessidade:** trazer para o Streamly títulos que a pessoa já guardou no Letterboxd.
- **Quem usa:** pessoas que exportaram sua lista do Letterboxd.
- **Comportamento esperado:** permitir enviar o arquivo `watchlist.csv` exportado do Letterboxd. Importar somente os nomes; consultar onde assistir quando a pessoa abrir cada título.
- **O que fica fora:** integração automática com o Letterboxd e consulta de disponibilidade durante a importação.
- **Dúvidas:** está pendente o que mostrar quando um título importado, ao ser aberto, não for encontrado no catálogo.
- **Critérios de aceite observáveis:** a pessoa consegue enviar o arquivo; todos os nomes do arquivo aparecem na lista; abrir um título importado consulta o catálogo e mostra a disponibilidade.

### 4.8 Contagem de cliques em "assistir"

- **Necessidade:** saber se as pessoas usam o botão "assistir", que é o número que o plano usa no próximo passo.
- **Quem usa:** o grupo, ao olhar o resultado do teste.
- **Comportamento esperado:** cada clique em "assistir" soma 1 na contagem do serviço e do título clicados. O grupo consegue ver o total e o total por serviço.
- **O que fica fora:** guardar quem clicou, rastrear a pessoa ou saber se ela assinou o serviço depois.
- **Dúvidas:** nenhuma; o grupo vê os números no painel do banco de dados.
- **Critérios de aceite observáveis:** depois de clicar em "assistir" duas vezes em serviços diferentes, a contagem mostra 2 no total e 1 para cada serviço; nenhum dado da pessoa aparece na contagem.

### 4.9 Exportar os dados de uso em CSV

- **Necessidade:** o grupo estudar como o Streamly foi usado (planilha para o trabalho e para o próximo teste).
- **Quem usa:** o grupo.
- **Comportamento esperado:** um comando gera arquivos CSV que abrem no Excel ou no Google Planilhas: cliques em "assistir" (data, título, serviço), títulos em "Quero ver" e "Já vi", notas pessoais, serviços marcados e importações do Letterboxd. Cada pessoa aparece só como um código (ex.: U1, U2), sem nome nem e-mail.
- **O que fica fora:** planilha que atualiza sozinha; gráficos; e-mail ou nome de quem usou.
- **Dúvidas:** nenhuma.
- **Critérios de aceite observáveis:** depois de um uso de teste, rodar o comando gera os CSVs; eles abrem no Excel com acentos corretos; nenhum e-mail ou nome aparece em nenhum arquivo.

### 4.10 Sugestão pelo gênero favorito (incluída em 09/12)

- **Necessidade:** mostrar no início algo próximo do gosto da pessoa sem ela precisar buscar.
- **Quem usa:** pessoas com conta que marcaram títulos como "Já vi" com nota.
- **Comportamento esperado:** no Início aparece a fileira "Porque você curte <gênero>", com os títulos mais populares da semana desse gênero (respeitando o filtro de streamings). O gênero é o que mais aparece entre os títulos de "Já vi" com nota 7 ou mais; empate fica com o que apareceu primeiro. Custa 1 consulta ao catálogo, com cache.
- **O que fica fora:** comparar gosto entre pessoas, recomendação por histórico de cliques, aprendizado de máquina, sugestão para quem está sem conta.
- **Dúvidas:** nenhuma.
- **Critérios de aceite observáveis:** depois de marcar como "Já vi" com nota 7 ou mais títulos de um mesmo gênero, a fileira aparece com esse gênero; sem nenhum "Já vi" com nota 7 ou mais, a fileira não aparece. Títulos salvos antes de 09/12 não guardavam gênero e não contam.

## 5. Adiadas ou excluídas

Não fazem parte do MVP:

- Assistente; no protótipo, ele era simulado.
- Progresso de “continuar assistindo”.
- Match de gosto entre pessoas e comunidade (a sugestão simples pelo gênero favorito entrou no item 4.10).
- Premium, qualquer pagamento e anúncios.
- Aplicativo de celular e Smart TV.

**Ideias futuras:** match de gosto sem chat; premium com match, alertas, menor custo e visão de gastos; um botão “Quero o Premium” que apenas conte interessados, ainda não aprovado; aplicativo de celular ou PWA; Smart TV.

## 6. Regras de negócio confirmadas

- O login é com Google ou com e-mail e senha. Também é possível usar sem conta, só para consultar onde assistir; listas, nota, serviços marcados e importação exigem conta.
- O MVP é um site para navegador de computador. Celular e Smart TV ficam para depois; o site não deve impedir esse caminho futuro.
- A consulta de disponibilidade usa uma API de catálogo com plano grátis de 1.000 consultas por mês. Esse limite é real.
- O botão “assistir” deve abrir o título no serviço oficial.
- Resultados devem informar se o título está incluído em uma assinatura, disponível para aluguel ou compra, ou não disponível no Brasil.
- A importação do Letterboxd aceita o arquivo exportado `watchlist.csv`; só os nomes são importados. A disponibilidade é consultada ao abrir o título.
- A nota é pessoal.
- A pessoa pode marcar vários serviços de streaming.
- A lista “Quero ver” é salva na conta.
- Cliques em "assistir" são contados sem guardar quem clicou.
- Os dados de uso saem em CSV sem nome nem e-mail; cada pessoa vira um código.

## 7. Estados vazios, erros e casos de borda

- **Nenhum serviço marcado:** deixar claro que a pessoa pode selecionar mais de um serviço em sua conta.
- **Busca sem resultados:** informar que nenhum título corresponde à busca ou aos filtros selecionados.
- **Título não disponível no Brasil:** mostrar essa situação explicitamente.
- **Cota de consultas esgotada:** mostrar "Catálogo fora do ar no momento. Tente mais tarde."
- **Título importado não encontrado no catálogo:** mostrar "Filme não encontrado (404)".
- **Arquivo inválido ou não aceito:** informar que não foi possível importar o arquivo. O comportamento específico para esses casos ainda precisa ser definido.
- **Lista “Quero ver” vazia:** apresentar o estado sem títulos, sem sugerir conteúdos fora das funções confirmadas.

## 8. Dependências, limitações e contradições com o plano

O funcionamento da consulta de disponibilidade depende da API de catálogo e de sua cota gratuita de 1.000 consultas por mês. A disponibilidade informada também depende dos dados fornecidos pelo catálogo.

O plano contém contradições que devem ser ajustadas depois:

- A tabela do plano lista celular e Smart TV no MVP; ambos ficam para depois.

## 9. Decisões (respondidas em 08/12)

1. Tela do título: nome, capa, sinopse, onde assistir, nota média pública que a API de catálogo trouxer (vem de sites como o IMDb; o Letterboxd não libera nota), nota pessoal, "Quero ver" e "Já vi".
2. Cota de 1.000 consultas esgotada: mostrar "Catálogo fora do ar no momento. Tente mais tarde."
3. Filme importado não encontrado: mostrar "Filme não encontrado (404)".
4. "Quero ver" e "Já vi" são listas separadas. Marcar "Já vi" tira o título de "Quero ver"; a nota pessoal fica junto do "Já vi".
5. Contagem de cliques: o grupo vê os números no painel do próprio banco de dados, sem tela nova no site, e exporta tudo em CSV (item 4.9).

## 10. Critério de conclusão do MVP

O MVP está concluído quando, no site para navegador de computador, uma pessoa consegue entrar com Google ou com e-mail e senha (ou consultar sem conta), marcar vários serviços, buscar e filtrar títulos, consultar a disponibilidade no Brasil e abrir o serviço oficial quando houver uma opção. Também consegue registrar uma nota pessoal, salvar títulos em “Quero ver” na conta e importar o `watchlist.csv` do Letterboxd. Cada clique em "assistir" entra na contagem.

Todos os resultados devem informar onde assistir ou que o título não está disponível no Brasil. As decisões pendentes desta seção de escopo devem ser resolvidas antes de implementar os comportamentos correspondentes.

Escopo aprovado em 08/12/2026.