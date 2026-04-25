import "dotenv/config";
import fs from "fs";
import path from "path";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const VECTOR_STORE_ID = process.env.VECTOR_STORE_ID;

// Hem data/kaynaklar'ı hem proje kökünü tara
const SEARCH_DIRS = [
  path.join(process.cwd(), "data", "kaynaklar"),
  process.cwd(),
];

const SKIP_DIRS = new Set(["node_modules", ".git"]);

function walk(dir, out) {
  if (!fs.existsSync(dir)) return;

  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;

    const full = path.join(dir, name);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      walk(full, out);
    } else if (name.toLowerCase().endsWith(".pdf")) {
      out.push(full);
    }
  }
}

async function run() {
  if (!process.env.OPENAI_API_KEY) {
    console.error("❌ OPENAI_API_KEY yok (.env kontrol et)");
    return;
  }
  if (!VECTOR_STORE_ID) {
    console.error("❌ VECTOR_STORE_ID yok (.env kontrol et)");
    return;
  }

  const pdfs = [];
  for (const d of SEARCH_DIRS) walk(d, pdfs);

  // Aynı dosya iki yerde bulunursa tekrarları temizle
  const uniquePdfs = Array.from(new Set(pdfs));

  console.log("📂 Taranan klasörler:");
  SEARCH_DIRS.forEach(d => console.log(" -", d));
  console.log("📄 Bulunan PDF sayısı:", uniquePdfs.length);

  if (uniquePdfs.length === 0) {
    console.log("❗ PDF bulunamadı. PDF'leri data/kaynaklar altına koyabilirsin.");
    return;
  }

  for (const p of uniquePdfs) {
    console.log("⬆️ Yükleniyor:", path.basename(p));

    const up = await client.files.create({
      file: fs.createReadStream(p),
      purpose: "assistants",
    });

    await client.vectorStores.files.create(VECTOR_STORE_ID, { file_id: up.id });

    console.log("✅ Eklendi:", path.basename(p));
  }

  console.log("🎉 TÜM PDF’LER YÜKLENDİ");
}

run().catch((e) => {
  console.error("❌ Hata:", e?.message || e);
});
