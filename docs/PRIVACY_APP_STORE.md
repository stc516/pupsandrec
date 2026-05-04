# Privacy & App Store (draft — you must publish & review)

Use this as a **starting outline** for your public privacy policy and App Store “App Privacy” answers. **Not legal advice.**

## Data the app may collect

| Data | Why (typical) |
|------|----------------|
| **Account (email)** | Sign in via Supabase Auth |
| **Pet profiles** | Names, breeds, notes, optional photo URLs |
| **Activities** | Walk duration, distance, type, timestamps |
| **Location (when in use)** | Walk tracking + Explore nearby places |
| **Health / reminders / journal** | If user enters them |

## Permissions

- **Location when in use** — GPS walks + Explore (see `Info.plist` / Android manifest strings).

## Third parties

- **Supabase** — hosting, auth, database (your project region / DPA per Supabase).
- **Google Maps Platform** — geocoding, places, static maps (Google’s terms + privacy policy).

## Your tasks before App Store

1. Host a **Privacy Policy URL** (your site, GitHub Pages, Notion public page, etc.) and link it in App Store Connect.
2. Complete **App Privacy** labels to match what you actually collect in production.
3. Add a **support URL or email** in App Store Connect.
4. If you add analytics or ads, disclose them explicitly.

## In-app (optional later)

Consider a **Settings → Privacy & data** row linking to the policy and describing location use in plain language.
