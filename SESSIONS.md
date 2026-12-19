# Migration Plan

> **Note for Agents:** This project uses `graphify`. Before starting new work, read `graphify-out/GRAPH_REPORT.md` if it exists.

The app moves from FastAPI + Supabase + CRA to the FIAP course stack in six parts. Libraries are limited to the ones the course covers: login and database access use Spring and the JDK.

The pre-migration code is kept at the `v0-fastapi` tag.

| # | Part | Needs | Status |
|---|------|-------|--------|
| 1 | Grand Finale base | — | ✅ Complete |
| 2 | Backend on Oracle | 1 | ✅ Complete |
| 3 | Frontend in TypeScript and Tailwind | 1 | ✅ Complete |
| 4 | Secure login | 2, 3 | ✅ Complete |
| 5 | Course feature set ("Quadro 5") | 4 | ✅ Complete |
| 6 | FIAP delivery | 5 | Open |

Parts 2 and 3 can run in parallel.

## 1. Grand Finale base ✅

Spring Boot backend (`backend/`) and React + Vite frontend (`frontend/`) replace the FastAPI and CRA apps. Supabase, Bedrock and the AWS deploy are removed. Seed users are synthetic.

- [x] CI runs `./mvnw -B verify` on Temurin 21, and `npm ci`, lint and build on Node 24
- [x] The app runs locally (on H2 at the time; on Oracle since part 2)
- [x] No personal e-mail in the repository files

## 2. Backend on Oracle ✅

- Spring Boot 3.5.16; no Lombok (DTOs become records), no springdoc, no H2
- Oracle Database Free on Colima (2 CPUs, 2 GB) for development and CI
- Versioned DDL in `backend/db/` with no `DROP`, a new table prefix and `ddl-auto=validate`
- Credentials only from environment variables
- Money as `BigDecimal` / `NUMBER(15,2)` with `HALF_EVEN`
- Errors as `ProblemDetail`, no internal message on 500, CORS limited to the frontend origin
- JUnit 5 + MockMvc tests for each controller

## 3. Frontend in TypeScript and Tailwind ✅

- Strict TypeScript; Tailwind 4 replaces the custom CSS, following the mock in `assets/`
- ESLint replaces oxlint; inline SVG replaces `lucide-react`
- The `localStorage` mock fallback and the password quick-access buttons are removed
- API through the Vite proxy; protected routes, 404 and error page
- WCAG 2.2 AA, responsive, Chrome, Firefox and Edge
- Playwright tests in `e2e/`, outside the delivery ZIP

## 4. Secure login ✅

- PBKDF2-HMAC-SHA256 from the JDK (600,000 iterations); one message for any login failure; attempt limit
- Session in an `HttpOnly`, `SameSite=Lax` cookie, with a new id at login
- Data always comes from the session user (`/api/me/...`); the user list is removed
- Sign-up, edit data, change password, password reset (30-minute token written to the log) and sign-out

## 5. Course feature set ✅

- Profile (name, birth date, gender, e-mail; no CPF or phone)
- Income and expenses (with time and preset category), investments, goals and the monthly panel
- Each resource with GET, POST, PUT, DELETE, its own page, MockMvc and end-to-end tests

## 6. FIAP delivery

- README with macOS and Windows (CMD) steps, test user, ER and class diagrams in Mermaid
- ZIP script without `node_modules`, `target`, `dist`, `e2e` or `.env`
- One full run against the FIAP Oracle instance, creating only new tables
