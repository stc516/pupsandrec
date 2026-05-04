# Google Maps & Explore

The **Explore** screen uses three Google APIs (same key is fine if all are enabled):

| API | Used for |
|-----|----------|
| **Places API** (Nearby Search) | Dog parks, trails, etc. |
| **Geocoding API** | City / ZIP → map center |
| **Maps Static API** | Preview image + markers |

## Console setup

1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → **Enable APIs** for the three above.
2. **Billing** must be enabled on the project.
3. APIs & Services → **Credentials** → Create **API key**.
4. **Restrict key** (recommended before App Store):
   - Application restriction: **iOS apps** → add your bundle id (e.g. `org.reactjs.native.example.PackStride` or your real id).
   - API restriction: restrict to the three APIs above.

## App env

Copy `.env.example` → `.env` and set **one** of:

- `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` — preferred for this repo (`babel-plugin` reads `.env` into `@env` / `process.env` at bundle time).
- or `GOOGLE_MAPS_API_KEY` / `VITE_GOOGLE_MAPS_API_KEY` (also checked in `ExploreScreen.tsx`).

After changing `.env`, **rebuild** the native app (not only Metro refresh).

## Verify

```bash
node scripts/check-env.mjs
```

Open **Explore** → **Use location** or search a city. If you see `REQUEST_DENIED`, see `docs/MAPS_API_SECURITY.md`.
