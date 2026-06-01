# TalentSleuth AI — Technical Documentation

## Overview

TalentSleuth AI is an intelligent recruitment platform that connects job seekers with companies through AI-powered resume analysis and candidate scoring. It serves two audiences:

- **Recruiters** — post jobs, receive applications, get AI-ranked candidate lists
- **Job Seekers** — browse open positions, submit applications, receive instant AI match scores

---

## Tools & Technologies

### Frontend

| Tool / Library | Version | Purpose |
|---|---|---|
| React | 19 | UI component framework |
| Vite | 7 | Dev server and production bundler |
| TypeScript | 5.9 | Static typing across all packages |
| Tailwind CSS | 4 | Utility-first styling |
| shadcn/ui | latest | Pre-built accessible UI components |
| Wouter | 3 | Lightweight client-side router |
| TanStack Query | 5 | Server state management and API hooks |
| Recharts | latest | Score distribution bar charts |
| Lucide React | latest | Icon library |

### Backend

| Tool / Library | Version | Purpose |
|---|---|---|
| Node.js | 24 | JavaScript runtime |
| Express | 5 | HTTP server and routing |
| Pino | latest | Structured JSON logging |
| Zod | 4 | Request/response validation |
| esbuild | latest | Fast CJS bundler for production |

### Database

| Tool / Library | Version | Purpose |
|---|---|---|
| PostgreSQL | — | Primary relational database |
| Drizzle ORM | latest | Type-safe SQL query builder |
| drizzle-zod | latest | Auto-generate Zod schemas from Drizzle tables |
| drizzle-kit | latest | Schema migrations and `db push` |

### AI

| Tool / Library | Version | Purpose |
|---|---|---|
| Google Gemini (`gemini-2.5-flash`) | — | Resume analysis, candidate scoring, profile verification |
| `@google/genai` | 2.x | Official Google Generative AI SDK |

### API Contract & Codegen

| Tool | Purpose |
|---|---|
| OpenAPI 3.1 YAML | Single source of truth for all API endpoints |
| Orval | Generates React Query hooks and Zod schemas from the OpenAPI spec |

### Monorepo & Package Management

| Tool | Purpose |
|---|---|
| pnpm workspaces | Monorepo package management |
| pnpm catalog | Shared dependency version pinning |
| TypeScript project references | Incremental builds and cross-package type safety |

---

## Architecture

```
artifacts/
  api-server/       Express 5 backend (PORT env var)
  talentsleuth/     React + Vite frontend (PORT env var)

lib/
  api-spec/         OpenAPI YAML + Orval codegen config
  api-zod/          Generated Zod schemas + TypeScript types (from codegen)
  api-client-react/ Generated TanStack Query hooks (from codegen)
  db/               Drizzle ORM schema + migration config
  integrations-openai-ai-server/  (present but unused — replaced by @google/genai)
```

A global reverse proxy routes all traffic by path:
- `/api/*` → `api-server` (port 8080)
- `/*` → `talentsleuth` frontend (port 25020)

---

## Database Schema

### `jobs`
| Column | Type | Description |
|---|---|---|
| id | serial PK | Auto-increment job ID |
| title | text | Job title |
| company | text | Company name |
| description | text | Full job description |
| requirements | text | Requirements paragraph |
| skills | text[] | Required skill tags |
| experienceYears | integer | Minimum years of experience |
| salaryMin / salaryMax | integer | Salary range |
| location | text | Job location |
| employmentType | text | full-time / part-time / contract |
| status | text | open / closed / draft |
| createdAt | timestamp | Creation timestamp |

### `candidates`
| Column | Type | Description |
|---|---|---|
| id | serial PK | Auto-increment candidate ID |
| jobId | integer FK | Associated job |
| name | text | Full name |
| email | text | Email address |
| resumeText | text | Pasted resume content |
| linkedinUrl | text | LinkedIn profile URL |
| githubUrl | text | GitHub profile URL |
| portfolioUrl | text | Portfolio URL |
| status | text | pending / analyzed / shortlisted / rejected |
| overallScore | integer | Overall AI score (0–100) |
| skillsScore | integer | Skills match sub-score |
| experienceScore | integer | Experience sub-score |
| educationScore | integer | Education sub-score |
| profileVerificationScore | integer | Profile presence sub-score |
| extractedSkills | text[] | AI-extracted skill list |
| experienceYears | integer | AI-estimated experience years |
| education | text | AI-extracted highest degree |
| aiSummary | text | 2–3 sentence AI intelligence brief |
| aiStrengths | text[] | AI-identified candidate strengths |
| aiWeaknesses | text[] | AI-identified gaps |

### `activity_events`
| Column | Type | Description |
|---|---|---|
| id | serial PK | Event ID |
| type | text | Event type (job_created, analysis_complete, etc.) |
| description | text | Human-readable event description |
| candidateName | text | Associated candidate name |
| jobTitle | text | Associated job title |
| createdAt | timestamp | Event timestamp |

---

## API Endpoints

### Jobs
| Method | Path | Description |
|---|---|---|
| GET | `/api/jobs` | List all jobs (supports `?status=open`) |
| POST | `/api/jobs` | Create a new job |
| GET | `/api/jobs/:id` | Get single job |
| PATCH | `/api/jobs/:id` | Update job fields |
| DELETE | `/api/jobs/:id` | Delete job |
| GET | `/api/jobs/:id/candidates` | Get ranked candidate list for a job |

