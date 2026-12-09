# Streamly MVP

Busca filmes e séries e informa onde estão disponíveis no Brasil.

## Rodar o site

1. Configure `SA_KEY` no arquivo `.env` (copie `.env.example`).
2. Execute `npm install` e `npm start`; abra http://localhost:3000.

## Configurar o Firebase

1. No [console do Firebase](https://console.firebase.google.com/), crie um projeto.
2. Em Authentication > Sign-in method, ative Google (com o e-mail de suporte), E-mail/senha e Anônimo.
3. Crie um banco Firestore em modo de produção.
4. Em Configurações do projeto > Geral, registre um app Web e copie a configuração exibida para `public/firebase-config.js`, substituindo os placeholders. Essa configuração web não é um segredo.
5. Publique `firestore.rules` no console do Firestore em Regras (ou pelo Firebase CLI).
6. Em Authentication > Settings > Authorized domains, inclua o domínio onde o Streamly será servido.

## Exportar os dados de uso

Instale dependências com `npm install` e configure `GOOGLE_APPLICATION_CREDENTIALS` apontando para uma credencial de conta de serviço com permissão de leitura no Firestore. Execute `npm run export` para gerar `export/cliques.csv`, `quero_ver.csv`, `ja_vi.csv`, `servicos.csv` e `importacoes.csv`. Os usuários aparecem somente como códigos U1, U2, sem nome ou e-mail.

`npm.cmd test` roda os testes no PowerShell.
