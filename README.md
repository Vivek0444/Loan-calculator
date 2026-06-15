# LoanPilot AI

A loan discovery, eligibility and lender-matching platform for the Indian market.
LoanPilot AI is a loan aggregator and Lending Service Provider, not a lender.
Borrowers never pay a fee; revenue comes from commissions paid by partner
banks and NBFCs.

This repository is being built in phases (see "Build phases" below). Phase 0
(this commit) sets up the project skeleton, design tokens, database schema and
tooling so every later phase can run end to end with mock providers and no
real credentials.

## Tech stack

- Next.js 15 (App Router) + TypeScript (strict)
- Tailwind CSS v4 + shadcn/ui (new-york/base-ui style)
- Framer Motion, Recharts, zustand, React Hook Form + Zod
- Supabase (Postgres, Storage), Clerk (auth/roles)
- next-intl (English, Hindi, Marathi - wired in Phase 8)
- @react-pdf/renderer, libphonenumber-js
- Vitest (unit) + Playwright (e2e)

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in Supabase/Clerk keys for full functionality
npm run dev
```

The app builds and runs with **no real API keys** - every paid integration
(OTP/SMS, WhatsApp, email, credit bureau, LLM) is implemented behind a
provider interface in `src/lib/providers` with a working mock. Supabase and
Clerk keys are required once those phases land (lead storage, staff/lender
auth); until then the marketing pages and engine run standalone.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest unit tests |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:e2e` | Playwright end-to-end tests (starts the dev server) |
| `npm run format` | Prettier write |
| `npm run format:check` | Prettier check |

## Environment variables

See `.env.example` for the full list. Summary:

| Variable | Required for | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | DB reads from the browser/server with RLS | From your Supabase project settings |
| `SUPABASE_SERVICE_ROLE_KEY` | Server Actions that bypass RLS (lead creation, consent ledger) | **Server only.** Never expose to the client |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | Staff CRM and lender portal auth | From your Clerk dashboard |
| `OTP_PROVIDER` | Mobile verification in the wizard | `mock` (default) logs the OTP to the server console and accepts `123456` |
| `WHATSAPP_PROVIDER` | WhatsApp assistant (Phase 8) | `mock` (default) |
| `EMAIL_PROVIDER` | Lead/notification emails | `mock` (default) |
| `BUREAU_PROVIDER` | Credit bureau pulls | `mock` (default) - v1 uses self-reported credit scores |
| `LLM_API_KEY` | AI chat advisor / credit coach | Without it the advisor falls back to canned, rules-based responses |

## What is mocked vs. what needs a real integration before production

Mocked today (safe to demo, nothing real happens):

- **OTP/SMS** - mock provider accepts a fixed code and logs to the console.
- **WhatsApp** - mock provider logs outgoing messages.
- **Email** - mock provider logs outgoing emails.
- **Credit bureau** - not called; credit score is self-reported by the borrower.
- **LLM chat advisor** - falls back to deterministic, rules-based replies grounded in the engine's `factors` output if `LLM_API_KEY` is unset.
- **Lender partners** - `supabase/seed.sql` contains fictional sample lenders and products for development only.

Needs a real integration before this can operate as a business (see the spec,
section 12, for the full list):

1. At least one signed DSA / partnership agreement with a bank or NBFC.
2. A DLT-registered SMS gateway for OTP in India.
3. A credit bureau API (CIBIL or Experian) for real credit scores.
4. A WhatsApp Business API provider.
5. Company registration, a DPDP-compliant privacy policy reviewed by a
   lawyer, and an appointed grievance officer.
6. Production hosting in an India region and a basic security review.

## Database (Supabase / Postgres)

Schema, RLS policies and helper functions live in `supabase/migrations/`.
Apply them in order with the Supabase CLI:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

Then seed fictional development data:

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
```

**Row Level Security**: every table has RLS enabled with no default access.
Staff (`admin`/`agent`) and `lender` roles authenticate via Clerk, configured
as a Supabase Third-Party Auth provider so `auth.jwt() ->> 'sub'` is the
Clerk user id (mapped to `app_users.clerk_id`). Borrowers have no direct table
access - the eligibility wizard writes through Server Actions using the
`SUPABASE_SERVICE_ROLE_KEY`, which bypasses RLS, after server-side Zod
validation. `consents` and `audit_logs` are append-only: no update or delete
policy exists for either table.

**Production hosting**: deploy the Supabase project in an India region to
satisfy data residency expectations for borrower PII.

## Compliance notes

- Aadhaar: only "available: yes/no" is ever captured. No raw Aadhaar number is
  stored anywhere in the schema.
- Mobile numbers are stored as a masked display value (`mobile_masked`) plus a
  one-way hash (`mobile_hash`) for dedup; the raw number is never persisted.
- Every eligibility result must be labelled as an indicative estimate, never a
  loan approval - see the exact disclaimer copy in `src/i18n/messages/en.json`
  under `legal`.

## Build phases

This project is built incrementally. Each phase ends with a passing
typecheck, lint, build and test run.

- [x] Phase 0 - Setup: repo, pinned stack, Tailwind design tokens, shadcn/ui,
      ESLint/Prettier, Vitest/Playwright scaffolding, env template, Supabase
      schema + RLS + seed data.
- [ ] Phase 1 - Marketing landing page
- [ ] Phase 2 - Lead capture and OTP (mocked)
- [ ] Phase 3 - Eligibility wizard (steps 2-9)
- [ ] Phase 4 - Eligibility engine and results
- [ ] Phase 5 - Lender matching
- [ ] Phase 6 - Admin CRM and analytics
- [ ] Phase 7 - AI chat advisor
- [ ] Phase 8 - PDF report, i18n (Hindi/Marathi), WhatsApp assistant, document upload
- [ ] Phase 9 - Lender portal
