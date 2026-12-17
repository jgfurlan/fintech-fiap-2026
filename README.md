# Fintech FIAP 2026

Aplicação de gestão financeira pessoal: API REST em Spring Boot (Java 21) e SPA em React 19 com Vite e React Router.

> Rode só na sua máquina. O login ainda é simulado e a API não controla quem lê os dados de quem; isso está no plano de migração ([SESSIONS.md](SESSIONS.md)).

## Estrutura

```
backend/    API REST (Spring Boot 3, Maven Wrapper, H2 em memória)
frontend/   SPA (React 19, Vite, React Router)
assets/     Referências visuais (mock de destino do front)
```

## Pré-requisitos

- JDK 21 (Temurin ou OpenJDK)
- Node.js 24 LTS (a versão está em [.nvmrc](.nvmrc))
- Git

O Maven não precisa ser instalado: o projeto traz o Maven Wrapper.

## Como rodar no macOS

Instale as ferramentas uma vez, com o [Homebrew](https://brew.sh):

```bash
brew install openjdk@21 node@24
git clone https://github.com/jgfurlan/fintech-fiap-2026.git
```

Terminal 1, backend:

```bash
cd fintech-fiap-2026/backend
export JAVA_HOME="$(brew --prefix openjdk@21)/libexec/openjdk.jdk/Contents/Home"
./mvnw spring-boot:run
```

Está pronto quando aparecer `Started FintechApplication`.

Terminal 2, frontend:

```bash
cd fintech-fiap-2026/frontend
export PATH="$(brew --prefix node@24)/bin:$PATH"
npm ci
npm run dev
```

Abra <http://localhost:5173>.

## Como rodar no Windows (CMD)

Instale uma vez:

1. [Temurin 21](https://adoptium.net/temurin/releases/?version=21), marcando a opção que define `JAVA_HOME` no instalador.
2. [Node.js 24 LTS](https://nodejs.org/en/download).
3. [Git para Windows](https://git-scm.com/download/win).

Abra um CMD novo e confira: `java -version` deve mostrar 21 e `node -v` deve começar com `v24`.

```bat
git clone https://github.com/jgfurlan/fintech-fiap-2026.git
```

CMD 1, backend:

```bat
cd fintech-fiap-2026\backend
mvnw.cmd spring-boot:run
```

Está pronto quando aparecer `Started FintechApplication`.

CMD 2, frontend:

```bat
cd fintech-fiap-2026\frontend
npm ci
npm run dev
```

Abra <http://localhost:5173>.

## Usuários de teste

Criados a cada início do backend. São dados sintéticos.

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador (com transações de exemplo) | `admin@fintech.com` | `admin123` |
| Aluno | `aluno@example.com` | `fiap2026` |

A tela de login tem botões de acesso rápido para os dois.

## API

Com o backend no ar:

- API: `http://localhost:8080/api` (`auth`, `usuarios`, `categorias`, `transacoes`)
- Swagger UI: <http://localhost:8080/swagger-ui.html>
- Console do H2: <http://localhost:8080/h2-console> (JDBC URL `jdbc:h2:mem:fintechdb`, usuário `sa`, senha em branco)

Os dados do H2 somem quando o backend para. Se o backend estiver fora do ar, o frontend continua funcionando com dados de exemplo guardados no navegador.

## Verificações (as mesmas do CI)

No macOS, na raiz do repositório (os parênteses mantêm o terminal na raiz):

```bash
export JAVA_HOME="$(brew --prefix openjdk@21)/libexec/openjdk.jdk/Contents/Home"
export PATH="$(brew --prefix node@24)/bin:$PATH"
(cd backend && ./mvnw -B verify)
(cd frontend && npm ci && npm run lint && npm run build)
```

No Windows (CMD), rode em `backend`:

```bat
mvnw.cmd -B verify
```

E em `frontend`:

```bat
npm ci && npm run lint && npm run build
```

## Versão anterior

A versão em FastAPI, Supabase e Create React App está na tag [`v0-fastapi`](https://github.com/jgfurlan/fintech-fiap-2026/tree/v0-fastapi).
