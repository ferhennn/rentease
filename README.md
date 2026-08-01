# RentEase — Property Management System (Phase 1)

Simple rent, electricity, and tenant tracking for a small landlord. Built with
Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, and Supabase.

## What's included (Phase 1)

- Email/password login (Supabase Auth)
- Dashboard: summary cards, quick actions, recent activity, upcoming dues
- Tenants: add / edit / archive, search & filter, full profile
- Payments: record rent + electricity + late fee/discount per month, partial
  payments, auto-calculated total/balance/status, history with filters
- Electricity: meter readings with auto-calculated units & bill, history
- Settings: property name, default rent due day, default electricity price,
  dark mode
- Mobile-first UI: bottom navigation, single-column forms, 48px+ touch
  targets, sticky save buttons — sidebar navigation on desktop

**Coming later:** documents, notes, PDF reports/receipts, WhatsApp click-to-chat
reminders, dashboard charts, PWA/offline support, manager role. The database
schema for all of these already exists (see `supabase/schema.sql`) so no
migration will be needed when they're built.

## Setup

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a free project, then open
**Project Settings → API** and copy:

- Project URL
- `anon` public key
- `service_role` key (keep this secret — never expose it to the browser)

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in the three values from step 1.

### 3. Run the database schema

Open **SQL Editor** in your Supabase dashboard, paste the contents of
`supabase/schema.sql`, and run it. This creates all tables, enums, triggers,
row-level security policies, and storage buckets.

### 4. Create your login

Go to **Authentication → Users → Add user** and create yourself an
email/password account. A matching `profiles` row is created automatically.

### 5. (Optional) Load sample data

Paste `supabase/seed.sql` into the SQL Editor and run it — creates a sample
property with two tenants (Rahul, Aman), one electricity reading and one
payment each, so you can see the app populated before adding real data.

### 6. Install and run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`, log in, and you're set. Your first login
automatically creates your property record if `seed.sql` wasn't run.

## Project structure

```
src/
  app/            routes (App Router) — (auth) and (app) route groups
  components/     layout (nav/shell) + shared UI + shadcn/ui primitives
  features/       one folder per domain: tenants, payments, electricity,
                  settings, dashboard — each with schema.ts, queries.ts,
                  actions.ts, components/
  lib/            supabase clients, calculations, formatting, activity log
supabase/
  schema.sql      full database schema — run once
  seed.sql        optional sample data
```

## Currency & locale

All amounts are in Indian Rupees (₹) with `en-IN` formatting.
