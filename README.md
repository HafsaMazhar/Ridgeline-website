# Ridgeline CMS

Full-stack Next.js 15 (App Router) + Drizzle ORM + PostgreSQL implementation of the Ridgeline
CMS spec, built from the 57 audited HTML mockups + `ridgeline-cms-backend-spec.md`.

## Stack notes / deviations from the spec

- **Drizzle ORM, not Prisma.** Prisma's engine binaries download from `binaries.prisma.sh`,
  which was blocked in the sandbox this was built in. Drizzle is pure TS/JS with no native
  binary fetch and gives the same type-safe schema + migrations story. Swapping back to Prisma
  in an unrestricted environment is a mechanical, low-risk change if you prefer it.
- **Local Postgres 16**, not Supabase — same protocol, same SQL. Point `DATABASE_URL` at
  Supabase (or any Postgres) to move it there; no code changes needed.
- **Calculator pricing formulas are placeholders** (spec Gap G3). No real formulas existed in
  any mockup. Every `calculators.formula` JSON was back-calculated from the *static example
  numbers* shown in each mockup so the site "feels right" out of the box — not verified
  real-world contractor pricing. Edit via the admin Calculators panel, or directly in
  `scripts/seed.ts` before reseeding.
- **Media library** accepts an already-hosted URL rather than real file upload — no object
  storage (S3/Supabase Storage) credentials were available in the sandbox.
- **Email notifications** (new lead → admin email) are stubbed with a comment — no SMTP/Resend
  credentials configured.

## Getting started

```bash
npm install
# Point .env at your Postgres instance (a local one is fine)
npx drizzle-kit push        # create tables
npx tsx scripts/seed.ts     # populate with real content from the mockups
npm run dev
```

Visit http://localhost:3000 for the public site, http://localhost:3000/admin for the CMS.

## Admin login (seeded accounts, all share one dev password)

Password: `ridgeline-dev-2026`

| Email | Role |
|---|---|
| dana@ridgeline.co | admin |
| priya@ridgeline.co | editor |
| marcus@ridgeline.co | writer |
| sofia@ridgeline.co | seo |
| tom@ridgeline.co | reviewer |

**Change these before deploying anywhere real.**

## What's seeded

- 3 verticals, 3 pillar pages
- 20 calculators (16 form, 4 quiz) with fields + placeholder formulas
- 8 long-form guides
- 11 comparison pages (option-compare + provider-ranking)
- 4 cities (state → metro → city hierarchy: Texas → Houston Metro → Houston, and Austin)
- 5 providers, 4 team members, 5 legal pages, nav/footer, 4 ad slot configs

## Project structure

- `src/db/schema.ts` — full 26-table Drizzle schema
- `src/app/api/**` — 40+ REST routes (CRUD for every entity, compute engine, auth, versioning/rollback)
- `src/lib/auth.ts` — JWT/cookie sessions, 5-role permission model
- `src/lib/calc-engine.ts` — the placeholder pricing engine (see Gap G3 note above)
- `src/app/**` (non-api) — public site pages
- `src/app/admin/**` — CMS dashboard (in progress — see below)
- `scripts/seed.ts` — reseed-from-scratch script

## Admin dashboard — 14 panels, complete

Dashboard, Guides (incl. version history + one-click rollback), Pillar Pages, Calculators
(incl. formula-JSON editor), Comparisons, Provider Directory, Cities & Providers (incl. ranking
management), Team, Leads inbox (incl. CSV export), Media Library (incl. "where is this used"
lookup before delete), Ad Slots, Nav & Footer builder, Users & Roles, Site Settings.
Role-gated per the 5-role system (admin/editor/writer/seo/reviewer) — verified live: writers get
403 on admin-only actions, unauthenticated requests get 401/redirect to `/admin/login`.

Two real bugs found and fixed during testing:
1. The auto-generated `admin-users` API initially exposed bcrypt password hashes on GET with no
   auth check. Fixed — that endpoint is now admin-only and never selects the `passwordHash`
   column at all (not just filtered from the response).
2. Guide rollback crashed (`value.toISOString is not a function`) because timestamp fields
   stored in a JSONB snapshot come back out as plain strings, not Date objects, and Drizzle's
   pg date handling can't take a string where it expects a Date. Fixed by converting/dropping
   those fields explicitly before the restore.

## Known gaps / next steps

- No real file upload / image pipeline (media library accepts a hosted URL, see above).
- No automated tests yet.
- Rate limiting on `/api/leads` is in-memory (per-process) — fine for one server, swap for
  Redis before scaling horizontally.
- The visual page builder (locked 12-block drag-and-drop composer from the spec) has full API
  support (`pages`/`page_blocks` tables + routes, incl. reordering) but no drag-and-drop admin
  UI — blocks can be managed via the API directly in the meantime.
- SEO Tools panel (sitemap preview, per-page structured-data preview) not built — sitemap.xml
  and robots.txt both work automatically without it, this would just add a visual admin view.
- Admin CRUD forms are functional but plain — no drag-to-reorder, no rich text editor (guide
  body is raw HTML in a textarea), no image picker (paste-a-URL only).
