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
