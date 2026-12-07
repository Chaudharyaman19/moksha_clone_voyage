// Writes the page seeds in ./pages into the website settings document (collection "settings").
// Only the page keys found in ./pages are set; every other setting stays as it is.
//
//   Dry run (shows what would change, writes nothing):
//     MONGODB_URI="mongodb://..." node seed/apply-seed.mjs
//   Write:
//     MONGODB_URI="mongodb://..." node seed/apply-seed.mjs --apply
//   Only some pages:
//     MONGODB_URI="mongodb://..." node seed/apply-seed.mjs --apply --only=landingPage,csrPage
//
// MONGODB_URI must be given on the command line on purpose (it is not read from any .env),
// so the target database is always a deliberate choice. Restart the backend afterwards:
// it keeps settings in memory for a short while.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(here, "..", "..", "moksha-backend-v1", "package.json"));
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Set MONGODB_URI, e.g. MONGODB_URI=\"mongodb://127.0.0.1:27017/moksha_sewa?replicaSet=rs0\" node seed/apply-seed.mjs");
  process.exit(1);
}
const apply = process.argv.includes("--apply");
const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const only = onlyArg ? new Set(onlyArg.slice("--only=".length).split(",").map((s) => s.trim()).filter(Boolean)) : null;

const pagesDir = join(here, "pages");
const update = {};
for (const file of readdirSync(pagesDir).filter((f) => f.endsWith(".json")).sort()) {
  const key = file.replace(/\.json$/, "");
  if (only && !only.has(key)) continue;
  update[key] = JSON.parse(readFileSync(join(pagesDir, file), "utf8"));
}
if (!Object.keys(update).length) {
  console.error("No page seeds selected.");
  process.exit(1);
}

const client = new MongoClient(uri);
try {
  await client.connect();
  const db = client.db();
  const settings = db.collection("settings");
  const current = await settings.findOne({});
  console.log(`Database: ${db.databaseName} | settings document: ${current ? current._id : "none (will be created)"}`);
  for (const [key, value] of Object.entries(update)) {
    const before = current?.[key]?.sections?.length;
    console.log(`  ${key.padEnd(28)} sections ${before ?? "-"} -> ${value.sections.length}`);
  }
  if (!apply) {
    console.log("\nDry run: nothing written. Add --apply to write.");
  } else {
    const filter = current ? { _id: current._id } : {};
    const extra = current ? {} : { $setOnInsert: { siteName: "Moksha Sewa", helplineNumber: "0000000000", createdAt: new Date() } };
    await settings.updateOne(filter, { $set: { ...update, updatedAt: new Date() }, ...extra }, { upsert: !current });
    console.log(`\nWritten: ${Object.keys(update).length} pages. Restart the backend to see them at once.`);
  }
} finally {
  await client.close();
}
