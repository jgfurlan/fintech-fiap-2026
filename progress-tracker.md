# Progress Tracker: Dynamic State Anchor

## Current Phase
**Migration to the FIAP stack** — six parts, described in [SESSIONS.md](SESSIONS.md).

## Status
| # | Part | Status |
|---|------|--------|
| 1 | Grand Finale base | ✅ Complete |
| 2 | Backend on Oracle | ✅ Complete |
| 3 | Frontend in TypeScript and Tailwind | ✅ Complete |
| 4 | Secure login | ✅ Complete |
| 5 | Course feature set | ✅ Complete |
| 6 | FIAP delivery | Open |

## Current Stack
- Backend: Spring Boot 3.5.16, Java 21, Maven Wrapper, Oracle (Database Free via `backend/docker-compose.yml`)
- Frontend: React 19, TypeScript, Vite, React Router, Tailwind CSS 4
- End-to-end tests: Playwright in `e2e/`, run locally
- CI: GitHub Actions on pull requests; no automatic deploy

## Known Gaps (owned by later parts)
- Shared categories have no owner: any signed-in user can edit or delete them (part 6).
- The attempt limit and the password-reset tokens live in memory: they reset when the backend restarts and do not work across several instances.
- The password-reset link goes to the backend log because there is no e-mail service.
- Where the password rule departs from OWASP ASVS 5.0 level 1 is listed in the README (Segurança).

## Historical Decisions
- **2026-05-14:** Keep CRA for Phase 1 (replaced on 2026-12-17).
- **2026-05-19:** Move to AWS App Runner + Bedrock (replaced on 2026-12-17).
- **2026-12-17:** Migrate to Spring Boot + React/Vite; drop Supabase, Bedrock and the AWS deploy.

The work done on the previous stack is recorded at the `v0-fastapi` tag.
