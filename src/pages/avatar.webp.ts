import sharp from "sharp";

// Keep the public, full-size blogroll image at its existing URL.
export async function GET() {
  const bytes = await sharp("public/assets/muichiro-hero.png")
    .resize({ width: 720, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toBuffer();
  return new Response(new Uint8Array(bytes), {
    headers: { "Content-Type": "image/webp" },
  });
}
