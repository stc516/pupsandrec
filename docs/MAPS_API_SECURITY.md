# Maps API key security

## Current behavior

`ExploreScreen` calls Google **Places**, **Geocoding**, and **Static Maps** **from the app** using the API key bundled at build time. That means:

- Anyone can extract the key from the binary.
- You **must** use **restricted keys** (iOS bundle ID + limited APIs) to limit abuse.
- Heavy usage still bills your Google Cloud project.

## Production-hardening (manual)

Best practice is a **small backend** that holds a **server key** (or keyless + Places API New with service account, per current Google docs):

1. **Supabase Edge Function** (or any HTTPS endpoint) accepts `lat`, `lng`, `radius`, `types` from the app.
2. Function calls Google with a **secret** key stored in Supabase secrets.
3. App calls **your** URL with the user’s session (optional) instead of Google directly.

This repo does **not** ship that proxy yet; add it when you scale or see key abuse.

## Quick checklist

- [ ] Billing on
- [ ] Places + Geocoding + Static Maps enabled
- [ ] Key restricted by iOS bundle + API list
- [ ] Monitor quotas in Google Cloud Console
