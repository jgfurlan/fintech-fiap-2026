# Progress Tracker: Dynamic State Anchor

## Current Phase
**Migration to the FIAP stack** — six parts, described in [SESSIONS.md](SESSIONS.md).

## Status
| # | Part | Status |
|---|------|--------|
| 1 | Grand Finale base | ✅ Complete |
| 2 | Backend on Oracle | ✅ Complete |
| 3 | Frontend in TypeScript and Tailwind | Open |
| 4 | Secure login | Open |
| 5 | Course feature set | Open |
| 6 | FIAP delivery | Open |

## Current Stack
- Backend: Spring Boot 3.5.16, Java 21, Maven Wrapper, Oracle (Database Free via `backend/docker-compose.yml`)
- Frontend: React 19, Vite, React Router
- CI: GitHub Actions on pull requests; no automatic deploy

## Known Gaps (owned by later parts)
- The API has no access control: any user's data can be read or changed by id (part 4).
- Passwords are stored in plain text (part 4).
- The frontend falls back to sample data in `localStorage` when the API is down (part 3).

## Historical Decisions
- **2026-05-14:** Keep CRA for Phase 1 (replaced on 2026-12-17).
- **2026-05-19:** Move to AWS App Runner + Bedrock (replaced on 2026-12-17).
- **2026-12-17:** Migrate to Spring Boot + React/Vite; drop Supabase, Bedrock and the AWS deploy.

The work done on the previous stack is recorded at the `v0-fastapi` tag.
