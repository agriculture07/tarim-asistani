import 'dotenv/config';
import fs from "fs";
import path from "path";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const VECTOR_STORE_ID = process.env.VECTOR_STORE_ID;
const BASE_DIR = path.join(process.cwd(), "data", "kaynaklar");

async function run() {
  if (!VECTOR_STORE_ID) {
    console.error("VECTOR_STORE_ID yok (.env.local kontrol et)");
    return;
  }

  const files = [];

  function walk(dir) {
    const list = fs.readdirSync(dir);
    list.forEach(file => {
      const full = path.join(dir, file);
      if (fs.statSync(full).isDirectory()) {
        walk(full);
      } else if (file.toLowerCase().endsWith(".pdf")) {
        files.push(full);
      }
    });
  }

  walk(BASE_DIR);

  if (files.length === 0) {
    console.log("PDF bulunamadı:", BASE_DIR);
    return;
  }

  console.log(`Bulunan PDF sayısı: ${files.length}`);

  for (const filePath of files) {
    const fileName = path.basename(filePath);

    console.log("Yükleniyor:", fileName);

    const uploaded = await client.files.create({
      file: fs.createReadStream(filePath),
      purpose: "assistants"
    });

    await client.vectorStores.files.create(VECTOR_STORE_ID, {
      file_id: uploaded.id
    });

    console.log("Eklendi ✅:", fileName);
  }

  console.log("🎉 TÜM PDF'LER DEPOYA YÜKLENDİ");
}

run();
data\kaynaklar\gubre\
4_ Toprak Bozulması ve Islahı Dersi_EROZYON_ 2023-2024_GÜZ.pdf
