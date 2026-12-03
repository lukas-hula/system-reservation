// Seeds the local Firestore emulator with the document the admin login reads.
// Talks only to the emulator on 127.0.0.1; it cannot reach production.
import { readFileSync } from "node:fs";

const EMULATOR = "http://127.0.0.1:8080";
// Local-only admin password for the emulator. Not used anywhere else.
const LOCAL_ADMIN_PASSWORD = "local-admin";

const { projects } = JSON.parse(
  readFileSync(new URL("../.firebaserc", import.meta.url), "utf8"),
);
const url = `${EMULATOR}/v1/projects/${projects.default}/databases/(default)/documents/admin_config/settings`;

let res;
try {
  res = await fetch(url, {
    method: "PATCH",
    // "owner" is the emulator's built-in token that bypasses security rules.
    headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
    body: JSON.stringify({
      fields: { password: { stringValue: LOCAL_ADMIN_PASSWORD } },
    }),
  });
} catch {
  console.error(`Firestore emulator is not running on ${EMULATOR}. Start it with: npm run emulators`);
  process.exit(1);
}

if (!res.ok) {
  console.error(`Seeding failed: ${res.status} ${await res.text()}`);
  process.exit(1);
}
console.log("Seeded admin_config/settings in the Firestore emulator.");
