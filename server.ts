import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import admin from 'firebase-admin';
import rateLimit from 'express-rate-limit';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Firebase Admin Initialization
if (process.env.VITE_FIREBASE_PROJECT_ID && !admin.apps.length) {
  admin.initializeApp({
    projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  });
} else if (!admin.apps.length) {
  // Configuração fallback
  admin.initializeApp();
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Rate limiting setup
const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 30, // Limite de 30 requisições por IP a cada 15 min
  message: 'Muitas requisições deste IP, tente novamente mais tarde.'
});

// Middleware de autenticação
const verifyToken = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido ou inválido' });
  }

  const idToken = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    (req as any).user = decodedToken;
    next();
  } catch (error) {
    console.error('Erro na verificação do token:', error);
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
};

// API healthcheck
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Gemini AI Chat Guidance Endpoint
app.post('/api/chat', chatLimiter, verifyToken, async (req, res) => {
  try {
    const { messages, topic } = req.body;
    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';

    if (!apiKey) {
      return res.status(200).json({
        reply: "Para atendimento emergencial imediato ligue 190 (Polícia) ou 180 (Central da Mulher). Como posso te orientar sobre segurança, medidas protetivas ou direitos hoje?"
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const systemPrompt = `Você é a Assistente Virtual Confidencial da Rede de Proteção à Mulher (SOS Mulher Brasil).
Seu objetivo é fornecer acolhimento respeitoso, orientações jurídicas claras sobre a Lei Maria da Penha (Lei nº 11.340/2006), medidas protetivas de urgência, direitos da mulher, contatos de órgãos oficiais (180, 190, DEAM, CRAM, Defensoria Pública) e passos de segurança.
Diretrizes:
- Seja acolhedora, empática, firme e segura.
- NUNCA julgue a usuária.
- Em caso de risco iminente ou violência física/ameaça ativa em curso, recomende imediatamente acionar o 190 (Polícia Militar) ou o Botão de Pânico do aplicativo.
- Explique de maneira simples como pedir medida protetiva sem necessidade inicial de advogado através da DEAM ou Defensoria.
- Forneça respostas organizadas em tópicos curtos e práticos.
- Responda em Português do Brasil.`;

    const userLastMessage = messages && messages.length > 0 ? messages[messages.length - 1].content : topic || 'Como posso buscar ajuda segura?';
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { role: 'user', parts: [{ text: `${systemPrompt}\n\nPergunta da usuária:\n${userLastMessage}` }] }
      ]
    });

    const reply = response.text || "Estou aqui para te apoiar. Se você estiver em perigo imediato, disque 190.";
    return res.json({ reply });
  } catch (error: any) {
    console.error("AI Error:", error);
    return res.status(200).json({
      reply: "Estou aqui com você. Em caso de perigo urgente, disque 190 ou 180. Como posso te auxiliar com seus direitos ou proteção?"
    });
  }
});

// Production static file serving
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`SOS Mulher Server running on port ${PORT}`);
});
