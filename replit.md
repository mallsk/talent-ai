# TalentSleuth AI

AI-powered recruitment platform that analyzes resumes and job descriptions using semantic understanding, verifies candidate professional presence (GitHub/LinkedIn/portfolio), scores candidates holistically, and ranks them for recruiters.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite, Tailwind CSS, shadcn/ui, Wouter router
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: OpenAI gpt-4.1-mini via Replit AI Integrations proxy

## Architecture

```
artifacts/
  api-server/      Express backend (port from $PORT env)
  talentsleuth/    React+Vite frontend (port from $PORT env)
lib/
  api-spec/        OpenAPI YAML + Orval codegen config
  api-zod/         Generated Zod schemas + TypeScript types
  api-client-react/ Generated React Query hooks (tanstack/react-query)
  db/              Drizzle ORM schema + migrations
```

## Key Pages

- `/` — Intelligence Overview dashboard (stats, score distribution, top candidates)
- `/jobs` — Job Requisitions list (search + filter)
- `/jobs/new` — Create new job posting
- `/jobs/:id` — Job detail + ranked candidates list
- `/candidates` — Candidate Dossiers list (search + filter)
- `/candidates/new` — Submit new candidate (resume + profiles)
- `/candidates/:id` — Candidate detail with AI scores, strengths/gaps, verify profiles

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Design System

Dark intelligence-terminal aesthetic:
- Background: `hsl(222 47% 11%)` (near black navy)
- Primary: `hsl(189 88% 54%)` (electric cyan/teal)
- Font: monospace UI with uppercase labels, tracking-widest
- Cards: `bg-card/50 backdrop-blur border-border/50`
- Status colors: emerald (shortlisted), blue (analyzed), red (rejected), muted (pending)

## API Endpoints

- `GET/POST /api/jobs` — list/create jobs
- `GET/PATCH/DELETE /api/jobs/:id` — job CRUD
- `GET /api/jobs/:id/candidates` — ranked candidate list for a job
- `GET/POST /api/candidates` — list/create candidates
- `GET/PATCH/DELETE /api/candidates/:id` — candidate CRUD
- `POST /api/candidates/:id/analyze` — run AI analysis
- `POST /api/candidates/:id/verify-profile` — verify GitHub/LinkedIn
- `GET /api/dashboard/stats|activity|top-candidates|score-distribution` — dashboard data

## Scoring Dimensions

Each candidate gets 4 sub-scores (0–100):
1. **Skills Match** — semantic similarity between resume and job requirements
2. **Experience** — years and relevance of work history
3. **Education** — degree level and field relevance
4. **Profile Verification** — verified GitHub/LinkedIn presence, repo activity

Overall score = weighted average of the 4 dimensions.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
