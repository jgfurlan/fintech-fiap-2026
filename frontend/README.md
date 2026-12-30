# Frontend

SPA em React 19 com TypeScript estrito, Vite, React Router e Tailwind CSS 4. O visual segue o mock da pasta `assets/` do repositório (ela não vai no ZIP da entrega).

```bash
npm ci
npm run dev
```

Abra <http://localhost:5173> com o backend no ar. O Vite repassa `/api` para `http://localhost:8080`; a variável `API_TARGET` muda o destino.

| Comando | O que faz |
|---|---|
| `npm run typecheck` | confere os tipos |
| `npm run lint` | ESLint |
| `npm run build` | confere os tipos e gera `dist/` |

## Onde fica cada coisa

```
src/pages/       uma tela por arquivo
src/components/  peças usadas por mais de uma tela
src/services/    chamadas à API; falha vira erro na tela
src/auth/        usuário da sessão
src/index.css    cores do tema (Tailwind)
```
