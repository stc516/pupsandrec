# What you need to do (after repo automation)

The codebase now includes GPS wiring, docs, and `npm run check-env`. **You** still control accounts, keys, and store submission.

## 1. Local secrets

1. Copy `.env.example` → `.env` (if you have not).
2. Add real `SUPABASE_URL` and `SUPABASE_ANON_KEY` from [Supabase](https://supabase.com/dashboard) → Project Settings → API.
3. Add `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=` with your Google key (see `docs/SETUP_MAPS.md`).
4. Run:

   ```bash
   npm run check-env
   ```

   Fix anything it marks ✗. (If you are only testing Explore without Supabase: `npm run check-env:maps`.)

5. **Rebuild** the iOS/Android app (not only Metro). Native modules and env embedding require a full build:

   ```bash
   cd ios && pod install && cd ..
   npx react-native run-ios
   ```

   (You already have `pod install` after pulling; re-run if `package.json` native deps change.)

## 2. Google Cloud

Follow **`docs/SETUP_MAPS.md`**: enable Places + Geocoding + Static Maps, turn on billing, restrict the API key (iOS bundle id + API list). Read **`docs/MAPS_API_SECURITY.md`** for why restrictions matter.

## 3. Supabase

Align database tables and **RLS** with `src/services/*.ts`. Run the manual checklist in **`docs/SUPABASE_SMOKE_TEST.md`**.

## 4. Device testing

- **Explore** → Use location → allow permission → confirm list + map image load.
- **Activity → Start Walk** → Start GPS session → walk a minute → End session → confirm timer/distance → Save Walk.

## 5. App Store (when ready)

Use **`docs/PRIVACY_APP_STORE.md`** as a draft only: publish a real privacy URL, fill App Store Connect privacy labels, add support contact, then TestFlight → submit.
