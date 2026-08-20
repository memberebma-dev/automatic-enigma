# FieldFlow

A vertical micro-SaaS MVP for home service & trades businesses (plumbers,
HVAC, electricians, landscapers, cleaners). It replaces the
spreadsheet-plus-texting workflow with one system of record for jobs,
customers, and invoicing.

## Why this vertical

Home services & trades combines high structural margins with very low
software saturation: most of these businesses already take payments online
but few run dedicated software, and they pay for tools that directly save
billable time or prevent costly mistakes. The moat isn't features — it's
workflow specificity, accumulated job/customer history, and being the
system a shop can't afford to leave.

## Core workflow (MVP scope)

- **Customers** — contact info, service address, notes (gate codes, pets,
  access instructions).
- **Jobs** — scheduled against a customer, optionally assigned to a
  technician, with a status lifecycle:
  `SCHEDULED → IN_PROGRESS → COMPLETED → INVOICED → PAID` (or `CANCELED`).
- **Line items** — labor, parts, and fees recorded per job; they drive the
  invoice total.
- **Photo documentation** — before/after photos attached to a job.
- **Invoicing** — generate an invoice from a completed job's line items,
  then mark it paid.
- **Dashboard** — scheduled/in-progress counts, outstanding invoice total,
  and upcoming jobs at a glance.

Every model is scoped to an `Organization` (tenant), so each company's
techs, customers, and jobs are isolated from every other company.

## Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript + Tailwind CSS
- [Prisma](https://www.prisma.io) + PostgreSQL
- [NextAuth.js](https://authjs.dev) (credentials-based email/password auth)
- Server Actions for all mutations (no separate API layer)

## Getting started

### Prerequisites

- Node.js 20+
- A PostgreSQL database

### Setup

```bash
npm install
cp .env.example .env   # then fill in DATABASE_URL and AUTH_SECRET
npx prisma migrate dev
npm run db:seed        # optional: creates a demo org + login
npm run dev
```

The seed script creates a demo organization ("Rivera Plumbing & Heating")
with:

- Admin login: `jamie@riveraplumbing.test` / `password123`
- A scheduled job with no line items yet
- A completed job with line items, ready to invoice

Visit `http://localhost:3000`, sign in (or register a new company), and
you'll land on the dashboard.

### Useful commands

```bash
npm run dev       # start the dev server
npm run build     # production build
npm run lint      # eslint
npm run db:seed   # reset/seed demo data (org, customers, jobs)
npx prisma studio # browse the database
```

## Project structure

```
prisma/schema.prisma       Data model (Organization, User, Customer, Job,
                            JobPhoto, LineItem, Invoice)
src/app/(app)/              Authenticated app shell: dashboard, customers,
                            jobs, invoices
src/app/login, /register    Auth pages
src/lib/actions/            Server Actions (mutations), org-scoped
src/lib/auth.ts             NextAuth configuration
src/lib/session.ts          requireSession() helper for protected pages
```

## What's deliberately out of scope for this MVP

- Payments/Stripe integration for collecting invoice payments online
- SMS/email notifications to customers or techs
- Technician routing/mapping
- QuickBooks or calendar sync
- Multi-currency / per-jurisdiction tax rates (a single `taxRate` field
  exists on `Invoice` as a hook for this)

These map directly to the "high-margin add-ons" and "workflow embedding"
opportunities in the broader strategy — good next increments once the
core workflow is validated with real shops.
