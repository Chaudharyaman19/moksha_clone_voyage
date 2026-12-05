#!/usr/bin/env node
/**
 * Makes small WebP copies of every PNG / JPG / WebP in public/, so pages download a 30–80 KB
 * image instead of the original 0.5–2 MB file. The originals are never changed.
 *
 *   public/assets/x.png  →  public/_img/assets/x.png.640.webp, .1080.webp, .1920.webp, .<full>.webp
 *
 * proxy.ts serves these copies in place of the original URL (same URL, nothing in the pages
 * changes): `?w=640` from next/image gets the closest width, a plain <img> or CSS background
 * gets the full-size copy. Images without a copy are served as before.
 *
 * public/_img/manifest.json lists what exists. Re-running only redoes images whose content
 * changed (content hash), so it is cheap to run before every build. If sharp cannot be loaded
 * the script exits without error and the site simply keeps serving the originals.
 *
 *   node scripts/optimize-images.mjs          # update copies for new / changed images
 *   node scripts/optimize-images.mjs --force  # redo everything
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const OUT = join(PUBLIC, "_img");
const MANIFEST = join(OUT, "manifest.json");

/** Widths made for next/image (its srcset asks for 16…1920; the closest larger copy is served). */
const WIDTHS = [128, 256, 384, 640, 1080, 1920];
/** Largest copy, for plain <img> / CSS backgrounds that use the original URL without a width. */
const MAX_FULL_WIDTH = 2560;
const QUALITY = 80;
/** A copy is only kept when it is clearly smaller than the original. */
const MIN_SAVING = 0.9;
const RASTER = /\.(png|jpe?g|webp)$/i;
const SKIP_DIRS = new Set(["_img"]);

const force = process.argv.includes("--force");

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch (err) {
  console.warn(`[optimize-images] sharp is not available (${err.message}); originals stay in use.`);
  process.exit(0);
}
sharp.cache(false);
sharp.concurrency(2);

/** Public URL path of a file, e.g. /assets/x.png (what the browser requests, decoded). */
const urlPath = (abs) => "/" + relative(PUBLIC, abs).split(sep).join("/");
const outFile = (path, width) => join(OUT, ...`${path}.${width}.webp`.split("/").filter(Boolean));

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".")) continue;
    const abs = join(dir, name);
    const st = statSync(abs);
    if (st.isDirectory()) {
      if (dir === PUBLIC && SKIP_DIRS.has(name)) continue;
      walk(abs, files);
    } else if (RASTER.test(name)) {
      files.push(abs);
    }
  }
  return files;
}

const previous = !force && existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : { images: {} };
const images = {};
let made = 0;
let reused = 0;
let failed = 0;
let bytesBefore = 0;
let bytesAfter = 0;

const files = walk(PUBLIC);
for (const abs of files) {
  const path = urlPath(abs);
  const buf = readFileSync(abs);
  const hash = createHash("sha1").update(buf).digest("hex").slice(0, 10);
  const old = previous.images?.[path];

  if (old && old.hash === hash && old.widths.every((w) => existsSync(outFile(path, w)))) {
    images[path] = old;
    reused++;
    continue;
  }

  try {
    const meta = await sharp(buf, { failOn: "none" }).metadata();
    if (!meta.width || meta.pages > 1) continue; // animated or unreadable: keep the original
    const full = Math.min(meta.width, MAX_FULL_WIDTH);
    const targets = [...new Set([...WIDTHS.filter((w) => w < full), full])].sort((a, b) => a - b);
    const widths = [];
    for (const w of targets) {
      const out = await sharp(buf, { failOn: "none" })
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: QUALITY, alphaQuality: 90, effort: 4 })
        .toBuffer();
      // The original at this width would be roughly original × (w / width)²; keep the copy only if it is smaller.
      const scaled = buf.length * Math.min(1, (w / meta.width) ** 2);
      if (out.length > scaled * MIN_SAVING && w === full) continue;
      if (out.length >= buf.length * MIN_SAVING) continue;
      const file = outFile(path, w);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, out);
      widths.push(w);
      if (w === full) {
        bytesBefore += buf.length;
        bytesAfter += out.length;
      }
    }
    // Old copies of a changed image that are no longer made
    for (const w of old?.widths ?? []) if (!widths.includes(w)) rmSync(outFile(path, w), { force: true });
    if (widths.length) images[path] = { hash, width: meta.width, widths };
    made++;
  } catch (err) {
    failed++;
    console.warn(`[optimize-images] skipped ${path}: ${err.message}`);
  }
}

// Copies of images that were deleted from public/
for (const [path, entry] of Object.entries(previous.images ?? {})) {
  if (!images[path]) for (const w of entry.widths) rmSync(outFile(path, w), { force: true });
}

mkdirSync(OUT, { recursive: true });
const sorted = Object.fromEntries(Object.entries(images).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(MANIFEST, JSON.stringify({ version: 1, quality: QUALITY, images: sorted }, null, 0) + "\n");

const mb = (n) => (n / 1048576).toFixed(1);
console.log(
  `[optimize-images] ${files.length} images: ${made} processed, ${reused} unchanged, ${failed} failed. ` +
    (made ? `Full-size copies of processed images: ${mb(bytesBefore)} MB → ${mb(bytesAfter)} MB.` : "")
);
