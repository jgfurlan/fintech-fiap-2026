# Testes de ponta a ponta

Playwright usando o app como uma pessoa usa, só em `localhost`. Não faz parte da entrega.

Precisa de JDK 21 e Node 24, com as dependências do frontend já instaladas (`npm ci` em `frontend/`).

```bash
npm ci
npm run browsers
npm test
```

Os testes sobem o backend e o frontend sozinhos e param os dois no fim. O backend precisa de um Oracle local descartável no ar (`docker compose up -d --wait` em `backend`) e das variáveis `ORACLE_URL` (com `localhost`), `ORACLE_USER` e `ORACLE_PASSWORD` no terminal que roda os testes, mais `E2E_ORACLE_DESCARTAVEL=sim`, que confirma que o banco pode receber o seed e ser alterado. Sem isso, ou com um Oracle que não seja de `localhost`, os testes recusam rodar. O backend de teste sobe com um ambiente montado do zero (`backend.mjs`), então configuração de datasource ou de pool herdada do terminal não chega a ele. O perfil `dev` carrega os usuários de teste num banco vazio. Cada teste desfaz o que grava, menos os cadastros (veja abaixo). O backend de teste ganha `FINTECH_ORIGEM_DO_FRONT` apontando para o front dos testes e grava o log em `e2e/backend.log`; o teste de relembrar senha lê o link dali. Os cadastros dos testes ficam no banco: recrie o Oracle descartável de vez em quando. Se as portas 8080 ou 5173 estiverem ocupadas, use `E2E_API_PORT` e `E2E_WEB_PORT`. O Edge entra na rodada quando está instalado. `CAPTURAS=<pasta> npm test` grava também as capturas das telas. `DEMO_VIDEO=<pasta> npm test -- demo-video` grava o vídeo de login e de um gasto (webm); o GIF do README sai dele com ffmpeg.

## Rodada na Oracle da FIAP

`npm run test:fiap` roda só `tests/login-e-inicio.spec.ts` (3 testes de login e Início, em `playwright.fiap.config.ts`) contra a Oracle da FIAP, depois de criar o schema com `backend/db/fiap/aplicar.sql`. Exige `ORACLE_URL` apontando para `oracle.fiap.com.br:1521`, `ORACLE_USER`, `ORACLE_PASSWORD` e `E2E_ORACLE_FIAP=sim`; com outro destino recusa rodar. O backend de teste escuta só em `127.0.0.1` e carrega o seed (só nas tabelas `T_FIN_*`). Ficam de fora os testes que criam conta ou gravam lançamento, então a rodada não deixa dados além do seed.

## Conferência manual

1. Crie uma conta em Criar conta, saia e entre de novo; um e-mail ou senha errados mostram a mesma mensagem.
2. Em Perfil, altere a senha (atual, nova e confirmação) e entre com a nova.
3. Em Esqueci minha senha, peça o link, copie-o do log do backend e troque a senha; abrir o mesmo link outra vez deve falhar.
4. Com duas contas, uma não vê os lançamentos da outra.
5. Entre com `admin@fintech.com` e confira no Início: recebimentos, gastos, saldo, último gasto e total investido.
6. Em Receitas, Gastos, Investimentos e Objetivos, crie um registro, edite o valor e exclua.
7. Em Perfil, salve a data de nascimento e o gênero e recarregue a página.
8. Pare o backend e abra outra página: deve aparecer o erro com "Tentar de novo".
9. Estreite a janela até o tamanho de um celular e use o menu.
10. Percorra uma tela só com Tab, Enter e Esc.
