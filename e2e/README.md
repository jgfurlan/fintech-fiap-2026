# Testes de ponta a ponta

Playwright usando o app como uma pessoa usa, só em `localhost`. Não faz parte da entrega.

Precisa de JDK 21 e Node 24, com as dependências do frontend já instaladas (`npm ci` em `frontend/`).

```bash
npm ci
npm run browsers
npm test
```

Os testes sobem o backend e o frontend sozinhos e param os dois no fim. O backend precisa do Oracle local no ar (`docker compose up -d --wait` em `backend`) e das variáveis `ORACLE_URL`, `ORACLE_USER` e `ORACLE_PASSWORD` no terminal que roda os testes; o perfil `dev` carrega os usuários de teste num banco vazio. Cada teste desfaz o que grava. Se as portas 8080 ou 5173 estiverem ocupadas, use `E2E_API_PORT` e `E2E_WEB_PORT`. O Edge entra na rodada quando está instalado. `CAPTURAS=<pasta> npm test` grava também as capturas das telas.

## Conferência manual

1. Entre com `admin@fintech.com` e confira o painel.
2. Crie uma despesa, edite o valor e exclua.
3. Pare o backend e abra outra página: deve aparecer o erro com "Tentar de novo".
4. Estreite a janela até o tamanho de um celular e use o menu.
5. Percorra uma tela só com Tab, Enter e Esc.
