# Redesenho do front do Streamly (09/12)

Referência de padrão (sem copiar tela, marca ou texto): Stremio para a navegação e as fileiras, JustWatch para a busca e os filtros, Letterboxd para as listas.

## O que pode mudar
- Só `public/index.html`: CSS, HTML de dentro de `#app` e o JS de apresentação.
- Cópia de antes: `Documents\streamly-mvp-backups\index.pre-redesign-110057.html`.

## O que não muda
- `server.js`, `lib.js`, `firestore.rules`, `scripts/`, testes, `.env`.
- Chamadas `/api/services`, `/api/genres`, `/api/search`, `/api/discover`, `/api/title/:id`, junto com os parâmetros e o formato da resposta.
- Firebase: imports, `onAuthStateChanged`, `saveProfile`/`userRef`, `toggleWant`, o registro de cliques em `clicks` e a importação do Letterboxd.
- A tela `#login` com o cadastro (`#signupScreen`), o shader e o `setLoginMode`. Outra sessão cuida dela.
- `fetchShelf` e o `shelfCache`, porque a cota é de 1.000 consultas por mês. Nenhuma chamada nova à API.

## Problemas encontrados
1. O topo da Home é o "palco Vertex": canvas de 1172×657 escalado por JS, coordenadas absolutas, estrelas em box-shadow, anel 3D com 37 cards e um mock de navegador com busca própria. Tudo isso vive em `.vx-stage`, `seedStars`, `buildRing`, `startRingLoop`, `tickRing`, `runTypeFit`, `fit`, `startStageEntrance`, `submitStageSearch`, nos listeners de resize e no bloco CSS `/* Vertex shell */`. O `runTypeFit` estica e espreme o título com `scaleX`.
2. O destaque (`bannerMarkup`) entra no mock `#featurePage`, enquanto `#bannerMount` fica escondido com `display:none`.
3. No celular a navegação fica num burger com menu suspenso. Não existe barra fixa.
4. O CSS tem camadas sobrepostas: a base roxa, o "Vertex shell" ciano e overrides com `!important`. A cor de destaque muda de uma tela para outra.
5. Texto com acento quebrado: "t?tulo" em `renderHome` e "vers?o" em `renderProfile`.

## Proposta
- **Casca:** barra lateral de ícones fixa no desktop (Início, Filmes, Séries, Animes, Minha lista, Perfil) e barra inferior com as mesmas entradas no celular (≤ 760px). Busca sempre visível no topo. Os itens saem do `navItems` que já existe. O burger e o `closeMenu` são removidos juntos.
- **Início:** destaque grande com o backdrop em `#bannerMount`, usando o `bannerMarkup`/`bindBanner` que já existem, e as fileiras horizontais (`shelfMarkup`) com rolagem por toque e scroll-snap.
- **Filmes / Séries / Animes:** título, chips de gênero com rolagem horizontal no celular, o aviso "só meus streamings" e uma grade responsiva com `auto-fill`. O "Carregar mais" fica como está.
- **Busca:** mesma grade, com o termo no título e uma mensagem clara quando não há resultado.
- **Detalhe:** backdrop no topo, pôster, metadados e "Onde assistir" separado em assinatura/aluguel/compra, com o que `renderDetail` já monta. O botão Voltar continua.
- **Minha lista:** duas abas, "Quero ver" e "Já vi", com a mesma grade de pôsteres.
- **Perfil:** cartões para Meus streamings, o filtro, a importação do Letterboxd e Sair.
- **Visual:** um só tema escuro com um tom de destaque, tipografia sem `scaleX`, foco visível, respeito a `prefers-reduced-motion` e nenhuma rolagem horizontal entre 320px e 1440px.

## Riscos
- Outras sessões editam o mesmo arquivo. Antes de começar, a sessão principal precisa confirmar que ele está livre.
- Ao remover o palco, `renderHome` ainda chama `buildRing`, `runTypeFit` e `startStageEntrance`, e os ids `featurePage`, `exploreButton`, `stage*` e `ring` são usados em listeners soltos. Tudo isso tem que sair junto, senão a Home quebra com `null`.
- `profileButton.onclick` é redefinido em `renderHeaderProfile`, e o anônimo vê "Criar conta". Esse comportamento precisa continuar.
- Os testes (`npm.cmd test`) não cobrem o HTML. A verificação do front é manual, no navegador, em 375px e 1280px.

## Limitações (registrar, não inventar)
- O app não toca vídeo. "Assistir" abre o serviço oficial.
- Cada conta tem um perfil só. Não existe "Continuar assistindo" nem progresso.
- Animes = séries do gênero animação (o mesmo filtro da API).
- Os filtros são só o gênero e "só meus streamings". Não há filtro por ano, nota ou serviço avulso, porque a API do front não expõe isso.
- A ordem por nota só vale quando há um gênero escolhido.
