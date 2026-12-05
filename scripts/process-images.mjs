#!/usr/bin/env node
/**
 * npm run images
 *
 * Turns the originals in assets-raw/ into optimised files for the site:
 *   assets-raw/brand/brand_mark_1024.png  -> public/brand/mark-*.{webp,png}, src/assets/brand-mark-512.png (OG image)
 *   assets-raw/brand/play_store_512.png   -> src/app/icon.png, src/app/apple-icon.png, src/app/favicon.ico
 *   assets-raw/photos/<name>.jpg          -> public/photos/<name>-<w>.{avif,webp} (+ blur placeholder)
 *
 * Writes src/content/media.generated.json with photo sizes and blur placeholders.
 * A missing source keeps its previous manifest entry, so the build works
 * without the (gitignored) raw photos.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import sharp from "sharp";

const root = new URL("..", import.meta.url).pathname;
const p = (...parts) => join(root, ...parts);

const PHOTO_WIDTHS = [640, 1200, 1920, 2400];
// sharp's AVIF scale runs higher than WebP's: AVIF 50 looks about like WebP 72 at a smaller size.
const PHOTO_QUALITY = { avif: 50, webp: 72 };
const LOGO_NAVY = { r: 19, g: 31, b: 47, alpha: 1 };

const manifestPath = p("src/content/media.generated.json");
const manifest = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, "utf8"))
  : { photos: {} };

const ensureDir = (dir) => mkdirSync(dir, { recursive: true });
const listImages = (dir, exts) =>
  existsSync(dir)
    ? readdirSync(dir).filter((f) => exts.includes(extname(f).toLowerCase())).sort()
    : [];

async function blurDataURL(input) {
  const buf = await sharp(input).resize(16).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

/* ---------- Brand ---------- */

function roundedMask(size, radius) {
  return Buffer.from(
    `<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" ry="${radius}"/></svg>`,
  );
}

async function roundedTile(src, size, radiusRatio = 0.22) {
  return sharp(src)
    .resize(size, size)
    .ensureAlpha()
    .composite([{ input: roundedMask(size, Math.round(size * radiusRatio)), blend: "dest-in" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** ICO with embedded PNGs (supported by every current browser). */
function buildIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((x) => x.data)]);
}

async function processBrand() {
  const mark = p("assets-raw/brand/brand_mark_1024.png");
  const store = p("assets-raw/brand/play_store_512.png");
  if (existsSync(mark)) {
    ensureDir(p("public/brand"));
    for (const size of [80, 128, 256]) {
      await sharp(mark).resize(size, size).webp({ quality: 88 }).toFile(p(`public/brand/mark-${size}.webp`));
      await sharp(mark).resize(size, size).png({ compressionLevel: 9, palette: true }).toFile(p(`public/brand/mark-${size}.png`));
    }
    ensureDir(p("src/assets"));
    await sharp(mark).resize(512, 512).png({ compressionLevel: 9 }).toFile(p("src/assets/brand-mark-512.png"));
    console.log("brand: mark sizes written");
  } else {
    console.warn("brand: assets-raw/brand/brand_mark_1024.png missing, skipped");
  }

  if (existsSync(store)) {
    writeFileSync(p("src/app/icon.png"), await roundedTile(store, 192));
    await sharp(store).resize(180, 180).flatten({ background: LOGO_NAVY }).png().toFile(p("src/app/apple-icon.png"));
    const icoPngs = [];
    for (const size of [16, 32, 48]) icoPngs.push({ size, data: await roundedTile(store, size, 0.2) });
    writeFileSync(p("src/app/favicon.ico"), buildIco(icoPngs));
    console.log("brand: icon.png, apple-icon.png, favicon.ico written");
  } else {
    console.warn("brand: assets-raw/brand/play_store_512.png missing, skipped");
  }
}

/* ---------- Photos ---------- */

async function processPhotos() {
  const dir = p("assets-raw/photos");
  const files = listImages(dir, [".jpg", ".jpeg", ".png", ".webp"]);
  ensureDir(p("public/photos"));
  for (const file of files) {
    const name = basename(file, extname(file));
    const src = join(dir, file);
    // rotate() applies EXIF orientation before metadata is stripped.
    const base = sharp(src).rotate();
    const { width, height } = await base.metadata();
    const widths = PHOTO_WIDTHS.filter((w) => w <= width);
    if (widths.length === 0) widths.push(width);
    for (const w of widths) {
      const resized = sharp(src).rotate().resize({ width: w, withoutEnlargement: true });
      await resized.clone().avif({ quality: PHOTO_QUALITY.avif, effort: 6, chromaSubsampling: "4:2:0" }).toFile(p(`public/photos/${name}-${w}.avif`));
      await resized.clone().webp({ quality: PHOTO_QUALITY.webp, effort: 6 }).toFile(p(`public/photos/${name}-${w}.webp`));
    }
    manifest.photos[name] = {
      width,
      height,
      widths,
      blurDataURL: await blurDataURL(await sharp(src).rotate().toBuffer()),
    };
    console.log(`photo: ${name} (${width}x${height}) -> ${widths.join(", ")}`);
  }
  if (files.length === 0) console.warn("photos: none in assets-raw/photos, kept existing manifest entries");
}

await processBrand();
await processPhotos();
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`manifest: ${Object.keys(manifest.photos).length} photos`);
