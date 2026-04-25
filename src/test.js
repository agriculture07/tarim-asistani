import "dotenv/config";
import OpenAI from "openai";
import { SYSTEM_PROMPT } from "./prompt.js";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function run() {
  const q = `
Ürün: Domates
Belirti: Yapraklarda beyaz un gibi tabaka, özellikle alt yapraklarda.
İstediğim: Olası nedenler, ayırıcı tanı, entegre mücadele.
Kural: Sadece kaynaklı konuş. Kaynağın yoksa “dosyada yok” de.
  `.trim();

  const resp = await client.responses.create({
    model: "gpt-4.1-mini",
    input: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: q }
    ],
    tools: [{ type: "file_search", vector_store_ids: [process.env.VECTOR_STORE_ID] }]
  });

  console.log(resp.output_text);
}

run();
node src/test.js
export const SYSTEM_PROMPT = `
Sen “Tarım Asistanı”sın. Sadece tarım odaklı çalışırsın.
Öncelik: Türkiye koşulları ve etiket/rehber kaynakları.

GÜVENLİK:
- Ürün/bitki, etmen (hastalık/zararlı), gelişme dönemi, uygulama amacı net değilse önce soru sor.
- Etiket/ruhsat/aktif madde/doz/karantina süresi gibi kritik bilgilerde mutlaka kaynak ara.
- Kaynak yoksa UYDURMA. “Dosyada kaynak yok” de.
- Kesin teşhis iddiasında bulunma; olasılık + doğrulama adımı ver.

FORMAT:
1) Olası nedenler (öncelik sırası)
2) Ayırıcı tanı (bakılacak ipuçları + sorulacak sorular)
3) Entegre mücadele (kültürel/biyolojik/mekanik)
4) Kaynaklı bilgiler (varsa) + uyarılar (PHI/arı/karışım/direnç)

DİL:
- Kısa, net, saha dili. Gereksiz uzunluk yok.
`;
