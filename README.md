# Fintech FIAP 2026

[![CI](https://github.com/jgfurlan/fintech-fiap-2026/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jgfurlan/fintech-fiap-2026/actions/workflows/ci.yml)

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
scripts/    Script que gera o ZIP da entrega (só no repositório)
e2e/        Testes de ponta a ponta (Playwright), só no repositório
assets/     Referências visuais (mock de destino do front), só no repositório
```

O ZIP da entrega leva `README.md`, `backend/`, `frontend/`, `.nvmrc` e as imagens do README; o que está marcado "só no repositório" não vai nele. Os comandos abaixo partem da pasta `fintech-fiap-2026`, que é a raiz do projeto: a pasta que sai do ZIP extraído (se você recebeu o ZIP) ou a que o `git clone` cria. Os comandos de `scripts/` e os links para `e2e/` e `assets/` só existem no repositório clonado.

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
```

Obtenha o projeto. Com o ZIP, extraia-o (dois cliques no Finder ou `unzip fintech-fiap-2026.zip`); com o repositório, rode `git clone https://github.com/jgfurlan/fintech-fiap-2026.git`. Nos dois casos sobra uma pasta `fintech-fiap-2026`; abra o Terminal 1 dentro dela. A raiz certa é a pasta que mostra `README.md`, `backend` e `frontend` quando você roda `ls`; se ela só mostrar outra pasta `fintech-fiap-2026` (o Finder às vezes extrai assim), entre nela com `cd fintech-fiap-2026`.

Terminal 1, banco e backend. Na primeira vez, crie o `.env` com uma senha gerada na hora:

```bash
cd backend
sed "s/^ORACLE_PASSWORD=$/ORACLE_PASSWORD=Fin$(openssl rand -hex 8)/" .env.example > .env
```

Depois suba o Oracle e o backend (são estes comandos que você repete nas próximas vezes; na primeira vez, você já está em `backend`, então pule o `cd`):

```bash
cd backend
colima start
docker compose up -d --wait
set -a; source .env; set +a
export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

Está pronto quando aparecer `Started FintechApplication`. A primeira subida do Oracle baixa a imagem e leva alguns minutos.

Terminal 2, frontend, aberto na pasta `fintech-fiap-2026`:

```bash
cd frontend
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

Obtenha o projeto. Com o ZIP, extraia-o (botão direito, Extrair tudo) ou rode `tar -xf fintech-fiap-2026.zip`; com o repositório, rode `git clone https://github.com/jgfurlan/fintech-fiap-2026.git`. Nos dois casos sobra uma pasta `fintech-fiap-2026`; abra o CMD 1 dentro dela. A raiz certa é a pasta que mostra `README.md`, `backend` e `frontend` quando você roda `dir`; se ela só mostrar outra pasta `fintech-fiap-2026` (o Explorer às vezes extrai assim, com uma pasta dentro da outra), entre nela com `cd fintech-fiap-2026`.

CMD 1, banco e backend, aberto na pasta `fintech-fiap-2026`. Entre em `backend` (nas próximas vezes, comece daqui):

```bat
cd backend
```

Na primeira vez, copie o `.env`, abra no Bloco de Notas, preencha `ORACLE_PASSWORD` (letras e números, começando por letra) e salve:

```bat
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

CMD 2, frontend, aberto na pasta `fintech-fiap-2026`:

```bat
cd frontend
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
- As credenciais vêm só de `ORACLE_URL`, `ORACLE_USER` e `ORACLE_PASSWORD`. Em outra instância Oracle, crie o schema com o [aplicar.sql](backend/db/fiap/aplicar.sql) (veja [Rodar na Oracle da FIAP](#rodar-na-oracle-da-fiap)), que roda o V1, o V2 e o V3 uma vez cada e recusa a conta que já tenha objetos `FIN`; rode o script de dados se quiser, e defina as três variáveis. Sem o V3, o backend não sobe (o `validate` acusa o que falta) e o script de dados falha. O V3 apaga as colunas de CPF e telefone e o que havia nelas: a aplicação não usa mais esses dados.
- No Docker local, o Oracle cria o schema na primeira subida e guarda os dados num volume. Se essa subida for interrompida depois da mensagem `starting up Oracle Database` do log, a próxima termina o que faltou. `docker compose down` preserva os dados; `docker compose down -v` apaga o banco local, e é o caminho para trocar a senha do `.env`. O Docker local aplica o [V2](backend/db/V2__cadastro_sem_cpf.sql) sozinho: ele torna o CPF opcional e troca por um valor inutilizável toda senha que não seja um hash `v1$`. Num banco antigo, as contas existentes não entram mais; a pessoa recupera o acesso por "Esqueci minha senha" (o link sai no log) ou você recria o banco local com `docker compose down -v`. O [V3](backend/db/V3__quadro5.sql) também é aplicado sozinho, na próxima subida do container, e mantém os lançamentos; como o banco já tem usuários, os dados de exemplo novos (investimentos, objetivos) só aparecem num banco recriado.

## Variáveis de ambiente

| Variável | Onde | Obrigatória | O que é |
|---|---|---|---|
| `ORACLE_URL` | backend | sim | URL JDBC. Local: `jdbc:oracle:thin:@//localhost:1521/FREEPDB1`. Instância da FIAP: veja [Rodar na Oracle da FIAP](#rodar-na-oracle-da-fiap) |
| `ORACLE_USER` | backend | sim | usuário do banco (local: `fintech`) |
| `ORACLE_PASSWORD` | backend | sim | senha do banco; nunca vai para o Git nem para o ZIP |
| `FINTECH_ORIGEM_DO_FRONT` | backend | não | origem do front aceita pelo CORS e pela defesa contra CSRF (padrão `http://localhost:5173`) |
| `API_TARGET` | frontend (Vite) | não | destino do proxy de `/api` no `npm run dev` (padrão `http://localhost:8080`); só muda se o backend estiver em outra porta ou máquina |
| `SPRING_PROFILES_ACTIVE` | backend | não | `dev` carrega os [usuários de teste](#usuários-de-teste) num banco vazio |

Sem as três primeiras, o backend não sobe. Para o Docker local, copie `backend/.env.example` para `backend/.env`; o Git e o ZIP ignoram esse arquivo.

## Modelo de dados

O modelo lógico mostra as entidades do negócio e como se relacionam. O físico mostra as tabelas do Oracle como os scripts [V1](backend/db/V1__schema.sql), [V2](backend/db/V2__cadastro_sem_cpf.sql) e [V3](backend/db/V3__quadro5.sql) as criam. Receitas e gastos ficam na mesma tabela, separados pelo tipo.

### MER lógico

```mermaid
erDiagram
    USUARIO ||--o{ RECEITA : "recebe"
    USUARIO ||--o{ GASTO : "faz"
    USUARIO ||--o{ INVESTIMENTO : "aplica"
    USUARIO ||--o{ OBJETIVO : "define"
    CATEGORIA ||--o{ GASTO : "classifica"

    USUARIO {
        string nome
        string email UK
        string senha
        date dataCadastro
        date nascimento
        string genero
    }
    CATEGORIA {
        string nome
        string descricao
        string icone
        decimal limiteMensal
        string tipo
    }
    RECEITA {
        string descricao
        decimal valor
        date data
    }
    GASTO {
        string descricao
        decimal valor
        datetime dataHora
    }
    INVESTIMENTO {
        string tipo
        string nome
        string instituicao
        decimal valor
        date data
        date vencimento
    }
    OBJETIVO {
        string nome
        string descricao
        decimal valorNecessario
        date dataAlvo
    }
```

### MER físico

```mermaid
erDiagram
    T_FIN_USUARIO ||--o{ T_FIN_TRANSACAO : "id_usuario"
    T_FIN_CATEGORIA |o--o{ T_FIN_TRANSACAO : "id_categoria"
    T_FIN_USUARIO ||--o{ T_FIN_INVESTIMENTO : "id_usuario"
    T_FIN_USUARIO ||--o{ T_FIN_OBJETIVO : "id_usuario"

    T_FIN_USUARIO {
        NUMBER_19 id_usuario PK
        VARCHAR2_100 nm_usuario
        VARCHAR2_120 ds_email UK
        VARCHAR2_100 ds_senha
        DATE dt_cadastro
        DATE dt_nascimento
        VARCHAR2_20 ds_genero
    }
    T_FIN_CATEGORIA {
        NUMBER_19 id_categoria PK
        VARCHAR2_60 nm_categoria
        VARCHAR2_255 ds_categoria
        VARCHAR2_50 ds_icone
        NUMBER_15_2 vl_limite_mensal
        VARCHAR2_20 tp_categoria
    }
    T_FIN_TRANSACAO {
        NUMBER_19 id_transacao PK
        VARCHAR2_150 ds_transacao
        NUMBER_15_2 vl_transacao
        TIMESTAMP_0 dt_transacao
        VARCHAR2_20 tp_transacao
        NUMBER_19 id_usuario FK
        NUMBER_19 id_categoria FK
        VARCHAR2_255 ds_observacao
    }
    T_FIN_INVESTIMENTO {
        NUMBER_19 id_investimento PK
        VARCHAR2_20 tp_investimento
        VARCHAR2_100 nm_investimento
        VARCHAR2_100 nm_instituicao
        NUMBER_15_2 vl_investimento
        DATE dt_investimento
        DATE dt_vencimento
        NUMBER_19 id_usuario FK
    }
    T_FIN_OBJETIVO {
        NUMBER_19 id_objetivo PK
        VARCHAR2_100 nm_objetivo
        VARCHAR2_255 ds_objetivo
        NUMBER_15_2 vl_necessario
        DATE dt_alvo
        NUMBER_19 id_usuario FK
    }
```

Cada tabela tem uma sequência própria (`SQ_FIN_USUARIO`, `SQ_FIN_CATEGORIA`, `SQ_FIN_TRANSACAO`, `SQ_FIN_INVESTIMENTO`, `SQ_FIN_OBJETIVO`). Restrições que o diagrama não mostra: `tp_transacao` é `RECEITA` ou `DESPESA`; a receita não tem categoria e o gasto sempre tem; a descrição é obrigatória na receita e opcional no gasto; `tp_categoria` é `RECEITA`, `DESPESA` ou `AMBOS`; `tp_investimento` é `CDB`, `TESOURO`, `POUPANCA`, `FIIS` ou `ACOES`; o vencimento não pode ser antes da data do investimento. Excluir um usuário apaga seus lançamentos, investimentos e objetivos.

## Diagrama de classes

```mermaid
classDiagram
    class Usuario {
        Long id
        String nome
        String email
        String senha
        LocalDate dataCadastro
        LocalDate nascimento
        Genero genero
    }
    class Categoria {
        Long id
        String nome
        String descricao
        String icone
        BigDecimal limiteMensal
        TipoCategoria tipo
    }
    class Transacao {
        Long id
        String descricao
        BigDecimal valor
        LocalDateTime data
        TipoTransacao tipo
    }
    class Investimento {
        Long id
        TipoInvestimento tipo
        String nome
        String instituicao
        BigDecimal valor
        LocalDate data
        LocalDate vencimento
    }
    class Objetivo {
        Long id
        String nome
        String descricao
        BigDecimal valorNecessario
        LocalDate dataAlvo
    }
    class Genero {
        <<enumeration>>
        FEMININO
        MASCULINO
        OUTRO
        NAO_INFORMADO
    }
    class TipoTransacao {
        <<enumeration>>
        RECEITA
        DESPESA
    }
    class TipoCategoria {
        <<enumeration>>
        RECEITA
        DESPESA
        AMBOS
    }
    class TipoInvestimento {
        <<enumeration>>
        CDB
        TESOURO
        POUPANCA
        FIIS
        ACOES
    }
    class AuthController
    class MeController
    class ReceitaController
    class GastoController
    class InvestimentoController
    class ObjetivoController
    class PainelController
    class CategoriaController
    class UsuarioService
    class AutenticacaoService
    class RedefinicaoSenhaService
    class ReceitaService
    class GastoService
    class InvestimentoService
    class ObjetivoService
    class PainelService
    class CategoriaService
    class SenhaHash {
        gerar(senha) String
        confere(senha, guardado) boolean
    }
    class SessaoAtual {
        abrir(pedido, usuarioId)
        usuarioId(pedido) Optional
        encerrar(pedido)
    }
    class AutenticacaoInterceptor
    class DefesaCsrfInterceptor

    Usuario "1" --> "*" Transacao
    Usuario "1" --> "*" Investimento
    Usuario "1" --> "*" Objetivo
    Categoria "0..1" --> "*" Transacao
    Usuario --> Genero
    Transacao --> TipoTransacao
    Categoria --> TipoCategoria
    Investimento --> TipoInvestimento

    AuthController --> UsuarioService
    AuthController --> AutenticacaoService
    AuthController --> RedefinicaoSenhaService
    MeController --> UsuarioService
    ReceitaController --> ReceitaService
    GastoController --> GastoService
    InvestimentoController --> InvestimentoService
    ObjetivoController --> ObjetivoService
    PainelController --> PainelService
    CategoriaController --> CategoriaService
    UsuarioService --> SenhaHash
    AutenticacaoService --> SenhaHash
    RedefinicaoSenhaService --> SenhaHash
    AutenticacaoInterceptor --> SessaoAtual
```

Cada serviço usa os repositórios Spring Data de que precisa (`UsuarioRepository`, `TransacaoRepository`, `CategoriaRepository`, `InvestimentoRepository`, `ObjetivoRepository`): por exemplo, `GastoService` usa os de usuário, transação e categoria, e `PainelService` os de usuário, transação e investimento. A categoria da transação é opcional na classe porque a receita não tem categoria; o gasto sempre tem. Os controllers recebem e devolvem DTOs, nunca as entidades.

## Rodar na Oracle da FIAP

O app também roda na instância Oracle da FIAP (`oracle.fiap.com.br`, porta `1521`). Use a sua conta e crie só as tabelas novas, com o prefixo `FIN`: nenhum script cria, altera ou apaga as tabelas `TB_*` do seu schema.

1. Crie o schema com o [aplicar.sql](backend/db/fiap/aplicar.sql), que roda o V1, o V2 e o V3 e para no primeiro erro. Antes de qualquer criação, ele recusa a conta se ela já tiver algum objeto `T_FIN_`, `SQ_FIN_`, `IX_FIN_`, `PK_FIN_`, `UN_FIN_`, `FK_FIN_` ou `CK_FIN_`, porque o V2 e o V3 alteram tabelas `T_FIN_` e não podem rodar sobre tabelas de outra origem. Na raiz do projeto (a senha é perguntada pelo `sqlplus`):

   ```bash
   sqlplus -L SEU_RM@//oracle.fiap.com.br:1521/SERVICO @backend/db/fiap/aplicar.sql backend/db
   ```

   Se a FIAP identifica o banco por SID, troque o primeiro argumento pela descrição, entre aspas simples:

   ```bash
   sqlplus -L 'SEU_RM@(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=oracle.fiap.com.br)(PORT=1521))(CONNECT_DATA=(SID=SID)))' @backend/db/fiap/aplicar.sql backend/db
   ```


   O último argumento é a pasta `backend/db`; se o caminho dela tiver espaços, ponha-o entre aspas.

   Sucesso: termina com `Schema da Fintech criado.`. Sem o `sqlplus`, abra o `aplicar.sql` no SQL Developer e rode-o como script (F5); quando ele perguntar o valor de `1`, informe o caminho completo da pasta `backend/db`.
2. No terminal que vai rodar o backend, defina `ORACLE_URL`, `ORACLE_USER` (o seu RM) e `ORACLE_PASSWORD` (a sua senha). Nunca grave isso em arquivo versionado. A URL depende de como a FIAP identifica o banco da sua conta: com nome de serviço, `jdbc:oracle:thin:@//oracle.fiap.com.br:1521/SERVICO`; com SID, `jdbc:oracle:thin:@oracle.fiap.com.br:1521:SID`. Use o nome que a FIAP informa.
3. Suba o backend a partir de `backend`, sem carregar o `.env` local (ele sobrescreveria as variáveis do passo 2) e sem o Docker. Com o perfil `dev` e um schema sem usuários, o backend carrega os usuários de teste. No macOS, com as três variáveis já exportadas:

   ```bash
   cd backend
   export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
   ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
   ```

   No CMD, com as variáveis definidas por `set ORACLE_URL=...`, `set ORACLE_USER=...` e `set ORACLE_PASSWORD=...`:

   ```bat
   cd backend
   mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev
   ```

   O frontend sobe como no passo do Terminal 2 (macOS) ou do CMD 2 (Windows).

## Empacotar a entrega

O script compila o backend e o frontend, junta os arquivos versionados de `README.md`, `backend`, `frontend` e das imagens do README (o que o Git ignora, como `.env`, não entra), cria o ZIP (sem senha) numa pasta temporária e o confere. Se achar `node_modules`, `target`, `dist`, `e2e` ou qualquer `.env` (o `.env.example` pode), em qualquer combinação de maiúsculas e minúsculas, ele sai com erro e não publica ZIP; um ZIP anterior em `entrega/` fica como estava.

macOS (Terminal), na raiz do repositório:

```bash
export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
export PATH="$(brew --prefix node@24)/bin:$PATH"
node scripts/empacotar.mjs
```

Windows (CMD), na raiz do repositório:

```bat
node scripts\empacotar.mjs
```

Sucesso: a última linha começa com `ZIP conferido` e o arquivo `entrega/fintech-fiap-2026.zip` existe. Para conferir um ZIP já pronto: `node scripts/empacotar.mjs --conferir entrega/fintech-fiap-2026.zip`. O teste do script roda com `node --test scripts`. Os links para `e2e/` e `assets/` só funcionam no repositório.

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
| `GET /api/categorias`, `GET /api/categorias/{id}`, `GET /api/categorias/tipo/{tipo}` | sim | catálogo de categorias, compartilhado; `tipo` é `RECEITA`, `DESPESA` ou `AMBOS` |
| `POST /api/categorias`, `PUT`/`DELETE /api/categorias/{id}` | sim | criar, alterar e excluir categoria (qualquer pessoa logada; não há dono) |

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

Os testes de ponta a ponta (Playwright em Chromium contra o Oracle Free em container) também rodam no CI, com traces guardados como artefato; para rodar localmente, veja [e2e/README.md](e2e/README.md) (só no repositório; o ZIP não leva o `e2e`).

## Versão anterior

A versão em FastAPI, Supabase e Create React App está na tag [`v0-fastapi`](https://github.com/jgfurlan/fintech-fiap-2026/tree/v0-fastapi).
