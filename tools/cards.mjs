import sharp from "sharp";
import { readdir, mkdir } from "node:fs/promises";
import { dirname, sep } from "node:path";
await mkdir("dist/cards", { recursive: true });
for (const path of await readdir("dist", { recursive: true })) {
  if (!path.endsWith("index.html") && path !== "404.html") continue;
  const key =
    path === "404.html"
      ? "404"
      : path === "index.html"
        ? "home"
        : dirname(path).split(sep).join("-");
  if (!/^[\w-]+$/.test(key)) continue;
  const name =
    key
      .replace(/^en(-|$)/, "")
      .replace(/^(favorites-works-|favorites-music-|posts-)/, "")
      .replaceAll("-", " ") || "home";
  const svg = Buffer.from(
    `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="#102b3c" opacity=".4"/><g fill="white" font-family="sans-serif"><text x="85" y="110" font-size="32">WANGLES   /   ${key.startsWith("en") ? "EN" : "ZH"}</text><text x="80" y="493" font-size="${Math.min(85, 1450 / name.length)}">${name.toUpperCase()}</text><path d="M85 542h1020" stroke="#fff"/></g></svg>`,
  );
  await sharp(
    "public/assets/" +
      (key.includes("rain-and")
        ? "essay-platform"
        : key.includes("favorites")
          ? "your-name-dusk"
          : "after-rain") +
      ".webp",
  )
    .resize(1200, 630)
    .composite([{ input: svg }])
    .jpeg({ quality: 82 })
    .toFile("dist/cards/" + key + ".jpg");
}
