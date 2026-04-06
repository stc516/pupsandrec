# Supabase smoke test (manual)

Run this after `SUPABASE_URL` and `SUPABASE_ANON_KEY` are set in `.env` and tables match what `src/services/*` expect.

## Preconditions

```bash
node scripts/check-env.mjs
```

Rebuild the app so Supabase env is embedded.

## Steps

1. **Sign up / sign in** in the app (email flow you implemented).
2. **Create a pet** (name, breed, etc.).
3. **Log an activity** (Activity → Start Walk → save, or equivalent).
4. In **Supabase Dashboard** → **Table Editor**:
   - Confirm a row in `pets` for your `user_id`.
   - Confirm a row in `activities` (or your actual table name) linked to that pet.

## If something fails

- **RLS**: Policies must allow `insert`/`select` for `auth.uid()` on `pets`, `activities`, etc.
- **Schema**: Compare columns to `mapPetRow` / `toActivityInsert` in `src/services/pets.ts` and `src/services/activity.ts`.
- **Network**: Device/simulator must reach `*.supabase.co`.

Record errors from the app or Supabase logs in your issue tracker.
