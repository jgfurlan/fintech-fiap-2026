# Fintech FIAP 2026

Aplicação de gestão financeira pessoal: API REST em Spring Boot (Java 21) e SPA em React 19 com TypeScript, Vite, React Router e Tailwind CSS 4.

> Rode só na sua máquina. O login ainda é simulado e a API não controla quem lê os dados de quem; isso está no plano de migração ([SESSIONS.md](SESSIONS.md)).

## Estrutura

```
backend/    API REST (Spring Boot 3.5, Maven Wrapper, Oracle)
frontend/   SPA (React 19, TypeScript, Vite, React Router, Tailwind CSS 4)
e2e/        Testes de ponta a ponta (Playwright), fora da entrega
assets/     Referências visuais (mock de destino do front)
```

## Pré-requisitos

- JDK 21 (Temurin)
- Node.js 24 LTS (a versão está em [.nvmrc](.nvmrc))
- Docker com Compose, para o Oracle local (no macOS, o [Colima](https://github.com/abiosoft/colima))
- Git

O Maven não precisa ser instalado: o projeto traz o Maven Wrapper.

## Como rodar no macOS

Instale as ferramentas uma vez, com o [Homebrew](https://brew.sh):

```bash
brew install --cask temurin@21
brew install node@24 colima docker docker-compose
mkdir -p ~/.docker/cli-plugins && ln -sf "$(brew --prefix docker-compose)/bin/docker-compose" ~/.docker/cli-plugins/docker-compose
colima start --cpu 2 --memory 2
git clone https://github.com/jgfurlan/fintech-fiap-2026.git
```

Terminal 1, banco e backend. Primeiro crie o `.env` com uma senha gerada na hora:

```bash
cd fintech-fiap-2026/backend
sed "s/^ORACLE_PASSWORD=$/ORACLE_PASSWORD=Fin$(openssl rand -hex 8)/" .env.example > .env
```

Depois suba o Oracle e o backend (são estes comandos que você repete nas próximas vezes):

```bash
cd fintech-fiap-2026/backend
colima start
docker compose up -d --wait
set -a; source .env; set +a
export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

Está pronto quando aparecer `Started FintechApplication`. A primeira subida do Oracle baixa a imagem e leva alguns minutos.

Terminal 2, frontend:

```bash
cd fintech-fiap-2026/frontend
export PATH="$(brew --prefix node@24)/bin:$PATH"
npm ci
npm run dev
```

Abra <http://localhost:5173>. O Vite repassa `/api` para o backend em `localhost:8080`.

## Como rodar no Windows (CMD)

Instale uma vez:

1. [Temurin 21](https://adoptium.net/temurin/releases/?version=21), marcando a opção que define `JAVA_HOME` no instalador.
2. [Node.js 24 LTS](https://nodejs.org/en/download).
3. [Git para Windows](https://git-scm.com/download/win).
4. [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/), aberto antes de rodar o backend.

Abra um CMD novo e confira: `java -version` deve mostrar 21 e `node -v` deve começar com `v24`.

```bat
git clone https://github.com/jgfurlan/fintech-fiap-2026.git
```

CMD 1, banco e backend. Na primeira vez, copie o `.env`, abra no Bloco de Notas, preencha `ORACLE_PASSWORD` (letras e números, começando por letra) e salve:

```bat
cd fintech-fiap-2026\backend
copy .env.example .env
notepad .env
```

Depois suba o Oracle e o backend. A segunda linha carrega o `.env` neste CMD:

```bat
docker compose up -d --wait
for /f "usebackq eol=# tokens=1,* delims==" %a in (".env") do set "%a=%b"
mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev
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

Com o perfil `dev`, o backend carrega [dados sintéticos](backend/db/seed/dados-sinteticos.sql) quando o banco não tem nenhum usuário nem categoria. Sem o perfil, nada é semeado.

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador (com transações de exemplo) | `admin@fintech.com` | `admin123` |
| Aluno | `aluno@example.com` | `fiap2026` |

## Banco de dados

- O schema está em [backend/db/V1__schema.sql](backend/db/V1__schema.sql). Os scripts nunca apagam tabelas, e tudo que criam leva o prefixo `FIN` (`T_FIN_`, `SQ_FIN_`).
- O Hibernate só confere o schema (`ddl-auto=validate`); ele não cria nem altera nada.
- As credenciais vêm só de `ORACLE_URL`, `ORACLE_USER` e `ORACLE_PASSWORD`. Em outra instância Oracle, rode o V1 uma vez, rode o script de dados se quiser, e defina as três variáveis.
- No Docker local, o Oracle cria o schema na primeira subida e guarda os dados num volume. Se essa subida for interrompida depois da mensagem `starting up Oracle Database` do log, a próxima termina o que faltou. `docker compose down` preserva os dados; `docker compose down -v` apaga o banco local, e é o caminho para trocar a senha do `.env`.

## API

Com o backend no ar, a API responde em `http://localhost:8080/api` (`auth`, `usuarios`, `categorias`, `transacoes`). Só a origem `http://localhost:5173` pode chamá-la pelo navegador. Os erros seguem o formato ProblemDetail ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)); na validação, o campo `errors` traz a mensagem de cada campo.

Se o backend estiver fora do ar, o frontend mostra o erro na tela.

## Verificações (as mesmas do CI)

Os testes do backend precisam do Oracle no ar e das três variáveis. Cada teste desfaz ou remove o que grava.

No macOS, na raiz do repositório (os parênteses mantêm o terminal na raiz):

```bash
export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
export PATH="$(brew --prefix node@24)/bin:$PATH"
(cd backend && docker compose up -d --wait && set -a && source .env && set +a && ./mvnw -B verify)
(cd frontend && npm ci && npm run typecheck && npm run lint && npm run build)
```

No Windows (CMD), rode em `backend`, num CMD com o `.env` já carregado:

```bat
mvnw.cmd -B verify
```

E em `frontend`:

```bat
npm ci && npm run typecheck && npm run lint && npm run build
```

Os testes de ponta a ponta rodam só localmente; veja [e2e/README.md](e2e/README.md).

## Versão anterior

A versão em FastAPI, Supabase e Create React App está na tag [`v0-fastapi`](https://github.com/jgfurlan/fintech-fiap-2026/tree/v0-fastapi).
