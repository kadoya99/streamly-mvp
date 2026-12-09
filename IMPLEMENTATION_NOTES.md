# Notas de implementação

## Arquivos da rodada

- `public/index.html`: avatar no cabeçalho usando `safeUrl`, com inicial quando não há foto; atribuição discreta “Dados: Streaming Availability”. Arquivo formatado com Prettier 3 (npx, sem instalar no projeto).
- `lib.js` (backdrop), `lib.test.js`, `server.js` (`order_by popularity_1week`), `docs/espec-tecnica.md` e `STREAMING_UX_SPEC.md`: contexto e alterações anteriores consideradas nesta rodada.

## Decisões e validação

O avatar do cabeçalho segue os dados da conta Google e permanece no cabeçalho móvel junto à busca. O rodapé mantém apenas a atribuição exigida pela API. Executado `npm.cmd test`: 13/13. Testado também no navegador com login simulado: banner, 3 fileiras, abas, Perfil, título, registro de clique e celular, sem erro no console.

Validação manual: (1) entrar e confirmar banner e três fileiras; (2) navegar pelas abas e testar gêneros; (3) buscar um título, um termo sem resultados e limpar; (4) abrir título, acionar serviço e confirmar nova aba/clique; (5) salvar/remover Quero ver e Já vi com nota; (6) marcar vários serviços e confirmar filtro no Início; (7) importar `watchlist.csv` e abrir item inexistente; (8) conferir 360px, 768px, 1440px e teclado; (9) testes automatizados via `npm.cmd test`.

## Fora do escopo

Reprodutor, continuar assistindo, vários perfis, configurações e busca ao digitar.

## Rodada de 09/12

- Escopo alterado a pedido do dono: `docs/escopo.md` 4.1 (Google, e-mail/senha e entrar sem conta) e 4.10 (sugestão pelo gênero favorito). `docs/espec-tecnica.md`, `STREAMING_UX_SPEC.md` e `README.md` acompanham.
- `lib.js` + `lib.test.js` (TDD, teste falhou antes): `authError(code)` traduz erros do Firebase Auth; `favoriteGenre(jaVi)` acha o gênero mais frequente entre "Já vi" com nota 7+; `isCursor(v)` valida o cursor de paginação.
- `server.js`: `/api/discover` aceita `cursor` e responde `{ items, nextCursor }`.
- `public/index.html`: tela de entrada com 3 opções; modo sem conta (login anônimo; não grava perfil; clique continua contando; listas, nota, serviços e importação pedem conta); "Carregar mais" nas grades (1 consulta por clique); aba "Animes e Desenhos" ("Animações" no celular); fileira "Porque você curte <gênero>"; itens salvos guardam gêneros.
- Testado: `npm test` 19/19; no navegador com login simulado (com conta e sem conta): fileiras, paginação 20 → 40 sem repetir, aviso de conta, clique gravado sem conta, nenhuma gravação de perfil sem conta, sem erro no console.
- Para funcionar de verdade: ativar E-mail/senha e Anônimo em Authentication > Sign-in method no console do Firebase.
- Limitações: nomes de gênero vêm em inglês da API ("Porque você curte Drama", "Comedy"); itens salvos antes de 09/12 não têm gênero e não contam para a sugestão; sem recuperação de senha.
- `/api/discover` aceita `order=rating` (validado por `isOrder` em `lib.js`); a grade das abas Filmes e Séries com gênero escolhido pede `order=rating` (maior nota primeiro); Início e "Todos" seguem por popularidade da semana.

## Rodada de 09/12 (madrugada)

- Paleta do site inteiro trocada pelas cores do portfólio do dono: fundo `#07060b`, destaque `#c084fc`, botões em degradê roxo → fúcsia (tons `#9333ea → #c026d3`, um degrau mais escuros que os do portfólio para o texto branco ter contraste AA).
- Login refeito: fundo com shader WebGL (para fora da tela e com `prefers-reduced-motion`), três painéis que expandem (Google, E-mail, Sem conta) e luz que segue o mouse em cada painel.
- Grade com gênero escolhido vem ordenada pela nota, da maior para a menor (`order=rating`; servidor e `isOrder` feitos na sessão "ordenar por nota").
- A primeira rodada do login gravou o arquivo sem acentos (queda de energia no meio); acentos e símbolos foram recuperados a partir da cópia anterior. Conferido: nenhum caractere quebrado.
- Testado: `npm test` 20/20; login no navegador (painéis, formulário de criar conta cabe sem rolagem); com login simulado: paleta nova, Action ordenado por nota (8.4, 8, 8, 7.9…), sem erro no console.
