<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/14W9qPMtXnWpz0k3GUa59spkXIBSXmowq

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Start the Firestore and Auth emulators (requires the Firebase CLI and JDK 21+; set `JAVA21_HOME` if your JDK 21 is not at `/opt/homebrew/opt/openjdk@21`):
   `npm run emulators`
4. On first run, seed the emulators with a local administrator account (credentials are in `scripts/seed-emulator.mjs`):
   `npm run seed`
5. Run the app:
   `npm run dev`

In dev mode the app uses the local Firestore and Auth emulators (UI at http://127.0.0.1:4000), never production data. The Firestore emulator enforces `firestore.rules`. Emulator data is kept in `.emulator-data/` between runs. Set `VITE_FIRESTORE_EMULATOR=off` in `.env.local` to connect to the real project instead.

## Events and venues

- `venues/` holds one seating plan per theatre (`rokoko.ts`, `mana.ts`). To add a theatre, add a file there.
- `events.ts` lists the events (title, date, venue, Firestore collection) and sets `ACTIVE_EVENT`. Change that one line to switch the app to another event; each event keeps its reservations in its own collection. `firestore.rules` opens only the active event's collection to visitors (older ones are for administrators only), so update `isActiveEventCollection()` there and deploy the rules at the same time.

## Deployment

- **Hosting** is deployed by GitHub Actions: every push to `main` goes live, every pull request gets a temporary preview URL. Both workflows run `npm run typecheck` and `npm run build` first. They need the repository secret `FIREBASE_SERVICE_ACCOUNT_SYSTEM_RESERVATION_8557B`, created by `firebase init hosting:github`.
- **Firestore rules** (`firestore.rules`) are not deployed by CI. After changing them, deploy by hand: `firebase deploy --only firestore:rules`.
- **Administrators** sign in with Firebase Auth (e-mail and password). An account is an administrator only if a document with its UID exists in the `admins` collection; create both in the Firebase console.

Note: confirming a reservation in the UI still sends a real e-mail through EmailJS, even in dev mode.
