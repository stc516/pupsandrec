# Pups & Rec Mobile (React Native CLI)

Mobile app for Pups & Rec built with React Native CLI, Zustand, and Supabase.

## Run Locally

```sh
npm install
npm run start -- --reset-cache
```

In a second terminal:

```sh
npm run ios
# or
npm run android
```

## Important Repo Separation

- This repository is **mobile-only**.
- It should deploy through iOS/Android distribution flows (TestFlight / Play testing), **not Vercel**.
- Web deployments live in the separate web repository (`pupsandrecwebapp`).

## Git Branch Recommendation

- Keep mobile work on a feature branch (for example `feature/mobile-parity`).
- Run smoke tests before merging to `main`.

## Pre-Tester Technical Checklist

- Fresh boot with clean Metro cache (`npm run start -- --reset-cache`)
- Auth cycle: sign up/login -> relaunch -> sign out -> sign in as another user
- Cross-user data isolation check for pets/journal/activity/feed/medical/reminders
- One create/edit/delete pass in each domain
