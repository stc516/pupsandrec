# PackStride Mobile (React Native CLI)

Mobile app for **PackStride** built with React Native CLI, Zustand, and Supabase.

## Requirements

- Node 20+
- Xcode + CocoaPods (iOS)
- Android Studio / SDK (Android)

## Setup

```bash
npm install
cd ios && pod install && cd ..
```

Copy `.env.example` to `.env` and add Supabase (and optional Maps) keys. See `docs/NEXT_STEPS_OPERATOR.md`.

## Scripts

- `npm run android` / `npm run ios` — run the app
- `npm run lint` — ESLint
- `npm run check-env` — verify env vars are set (non-secret)
- `npm run test` — Jest

## Web

A companion web app may live in a separate repository; coordinate deployment with that repo’s README.
