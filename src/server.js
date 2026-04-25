import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import qrcode from "qrcode-terminal";
import { SYSTEM_PROMPT } from "./prompt.js";

const app = express();
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// ANA SAYFA (tarayıcıdan görünmesi için)
app.get("/", (req, res) => {
  res.send(`
    <html>
    <head>
      <title>Tarım Asistanı</title>
      <meta charset="utf-8"/>
    </head>
    <body style="font-family:Arial; max-width:900px; margin:40px auto;">
      <h2>🌱 Tarım Asistanı</h2>
      <textarea id="q" style="width:100%;height:120px;"></textarea><br><br>
      <button onclick="ask()">Sor</button>
      <pre id="out"></pre>

      <script>
        async function ask(){
          const q = document.getElementById("q").value;
          const r = await fetch("/ask", {
            method:"POST",
            headers:{ "Content-Type":"application/json" },
            body:JSON.stringify({ question:q })
          });
          const d = await r.json();
          document.getElementById("out").innerText = d.answer || d.error;
        }
      </script>
    </body>
    </html>
  `);
});

// SORU ENDPOINTİ
app.post("/ask", async (req, res) => {
  try {
    const question = req.body.question;

    if (!question) {
      return res.json({ error: "Soru boş" });
    }

    const resp = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: question }
      ],
      tools: [
        {
          type: "file_search",
          vector_store_ids: [process.env.VECTOR_STORE_ID]
        }
      ]
    });

    res.json({
      answer: resp.output_text || "Cevap üretilemedi"
    });

  } catch (e) {
    res.json({ error: e.message });
  }
});

// SERVER BAŞLAT
const PORT = 3000;

app.listen(PORT, () => {
const HOST = "192.168.1.106"; //
const url = `http://${HOST}:${PORT}`;
  console.log("✅ SERVER ÇALIŞIYOR →", url);
  console.log("📱 QR KOD (telefonla okut):");
  qrcode.generate(url, { small: true });
});
