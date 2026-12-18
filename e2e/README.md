# Testes de ponta a ponta

Playwright usando o app como uma pessoa usa, só em `localhost`. Não faz parte da entrega.

Precisa de JDK 21 e Node 24, com as dependências do frontend já instaladas (`npm ci` em `frontend/`).

```bash
npm ci
npm run browsers
npm test
```

Os testes sobem o backend e o frontend sozinhos e param os dois no fim. O backend precisa de um Oracle local descartável no ar (`docker compose up -d --wait` em `backend`) e das variáveis `ORACLE_URL` (com `localhost`), `ORACLE_USER` e `ORACLE_PASSWORD` no terminal que roda os testes, mais `E2E_ORACLE_DESCARTAVEL=sim`, que confirma que o banco pode receber o seed e ser alterado. Sem isso, ou com um Oracle que não seja de `localhost`, os testes recusam rodar. O backend de teste sobe com um ambiente montado do zero (`backend.mjs`), então configuração de datasource ou de pool herdada do terminal não chega a ele. O perfil `dev` carrega os usuários de teste num banco vazio. Cada teste desfaz o que grava. Se as portas 8080 ou 5173 estiverem ocupadas, use `E2E_API_PORT` e `E2E_WEB_PORT`. O Edge entra na rodada quando está instalado. `CAPTURAS=<pasta> npm test` grava também as capturas das telas.

## Conferência manual

1. Entre com `admin@fintech.com` e confira o painel.
2. Crie uma despesa, edite o valor e exclua.
3. Pare o backend e abra outra página: deve aparecer o erro com "Tentar de novo".
4. Estreite a janela até o tamanho de um celular e use o menu.
5. Percorra uma tela só com Tab, Enter e Esc.
