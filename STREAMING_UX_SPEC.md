# Streamly: especificação de UX de streaming

Etapa 1 do roteiro (auditoria e especificação). Base: `docs/escopo.md` e `docs/espec-tecnica.md`, que continuam valendo. Este documento só organiza a tela; não acrescenta funcionalidade fora do escopo aprovado.

## Contexto

- **Produto:** Streamly. Site que mostra em qual streaming está cada filme ou série no Brasil. Não toca vídeo: o botão "Assistir" abre o serviço oficial em nova aba.
- **Público:** pessoas que assinam um ou mais streamings e querem achar o que ver sem procurar serviço por serviço.
- **Plataforma:** web, computador primeiro (escopo, seção 1), funcionando também no celular.
- **Referência "HDO":** não identificada. Não presumi qual serviço é; usei padrões públicos genéricos de apps de streaming (abas no topo, banner de destaque, fileiras horizontais, lista pessoal, página de perfil). Nenhuma marca, texto, arte ou layout exato foi copiado.
- **Restrições:** entrega 10/12/2026 20h50; sem framework (HTML + ES module); API Streaming Availability com 1.000 consultas/mês e cache de 6 h no servidor; textos da API só em inglês; login com Google, e-mail/senha ou sem conta (anônimo).

## Stack e fluxos atuais

| Peça | Arquivo | Papel |
|---|---|---|
| Servidor | `server.js` | Express; serve `public/`; proxy da API com chave no `.env` |
| Lógica pura | `lib.js` (+ `lib.test.js`, `export.test.js`) | `toCard` (com `backdrop`), `whereToWatch`, `apiError`, Letterboxd, CSV, validadores. `npm test` = `node --test` |
| Tela | `public/index.html` | Firebase Auth (Google) e Firestore pelo CDN 10.12.2 |
| Banco | `firestore.rules` | `users/{uid}` só do dono; `clicks` só criação, sem uid |
| Exportação | `scripts/export-csv.js` | CSV anônimo para a apresentação |

Rotas: `GET /api/services`, `/api/genres`, `/api/search?q=&type=`, `/api/discover?type=&genre=&catalogs=` (ordenado por popularidade da semana), `/api/title/:id`.

## Dados disponíveis e ausentes

| Existe | Não existe (não inventar) |
|---|---|
| título, tipo, ano, sinopse (inglês), gêneros, nota média 0–10, duração, capa vertical, imagem horizontal (`backdrop`) | classificação etária, elenco, trailer, temporadas/episódios |
| onde assistir no BR: assinatura, aluguel, compra, preço, logo e link do serviço | progresso de reprodução, histórico real de visualização |
| conta Google: `uid`, `displayName`, `photoURL`, `email` (só exibidos) | vários perfis por conta, perfil infantil, controle parental |
| Firestore: serviços marcados, Quero ver, Já vi com nota, importações | idioma, notificações, preferências de reprodução |

## Itens do roteiro que ficam fora (e por quê)

- **Reprodutor:** o Streamly não toca vídeo. A ação primária é "Assistir" no serviço oficial.
- **Continuar assistindo:** não há progresso real. Uma fileira assim seria dado falso.
- **Vários perfis por conta / infantil:** fora do escopo; cada conta Google é um perfil. A tela mostra qual conta está ativa (avatar e nome).
- **Configurações de idioma, notificação, reprodução:** não existem no produto; a página de Perfil mostra só o que funciona.
- **Busca enquanto digita:** cada busca gasta 1 consulta da cota; busca só ao enviar (Enter ou lupa).

## Mapa de navegação

```
Login (Google) ─► Início ─┬─ Filmes ─┐
                          ├─ Séries ─┼─► Título ─► serviço oficial (nova aba)
                          ├─ Animes ─┤
                          ├─ Busca ──┘
                          ├─ Minha lista ─► Título
                          └─ Perfil (avatar)
```

Jornada mais curta: entrar → (1ª vez) marcar streamings no Perfil → Início já filtrado → abrir título → "Assistir".

## Telas e comportamento

