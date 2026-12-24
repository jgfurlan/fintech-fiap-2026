# Fintech FIAP 2026

A personal finance app: people sign up, log in and record income, expenses, investments and goals, with a dashboard for the current month. Each account sees only its own data.

- **What it is:** an individual academic project for the FIAP Analysis and Systems Development course (2026). All data is synthetic. It runs on your machine; there is no hosted demo.
- **Stack:** a REST API in Spring Boot 3.5 on Java 21, with an Oracle database; a single-page front end in React 19, TypeScript, Vite and Tailwind CSS 4; end-to-end tests in Playwright; CI on GitHub Actions.
- **Start here:** the login and expense recording below, then [Segurança](#segurança) for login and per-user access, and [Verificações](#verificações-as-mesmas-do-ci) for how the tests run.
- **Built with AI agents under João's direction.**

![Signing in, then adding an expense](docs/capturas/login-gasto.gif)

| | |
|---|---|
| ![Sign-in screen](docs/capturas/login.png) | ![Monthly dashboard](docs/capturas/painel.png) |
| ![Expenses list](docs/capturas/gastos.png) | ![Dashboard on a phone-sized screen](docs/capturas/painel-celular.png) |

Em português: aplicação de gestão financeira pessoal, com API REST em Spring Boot (Java 21) e SPA em React 19 com TypeScript, Vite, React Router e Tailwind CSS 4.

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
| Administrador (com lançamentos de exemplo) | `admin@fintech.com` | `admin123` |
| Aluno | `aluno@example.com` | `fiap2026` |

## Banco de dados

- O schema está em [backend/db/V1__schema.sql](backend/db/V1__schema.sql). Os scripts nunca apagam tabelas, e tudo que criam leva o prefixo `FIN` (`T_FIN_`, `SQ_FIN_`).
- O Hibernate só confere o schema (`ddl-auto=validate`); ele não cria nem altera nada.
- As credenciais vêm só de `ORACLE_URL`, `ORACLE_USER` e `ORACLE_PASSWORD`. Em outra instância Oracle, rode o V1, o [V2](backend/db/V2__cadastro_sem_cpf.sql) e o [V3](backend/db/V3__quadro5.sql), nessa ordem e uma vez cada, rode o script de dados se quiser, e defina as três variáveis. Sem o V3, o backend não sobe (o `validate` acusa o que falta) e o script de dados falha. O V3 apaga as colunas de CPF e telefone e o que havia nelas: a aplicação não usa mais esses dados.
- No Docker local, o Oracle cria o schema na primeira subida e guarda os dados num volume. Se essa subida for interrompida depois da mensagem `starting up Oracle Database` do log, a próxima termina o que faltou. `docker compose down` preserva os dados; `docker compose down -v` apaga o banco local, e é o caminho para trocar a senha do `.env`. O Docker local aplica o [V2](backend/db/V2__cadastro_sem_cpf.sql) sozinho: ele torna o CPF opcional e troca por um valor inutilizável toda senha que não seja um hash `v1$`. Num banco antigo, as contas existentes não entram mais; a pessoa recupera o acesso por "Esqueci minha senha" (o link sai no log) ou você recria o banco local com `docker compose down -v`. O [V3](backend/db/V3__quadro5.sql) também é aplicado sozinho, na próxima subida do container, e mantém os lançamentos; como o banco já tem usuários, os dados de exemplo novos (investimentos, objetivos) só aparecem num banco recriado.

## API

Com o backend no ar, a API responde em `http://localhost:8080/api`. Só a origem `http://localhost:5173` (ou a de `FINTECH_ORIGEM_DO_FRONT`) pode chamá-la pelo navegador. Os erros seguem o formato ProblemDetail ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)); na validação, o campo `errors` traz a mensagem de cada campo.

