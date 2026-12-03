// Seeds the local emulators with an administrator account for the admin login.
// Talks only to the emulators on 127.0.0.1; it cannot reach production.
import { readFileSync } from "node:fs";

const AUTH_EMULATOR = "http://127.0.0.1:9099";
const FIRESTORE_EMULATOR = "http://127.0.0.1:8080";

// Local-only administrator for the emulators. Not used anywhere else.
const LOCAL_ADMIN_EMAIL = "admin@example.com";
const LOCAL_ADMIN_PASSWORD = "local-admin";

const { projects } = JSON.parse(
  readFileSync(new URL("../.firebaserc", import.meta.url), "utf8"),
);

const post = async (url, body, headers = {}) => {
  try {
    return await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
  } catch {
    console.error("The emulators are not running. Start them with: npm run emulators");
    process.exit(1);
  }
};

// The Auth emulator accepts any API key.
const authUrl = (method) =>
  `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:${method}?key=local`;
const credentials = { email: LOCAL_ADMIN_EMAIL, password: LOCAL_ADMIN_PASSWORD, returnSecureToken: true };

// Create the account, or sign in when an earlier run already created it.
let res = await post(authUrl("signUp"), credentials);
if (!res.ok) res = await post(authUrl("signInWithPassword"), credentials);
if (!res.ok) {
  console.error(`Creating the local administrator failed: ${res.status} ${await res.text()}`);
  process.exit(1);
}
const { localId: uid } = await res.json();

// List the account in "admins". "owner" is the emulator's built-in token that bypasses security rules.
res = await fetch(
  `${FIRESTORE_EMULATOR}/v1/projects/${projects.default}/databases/(default)/documents/admins/${uid}`,
  {
    method: "PATCH",
    headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
    body: JSON.stringify({ fields: { email: { stringValue: LOCAL_ADMIN_EMAIL } } }),
  },
);
if (!res.ok) {
  console.error(`Seeding failed: ${res.status} ${await res.text()}`);
  process.exit(1);
}
console.log(`Seeded local administrator ${LOCAL_ADMIN_EMAIL} (password is in scripts/seed-emulator.mjs).`);