### Candidates
| Method | Path | Description |
|---|---|---|
| GET | `/api/candidates` | List all candidates |
| POST | `/api/candidates` | Create a new candidate |
| GET | `/api/candidates/:id` | Get single candidate |
| PATCH | `/api/candidates/:id` | Update candidate fields |
| DELETE | `/api/candidates/:id` | Delete candidate |
| POST | `/api/candidates/:id/analyze` | Run AI analysis (requires `{ jobId }` in body) |
| POST | `/api/candidates/:id/verify-profile` | Run profile verification via AI |

### Dashboard
| Method | Path | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Platform-wide stats (jobs, candidates, avg score, shortlisted) |
| GET | `/api/dashboard/recent-activity` | Recent activity event feed |
| GET | `/api/dashboard/top-candidates` | Top 5 highest-scoring candidates |
| GET | `/api/dashboard/score-distribution` | Score bucket counts for bar chart |

---

## AI Scoring Workflow

Each candidate is scored across 4 dimensions (0–100) by Gemini:

| Dimension | What it measures |
|---|---|
| Skills Match | Semantic similarity between resume skills and job requirements |
| Experience | Years and relevance of work history |
| Education | Degree level and field relevance |
| Profile Verification | Presence and validity of GitHub / LinkedIn / portfolio links |

**Overall score** = weighted average of all 4 dimensions.

### Analysis Flow
```
Recruiter triggers "AI Analyze" (or candidate submits via portal)
  → POST /api/candidates/:id/analyze { jobId }
  → Gemini gemini-2.5-flash called with resume + job description
  → JSON response parsed: scores, extracted skills, strengths, gaps
  → Candidate record updated in PostgreSQL
  → Activity event logged
  → Response returned to client
```

### Profile Verification Flow
```
Recruiter triggers "Verify Profiles"
  → POST /api/candidates/:id/verify-profile
  → Gemini called with profile URLs + resume excerpt
  → JSON response: githubVerified, linkedinVerified, repoCount, score
  → profileVerificationScore updated in DB
```

---

## Application Routes (Frontend)

### Public (no sidebar)
| Path | Page | Description |
|---|---|---|
| `/` | Landing | Dual-audience marketing page with hero, features, how-it-works, CTAs |
| `/portal` | Job Portal | Public job listings with search — for job seekers |
| `/portal/:jobId` | Apply | Job detail + application form → instant AI match score |

### Recruiter (inside AppLayout with sidebar)
| Path | Page | Description |
|---|---|---|
| `/dashboard` | Intelligence Overview | Stats, score distribution chart, top candidates, activity feed |
| `/jobs` | Job Requisitions | Paginated job list with search and status filter |
| `/jobs/new` | New Requisition | Form to create a job posting |
| `/jobs/:id` | Job Detail | Job info + ranked candidate list |
| `/candidates` | Candidate Dossiers | All candidates with search and status filter |
| `/candidates/new` | Submit Candidate | Form to add a candidate with resume + profiles |
| `/candidates/:id` | Candidate Detail | Full AI report — scores, brief, strengths/gaps, profile verification, recruiter notes |

---

## Key Commands

```bash
# Full typecheck across all packages
pnpm run typecheck

# Build all packages
pnpm run build

# Regenerate API hooks + Zod schemas from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes (development only)
pnpm --filter @workspace/db run push

# Run a specific package's dev server
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/talentsleuth run dev
```

---

## Environment Variables / Secrets

| Variable | Type | Description |
|---|---|---|
| `DATABASE_URL` | Runtime-managed | PostgreSQL connection string |
| `SESSION_SECRET` | Secret | Express session signing key |
| `GEMINI_API_KEY` | Secret | Google Gemini API key for AI analysis |
| `PORT` | Runtime-managed | Port assigned to each service by the proxy |

---

## Design System

The UI follows a **dark intelligence-terminal** aesthetic:

| Token | Value | Usage |
|---|---|---|
| Background | `hsl(222 47% 11%)` | Near-black navy base |
| Primary | `hsl(189 88% 54%)` | Electric cyan — accents, scores, CTAs |
| Font | monospace | All UI text for the terminal feel |
| Labels | uppercase + `tracking-widest` | Section headers and status badges |
| Cards | `bg-card/50 backdrop-blur border-border/50` | Glassmorphism panels |
| Shortlisted | `emerald` | High-confidence candidates |
| Analyzed | `blue` | Processed candidates |
| Rejected | `red` | Dismissed candidates |
| Pending | `muted` | Unprocessed candidates |

---

## Development Workflow

```
1. Define or update API contract
       lib/api-spec/openapi.yaml

2. Run codegen to regenerate types and hooks
       pnpm --filter @workspace/api-spec run codegen

3. Update DB schema if needed
       lib/db/src/schema/
       pnpm --filter @workspace/db run push

4. Implement backend route
       artifacts/api-server/src/routes/

5. Use generated hooks in frontend
       import { useGetJobs } from "@workspace/api-client-react"

6. Typecheck everything
       pnpm run typecheck
```
