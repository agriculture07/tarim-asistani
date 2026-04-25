import "dotenv/config";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function run() {
  console.log("✅ TEST başlıyor");
  console.log("API key var mı?", !!process.env.OPENAI_API_KEY);
  console.log("Vector store var mı?", !!process.env.VECTOR_STORE_ID);

  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY boş (.env kontrol)");
  if (!process.env.VECTOR_STORE_ID) throw new Error("VECTOR_STORE_ID boş (.env kontrol)");

  const question = "Domateste yaprakta beyaz un gibi tabaka var. Olası nedenler, ayırıcı tanı ve mücadele? Kaynaklı konuş.";

  console.log("➡️ İstek gönderiliyor...");

  const resp = await client.responses.create({
    model: "gpt-4.1-mini",
    input: [
      { role: "system", content: "Sadece tarım odaklı çalış. Kaynak yoksa uydurma." },
      { role: "user", content: question }
    ],
    tools: [{ type: "file_search", vector_store_ids: [process.env.VECTOR_STORE_ID] }]
  });

  console.log("✅ Yanıt geldi. output_text uzunluğu:", (resp.output_text || "").length);
  console.log("\n--- CEVAP ---\n");
  console.log(resp.output_text || "(output_text boş geldi)");
}

run().catch((e) => {
  console.error("❌ HATA:", e?.message || e);
});
