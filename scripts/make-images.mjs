// Regenerates the derived images in public/. Run after replacing public/vivek.webp:
//   node scripts/make-images.mjs
// `sharp` comes with Next.js, so there is nothing extra to install.
import sharp from "sharp";

// The hero shows a 4:5 crop from the top of the 2:3 portrait, at three widths.
const portrait = sharp("public/vivek.webp");
const { width } = await portrait.metadata();
for (const w of [480, 720, 1024]) {
  await portrait
    .clone()
    .extract({ left: 0, top: 0, width, height: Math.round(width * 1.25) })
    .resize(w)
    .webp({ quality: 80, effort: 6 })
    .toFile(`public/portrait-${w}.webp`);
}

// App icons. Rounded corners for browsers; edge to edge where the phone applies its own mask.
const icon = (radius) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="${radius}" fill="#08080a"/>
    <rect x="10" y="10" width="44" height="44" rx="8" fill="#ededf0"/>
    <path d="M22.6 20h2.9L32 38.4 38.5 20h2.9L33.6 42h-3.2z" fill="#08080a"/>
  </svg>`);
for (const [file, size, radius] of [
  ["icon-192.png", 192, 14],
  ["icon-512.png", 512, 14],
  ["icon-maskable-512.png", 512, 0],
  ["apple-icon.png", 180, 0],
]) {
  await sharp(icon(radius), { density: 600 }).resize(size).png({ palette: true }).toFile(`public/${file}`);
}