1. **Login:** tela cheia, nome streamly, três opções: "Entrar com Google", formulário de e-mail e senha com abas "Entrar" / "Criar conta", e "Entrar sem conta". Sem cabeçalho. Sem conta: abas e busca funcionam; no lugar do avatar aparece "Criar conta"; Minha lista, Perfil, "Quero ver", "Já vi" e serviços mostram um aviso com botão para criar conta.
2. **Cabeçalho:** fixo; transparente sobre o banner e sólido ao rolar. Abas Início, Filmes, Séries, Animes e Desenhos (no celular: Animações), Minha lista (aba ativa sublinhada em teal). Busca compacta com lupa. Avatar da conta abre o Perfil. Abaixo de 760px as abas viram barra inferior com ícone e rótulo.
3. **Início:** banner de largura total com o título mais popular da semana (nos streamings da pessoa quando o filtro está ligado; senão no Brasil) com backdrop, ano, tipo, nota se houver, logos de onde assistir, sinopse curta, "Ver detalhes" e "Quero ver". Abaixo, com conta e um gênero favorito (escopo 4.10), a fileira "Porque você curte <gênero>"; depois Filmes em alta, Séries em alta e Animes e Desenhos (gênero animation, séries), cada uma com "Ver tudo".
4. **Filmes / Séries / Animes e Desenhos:** grade de capas, chips de gênero (exceto Animes e Desenhos), aviso do filtro de streamings com atalho para alternar, botão "Carregar mais" enquanto o catálogo tiver próxima página (1 consulta por clique, nunca automático).
5. **Busca:** "Resultados para “x”" em grade; "×" limpa e volta à aba anterior; sem resultado mostra mensagem.
6. **Título:** backdrop no topo, capa, tipo, ano, duração, nota, gêneros, sinopse; "Onde assistir no Brasil" em Assinatura / Aluguel / Compra com logo, preço e botão Assistir/Alugar/Comprar (grava o clique); "Quero ver" / "Remover de Quero ver"; "Já vi" com nota 1–10; "← Voltar".
7. **Minha lista:** fileiras Quero ver e Já vi com capas, nota pessoal e "Remover".
8. **Perfil:** avatar, nome e e-mail da conta Google (não gravados no banco), contadores das listas, **Meus streamings** (grade com logo e nome, vários marcados), interruptor "Mostrar só o que está nos meus streamings", importação do Letterboxd, "Sair".

## Regra do filtro de streamings

Com algum streaming marcado, a tela inteira já vem filtrada (decisão do dono em 08/12). Marcar o 1º serviço liga o filtro; desmarcar o último desliga; o interruptor do Perfil e o atalho das abas alternam. Discover recebe `catalogs`; a busca filtra no cliente.

## Componentes e estados

- **Cartão de capa:** capa 2:3, selo com logo do 1º serviço de assinatura (prioriza os da pessoa) ou "Aluguel"; título e "ano · ★ nota". Sem capa: bloco com o título.
- **Fileira:** título, "Ver tudo", setas no desktop, rolagem por toque e teclado.
- **Estados:** skeleton ao carregar (`aria-busy`); erro com a mensagem do servidor ("Catálogo fora do ar no momento. Tente mais tarde.", "Filme não encontrado (404)"); vazio com texto; cada fileira falha sozinha.

## Direção visual

Fundo `#0c1723`, destaque teal `#63dccb` (aba ativa, botão primário, foco), texto `#edf7f6`, secundário `#a9bac3`. system-ui, títulos 700. Espaçamento em múltiplos de 4px. Margens 4vw, conteúdo sem caixas em volta. Logos de serviço sempre sobre fundo claro `#e9f3f2`. Sem roxo, sem sombra pesada.

## Prioridade

1. **Essencial (entrega 10/12):** tudo acima.
2. **Depois:** paginação "carregar mais" nas grades (custa cota), ordenação por nota, desfazer remoção com aviso temporário.

## Riscos

- **Cota:** cada aba/gênero/fileira nova = 1 consulta. Cache em memória no cliente + 6 h no servidor.
- **Regressão:** gravação de clique, importação Letterboxd, nota 1–10, "Já vi" tirando de "Quero ver".
- **Bug conhecido corrigido:** `$()` é `getElementById`; usar com seletor CSS quebrou a tela inicial na versão anterior.
- **Acessibilidade:** foco visível, nomes acessíveis em ícones (lupa, setas, avatar, barra inferior), contraste AA, `prefers-reduced-motion`.

## Critérios de aceite

1. Depois do login aparecem banner e 3 fileiras com capas, sem erro no console.
2. A aba ativa fica marcada; Filmes, Séries e Animes mostram grade e, nas duas primeiras, filtros de gênero funcionando.
3. Busca por nome mostra resultados; sem resultado mostra mensagem; "×" volta.
4. Abrir um título mostra onde assistir; "Assistir" abre o serviço em nova aba e grava o clique.
5. "Quero ver" e "Já vi" (com nota) salvam e aparecem em Minha lista; "Remover" tira.
6. No Perfil a pessoa vê a conta ativa, marca vários streamings e o Início passa a mostrar só o que está neles.
7. Importar `watchlist.csv` adiciona os nomes a Quero ver; abrir um que não existe mostra "Filme não encontrado (404)".
8. Funciona em 360px, 768px e 1440px; navegável por teclado.
9. `npm test` passa.
