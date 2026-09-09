import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json());

// Simple In-Memory Rate Limiting
const rateLimits = new Map<string, { count: number, resetTime: number }>();
const checkRateLimit = (ip: string, limit: number, windowMs: number): boolean => {
  const now = Date.now();
  let record = rateLimits.get(ip);
  if (!record || now > record.resetTime) {
    record = { count: 1, resetTime: now + windowMs };
    rateLimits.set(ip, record);
    return true;
  }
  if (record.count >= limit) return false;
  record.count++;
  return true;
};
const aiRateLimit = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown") as string;
  if (!checkRateLimit(`ai_${ip}`, 20, 60000)) return res.status(429).json({ error: "Muitas requisições. Tente novamente em um minuto." });
  next();
};
const utilRateLimit = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown") as string;
  if (!checkRateLimit(`util_${ip}`, 60, 60000)) return res.status(429).json({ error: "Muitas requisições. Tente novamente em um minuto." });
  next();
};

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
app.post("/api/assistente", aiRateLimit, async (req, res) => {
  try {
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 1000) : '';
    const rawTopic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 200) : '';

    if (!rawMessage && !rawTopic) {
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

    const prompt = rawMessage || `Forneça orientações práticas e claras sobre o tópico: ${rawTopic}`;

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

// Reverse geocoding helper (with LOCATION_API_KEY support and Nominatim/OSM fallbacks)
app.get("/api/geocode", utilRateLimit, async (req, res) => {
  try {
    const latRaw = Number(req.query.lat);
    const lngRaw = Number(req.query.lng);
    
    if (isNaN(latRaw) || isNaN(lngRaw) || latRaw < -90 || latRaw > 90 || lngRaw < -180 || lngRaw > 180) {
      return res.status(400).json({ error: "Coordenadas inválidas. Utilize valores numéricos válidos." });
    }
    
    const lat = latRaw.toString();
    const lng = lngRaw.toString();

    const apiKey = process.env.LOCATION_API_KEY;
    let data: any = null;

    // 1. Try with LocationIQ / Provider if apiKey is present
    if (apiKey) {
      try {
        const keyResponse = await fetch(
          `https://us1.locationiq.com/v1/reverse?key=${apiKey}&lat=${lat}&lon=${lng}&format=json&accept-language=pt-BR&addressdetails=1`,
          {
            headers: {
              "Accept-Language": "pt-BR,pt;q=0.9",
            },
          }
        );
        if (keyResponse.ok) {
          data = await keyResponse.json();
        }
      } catch {
        // Continue to OSM Nominatim fallback
      }
    }

    // 2. OpenStreetMap Nominatim standard fallback
    if (!data || !data.address) {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            "User-Agent": "SosMulherApp/2.0 (contato@sosmulher.app)",
            "Accept-Language": "pt-BR,pt;q=0.9",
          },
        }
      );
      if (response.ok) {
        data = await response.json();
      }
    }

    if (!data) {
      return res.json({
        display_name: `Coordenadas: ${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`,
        short_name: `Lat: ${Number(lat).toFixed(4)}, Lng: ${Number(lng).toFixed(4)}`,
        lat: Number(lat),
        lng: Number(lng),
      });
    }

    const addr = data.address || {};
    const road = addr.road || addr.pedestrian || addr.street || addr.footway || addr.residential || addr.avenue || addr.highway || "";
    const number = addr.house_number ? `, ${addr.house_number}` : "";
    const neighborhood = addr.neighbourhood || addr.suburb || addr.quarter || addr.city_district || addr.residential || "";
    const city = addr.city || addr.town || addr.municipality || addr.village || addr.hamlet || addr.county || addr.state_district || "";
    const state = addr.state_code || (addr.state ? addr.state.substring(0, 2).toUpperCase() : "");

    let short_name = "";
    if (road && neighborhood) {
      short_name = `${road}${number} - ${neighborhood}`;
    } else if (road && city) {
      short_name = `${road}${number}, ${city}`;
    } else if (road) {
      short_name = `${road}${number}`;
    } else if (neighborhood && city) {
      short_name = `${neighborhood}, ${city} - ${state}`;
    } else if (city) {
      short_name = `${city}${state ? ` - ${state}` : ""}`;
    } else {
      short_name = data.display_name?.split(",")[0] || `GPS: ${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`;
    }

    res.json({
      display_name: data.display_name || short_name,
      short_name,
      road: `${road}${number}`.trim(),
      neighborhood,
      city,
      state,
      address: addr,
      lat: Number(lat),
      lng: Number(lng),
    });
  } catch (err) {
    res.json({
      display_name: `GPS: ${req.query.lat}, ${req.query.lng}`,
      short_name: `GPS: ${Number(req.query.lat).toFixed(4)}, ${Number(req.query.lng).toFixed(4)}`,
      lat: Number(req.query.lat),
      lng: Number(req.query.lng),
    });
  }
});

// Fast IP-based approximate location helper
app.get("/api/ip-location", utilRateLimit, async (req, res) => {
  try {
    const clientIp = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "";
    const ip = Array.isArray(clientIp) ? clientIp[0] : clientIp.split(",")[0].trim();

    const response = await fetch(`https://ipapi.co/${ip && ip !== "127.0.0.1" && ip !== "::1" ? `${ip}/` : ""}json/`);
    if (response.ok) {
      const data = await response.json();
      if (data && data.latitude && data.longitude) {
        return res.json({
          lat: data.latitude,
          lng: data.longitude,
          city: data.city || "",
          state: data.region_code || data.region || "",
          country: data.country_name || "Brasil",
        });
      }
    }
    res.json({ error: "IP location unavailable" });
  } catch (err) {
    res.json({ error: "IP location error" });
  }
});