| Rota | Login | O que faz |
|---|---|---|
| `POST /api/auth/cadastro` | não | cria a conta (nome, e-mail e senha); o front entra em seguida pelo login |
| `POST /api/auth/login` | não | abre a sessão |
| `POST /api/auth/logout` | sim | encerra a sessão |
| `POST /api/auth/senha/relembrar` | não | pede o link de nova senha (sempre `202`) |
| `POST /api/auth/senha/redefinir` | não | troca a senha com o token do link |
| `GET`/`PUT /api/me` | sim | ver e alterar nome, nascimento, gênero e e-mail |
| `PUT /api/me/senha` | sim | alterar a senha (atual, nova e confirmação) |
| `/api/me/receitas` | sim | receitas, da mais recente para a mais antiga |
| `/api/me/gastos` | sim | gastos com categoria de despesa, data e hora |
| `/api/me/investimentos` | sim | investimentos |
| `/api/me/objetivos` | sim | objetivos, pelo prazo mais próximo |
| `GET /api/me/painel` | sim | o mês corrente no fuso de São Paulo, o último gasto e o total investido |
| `/api/categorias` | sim | catálogo de categorias, compartilhado |

Os quatro cadastros aceitam `GET` (lista e `/{id}`), `POST` (`201`), `PUT` e `DELETE` (`204`), só com os registros de quem está logado.

Nenhuma rota recebe o id do usuário: os dados vêm sempre da sessão. A listagem de usuários não existe mais.

Se o backend estiver fora do ar, o frontend mostra o erro na tela.

## Segurança

Segue o OWASP ASVS 5.0 nível 1 (autenticação e sessão) e o art. 46 da LGPD, só com o que o curso permite: sem Spring Security. Há exceções conhecidas, listadas depois dos itens abaixo.

- **Senha:** PBKDF2WithHmacSHA256 do JDK, 600.000 iterações e sal aleatório de 16 bytes, guardado como `v1$pbkdf2-sha256$600000$sal$hash`. A regra é de 6 a 128 caracteres, com letras e números.
- **Login:** a mensagem é a mesma para e-mail inexistente e senha errada, e o tempo de resposta também. Depois de 5 falhas em 15 minutos o login do e-mail responde `429` com `Retry-After`. O limite fica em memória e zera quando o backend reinicia.
- **Sessão:** cookie `FINTECH_SESSAO`, `HttpOnly`, `SameSite=Lax`, e `Secure` quando a origem do front não é localhost. O id muda no login, a sessão expira após 30 minutos parada ou 8 horas no total, e o logout a invalida. Trocar a senha encerra as outras sessões da pessoa. O front não guarda token em lugar nenhum.
- **Acesso:** um interceptor protege `/api/**`, menos cadastro, login e relembrar/redefinir senha. Pedir o dado de outra pessoa responde `404`.
- **CSRF:** `POST`, `PUT`, `PATCH` e `DELETE` só passam com `Content-Type: application/json` e `Origin` igual à origem do front.
- **Relembrar senha:** não há serviço de e-mail. O backend grava o link no log (`.../redefinir-senha?token=...`), com o e-mail mascarado. O token é de uso único, vale 30 minutos e fica só em memória, por hash; um pedido novo anula o anterior. Em desenvolvimento, copie o link do terminal do backend.
- **Senha comum:** a senha nova é recusada se estiver entre as 3000 mais comuns da lista NCSC (via SecLists, licença MIT) que já cumprem a regra do app, em `backend/src/main/resources/senhas-comuns.txt` (ASVS 6.2.4).
- **Fora do escopo:** as categorias são um catálogo compartilhado, sem dono: qualquer pessoa logada pode editá-las. Limite de tentativas e tokens em memória não servem para mais de uma instância do backend.

Exceções ao ASVS 5.0 nível 1:

- **6.2.1 e 6.2.5 (tamanho e composição):** a regra da Fase 2 pedida para o trabalho exige só 6 caracteres e obriga letras e números; o ASVS pede 8 caracteres e nenhuma regra de composição.
- **6.3.2 (conta padrão):** com o perfil `dev` o backend cria um administrador com senha publicada neste README; sem o perfil, nada é semeado. Use só na sua máquina.
- **6.1.1 (bloqueio):** o limite é por e-mail, então uma terceira pessoa pode travar o login de outra por 15 minutos errando a senha dela de propósito. O bloqueio dura só 15 minutos, concluir a troca de senha pelo link libera o e-mail na hora, e o limite não revela se o e-mail existe.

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
