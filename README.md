# Global Pantry & Lifestyle Manual

A mobile-first, offline-capable Progressive Web App (PWA) built with **React**, **Vite**, **Tailwind CSS**, and **Lucide Icons**.

## Key Features (V1)
- **Offline-Ready License Gate**: Formats keys as `XXXX-XXXX-XXXX`, persists `isActive` + `device_id` in `localStorage`, and supports live Supabase verification (`src/lib/license.ts`) or local demo mode (`DEMO-2026-CHEF`).
- **Offline PWA + Auto-Update Architecture**: Includes `public/manifest.json`, `public/sw.js` (app shell, Nigerian tribe catalogs, visited image caching, and stale-while-revalidate `public/data/recipes.json`), and a non-intrusive update toast when a newer dataset `version` is published.
- **3 Mobile Navigation Tabs**:
  - **Nigerian Kitchen**: Search delicacies and filter by Igbo, Hausa, Yoruba, Itsekiri, or Etsako.
  - **Pantry Match**: Tap quick-pick staples or type ingredients to rank recipes into **Ready Now (100%)** and **Almost There (missing 1–2 items)** with `Missing:` chips.
  - **Timetable**: 4-question Role/Lifestyle Profile wizard generating a 7-day meal schedule, compiled weekly grocery checklist, and nutrition disclaimer.
- **Recipe Detail View**: Prep/cook times, macro estimates, allergen tags, pregnancy & food-safety cues, horizontal **Ingredient Visual Strip**, and tap-to-check cooking instructions.
- **Demo Preview + Daily Streaks**: Demo mode previews one delicacy from each launch tribe; 7-, 30-, and 60-day visit milestones open celebrations.

## Local Development
```bash
npm install
npm run dev
```
Use demo license key **`DEMO-2026-CHEF`** when Supabase environment variables are unset.

## Connecting Supabase (Production Licensing)
1. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Create the `license_keys` table in Supabase SQL Editor:
```sql
create table public.license_keys (
  key text primary key,
  is_active boolean not null default true,
  activated_at timestamptz,
  device_id text
);

-- Example test key
insert into public.license_keys (key, is_active) values ('CHEF-LIVE-2026', true);
```
3. Configure Row Level Security (RLS) policies appropriate for your storefront before launching publicly.

## Deploying to Vercel
Push this folder to GitHub and import it in [Vercel](https://vercel.com). `vercel.json` is preconfigured with SPA rewrites and proper cache headers for `sw.js` and `data/recipes.json`.
