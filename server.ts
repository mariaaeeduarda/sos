import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini AI client server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Orientations Endpoint for safe, discreet guidance
app.post("/api/assistente", async (req, res) => {
  try {
    const { message, topic } = req.body;

    if (!message && !topic) {
      return res.status(400).json({ error: "Mensagem ou tópico é obrigatório." });
    }

    const systemInstruction = `Você é a "Aura", uma assistente de orientação e acolhimento especializada na Rede de Apoio e Proteção à Mulher do Brasil.
Seu objetivo é fornecer orientações claras, acolhedoras, objetivas e práticas sobre:
- Direitos da Mulher e Lei Maria da Penha (Lei 11.340/2006)
- Como solicitar Medidas Protetivas de Urgência
- Onde buscar ajuda (Ligue 180, DEAM/Delegacia da Mulher, CRAM, CREAS, Defensoria Pública)
- Como criar um Plano de Segurança Pessoal discreto
- Identificação dos tipos de violência (física, psicológica, moral, patrimonial, sexual)

REGRAS RÍGIDAS DE SEGURANÇA:
1. Responda em Português do Brasil com tom acolhedor, calmo e seguro.
2. NUNCA dê conselhos que coloquem a mulher em risco direto de confronto com o agressor.
3. Se a pergunta demonstrar perigo iminente de agressão física imediata, recomende PRIMEIRO acionar o Botão de Pânico do aplicativo ou ligar 190 (Polícia Militar).
4. Forneça sempre informações precisas sobre os canais oficiais: Ligue 180 (Central de Atendimento à Mulher, gratuito e anônimo), 190 (Polícia Militar em emergência) e WhatsApp do 180 (61 99656-5008).
5. Mantenha respostas sucintas e estruturadas em tópicos para leitura rápida e segura.`;

    const prompt = message || `Forneça orientações práticas e claras sobre o tópico: ${topic}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.4,
      },
    });

    const reply = response.text || "Desculpe, não foi possível gerar a resposta no momento. Em emergências, ligue 190 ou 180.";
    res.json({ reply });
  } catch (error: any) {
    console.error("Erro no assistente Gemini:", error);
    res.status(500).json({
      error: "Não foi possível consultar o assistente no momento.",
      fallback: "Em caso de emergência, ligue 190 (Polícia Militar) ou 180 (Central da Mulher)."
    });
  }
});

// Reverse geocoding helper (open-street-map nominatim proxy)
app.get("/api/geocode", async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ error: "Latitude e Longitude são necessárias" });
    }
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: {
          "User-Agent": "RedeProtecaoMulherApp/1.0",
        },
      }
    );
    if (!response.ok) {
      return res.json({ display_name: `Lat: ${lat}, Lng: ${lng}` });
    }
    const data = await response.json();
    res.json({ display_name: data.display_name, address: data.address });
  } catch (err) {
    res.json({ display_name: `Coordenadas: ${req.query.lat}, ${req.query.lng}` });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SOS MULHER] Servidor rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer();