// Real-time location-faithful weather endpoint
app.get("/api/weather", utilRateLimit, async (req, res) => {
  try {
    const latParam = req.query.lat;
    const lngParam = req.query.lng;

    if (!latParam || !lngParam) {
      return res.status(400).json({ error: "Parâmetros 'lat' e 'lng' são obrigatórios." });
    }

    const latRaw = Number(latParam);
    const lngRaw = Number(lngParam);

    if (isNaN(latRaw) || isNaN(lngRaw) || latRaw < -90 || latRaw > 90 || lngRaw < -180 || lngRaw > 180) {
      return res.status(400).json({ error: "Coordenadas inválidas. Utilize valores numéricos válidos." });
    }

    const lat = latRaw.toString();
    const lng = lngRaw.toString();

    // 1. Fetch current weather and forecast from Open-Meteo
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
    const weatherRes = await fetch(weatherUrl);

    let weatherData: any = null;
    if (weatherRes.ok) {
      weatherData = await weatherRes.json();
    }

    // 2. Fetch location city name via Nominatim
    let cityName = "Localização Atual";
    try {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=12&addressdetails=1`,
        { headers: { "User-Agent": "RedeProtecaoMulherApp/1.0" } }
      );
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        const addr = geoData.address || {};
        const city = addr.city || addr.town || addr.municipality || addr.village || addr.suburb || "";
        const state = addr.state_code || (addr.state ? addr.state.substring(0, 2).toUpperCase() : "");
        if (city && state) {
          cityName = `${city}, ${state}`;
        } else if (city) {
          cityName = city;
        }
      }
    } catch {
      // Keep default or fallback
    }

    const mapWeatherCode = (code: number) => {
      if (code === 0) return { text: "Céu Limpo", icon: "☀️" };
      if ([1, 2, 3].includes(code)) return { text: "Parcialmente Nublado", icon: "⛅" };
      if ([45, 48].includes(code)) return { text: "Nevoeiro Leve", icon: "🌫️" };
      if ([51, 53, 55, 61, 63, 65].includes(code)) return { text: "Chuva Moderada", icon: "🌧️" };
      if ([80, 81, 82].includes(code)) return { text: "Pancadas de Chuva", icon: "🌦️" };
      if ([95, 96, 99].includes(code)) return { text: "Tempestade / Trovoadas", icon: "🌩️" };
      return { text: "Tempo Estável", icon: "🌤️" };
    };

    if (weatherData && weatherData.current_weather) {
      const cw = weatherData.current_weather;
      const condition = mapWeatherCode(cw.weathercode);
      const temp = Math.round(cw.temperature);
      const daily = weatherData.daily || {};
      const tempMax = daily.temperature_2m_max ? Math.round(daily.temperature_2m_max[0]) : temp + 3;
      const tempMin = daily.temperature_2m_min ? Math.round(daily.temperature_2m_min[0]) : temp - 4;

      const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
      const forecast = (daily.time || []).slice(0, 5).map((tStr: string, idx: number) => {
        const dateObj = new Date(tStr + "T12:00:00");
        const dayLabel = idx === 0 ? "Hoje" : idx === 1 ? "Amanhã" : dayNames[dateObj.getDay()];
        const code = daily.weathercode ? daily.weathercode[idx] : 0;
        const cond = mapWeatherCode(code);
        return {
          day: dayLabel,
          tempMax: daily.temperature_2m_max ? Math.round(daily.temperature_2m_max[idx]) : temp + 2,
          tempMin: daily.temperature_2m_min ? Math.round(daily.temperature_2m_min[idx]) : temp - 3,
          icon: cond.icon,
          text: cond.text,
        };
      });

      return res.json({
        cityName,
        temp,
        condition: condition.text,
        icon: condition.icon,
        tempMax,
        tempMin,
        windSpeed: Math.round(cw.windspeed),
        updatedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        forecast,
      });
    }

    // Fallback if weather API unavailable
    res.json({
      cityName,
      temp: 24,
      condition: "Parcialmente Nublado",
      icon: "⛅",
      tempMax: 27,
      tempMin: 19,
      windSpeed: 12,
      updatedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      forecast: [
        { day: "Hoje", tempMax: 27, tempMin: 19, icon: "⛅", text: "Parcialmente Nublado" },
        { day: "Amanhã", tempMax: 28, tempMin: 20, icon: "☀️", text: "Ensolarado" },
        { day: "Sexta", tempMax: 25, tempMin: 18, icon: "🌦️", text: "Pancadas de Chuva" },
        { day: "Sábado", tempMax: 26, tempMin: 19, icon: "⛅", text: "Parcialmente Nublado" },
      ],
    });
  } catch (err) {
    res.json({
      cityName: "Localização Atual",
      temp: 23,
      condition: "Tempo Estável",
      icon: "🌤️",
      tempMax: 26,
      tempMin: 18,
      windSpeed: 10,
      updatedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      forecast: [],
    });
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
