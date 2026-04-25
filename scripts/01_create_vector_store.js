import 'dotenv/config';
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function run() {
  const vs = await client.vectorStores.create({
    name: "TarimAsistani-Kaynaklar"
  });
  console.log("VECTOR_STORE_ID:", vs.id);
}

run();
