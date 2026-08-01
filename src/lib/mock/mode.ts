/**
 * Preview/demo mode — lets you click through the entire app with fake,
 * in-memory data before a real Supabase project is wired up.
 *
 * Turn on: set NEXT_PUBLIC_MOCK=true in .env.local, restart `npm run dev`.
 * Turn off: remove the line (or set to false). This whole `lib/mock`
 * folder and its call sites (search for MOCK_MODE) can be deleted once
 * you no longer need it — nothing else in the app depends on it.
 */
export const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK === "true"
