import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";
import { SYSTEM_PROMPTS } from "@/lib/prompts";

interface WebSource {
  title: string;
  uri: string;
}

interface TavilyResult {
  title?: string;
  url?: string;
  content?: string;
}

interface HistoryItem {
  role: "user" | "assistant";
  text: string;
}

async function searchTavily(query: string, apiKey: string): Promise<{ contextBlock: string; sources: WebSource[] }> {
  try {
    const cleanQuery = query.replace(/\s+/g, " ").trim().slice(0, 380);
    if (!cleanQuery) return { contextBlock: "", sources: [] };

    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query: cleanQuery,
        search_depth: "basic",
        max_results: 5,
        include_answer: false
      }),
      signal: AbortSignal.timeout(8000)
    });

    if (!res.ok) {
      console.warn(`Tavily HTTP ${res.status}: continuando sin búsqueda web.`);
      return { contextBlock: "", sources: [] };
    }

    const data = await res.json();
    const results: TavilyResult[] = Array.isArray(data.results) ? data.results : [];
    const valid = results.filter((r) => r.url && r.content);

    if (valid.length === 0) return { contextBlock: "", sources: [] };

    const contextBlock = valid
      .map((r, i) => `[Web ${i + 1}] ${r.title || r.url}\nURL: ${r.url}\nExtracto: ${r.content}`)
      .join("\n\n");

    const sources: WebSource[] = valid
      .map((r) => ({ title: r.title || r.url || "Fuente Web", uri: r.url as string }))
      .filter((v, idx, arr) => arr.findIndex((x) => x.uri === v.uri) === idx)
      .slice(0, 5);

    return { contextBlock, sources };
  } catch (err) {
    console.warn("Aviso Tavily (fallback silencioso):", err instanceof Error ? err.message : err);
    return { contextBlock: "", sources: [] };
  }
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      return NextResponse.json({ error: "Sesión no autorizada. Inicia sesión nuevamente." }, { status: 401 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: "Sesión expirada o inválida." }, { status: 401 });
    }

    const geminiKey = (process.env.GEMINI_API_KEY || "").trim().replace(/^["']|["']$/g, "");
    if (!geminiKey || geminiKey.includes("PEGA")) {
      return NextResponse.json({ error: "Falta configurar GEMINI_API_KEY en el servidor." }, { status: 400 });
    }

    const { moduleType, prompt, context, useWebSearch = false, history = [] } = await req.json();

    let webContext = "";
    let webSources: WebSource[] = [];

    const tavilyKey = (process.env.TAVILY_API_KEY || "").trim().replace(/^["']|["']$/g, "");
    if (useWebSearch && tavilyKey) {
      const tavilyData = await searchTavily(String(prompt || ""), tavilyKey);
      webContext = tavilyData.contextBlock;
      webSources = tavilyData.sources;
    }

    const sections: string[] = [];
    if (context) sections.push(`FUENTES DEL ESPACIO DE TRABAJO:\n${context}`);
    if (webContext) sections.push(`RESULTADOS DE BÚSQUEDA WEB EN VIVO (TAVILY):\n${webContext}`);

    const recentHistory: HistoryItem[] = Array.isArray(history) ? history.slice(-8) : [];
    if (recentHistory.length > 0) {
      const historyBlock = recentHistory
        .map((m) => `${m.role === "user" ? "Usuaria" : "Asistente"}: ${m.text}`)
        .join("\n\n");
      sections.push(`HISTORIAL RECIENTE DE LA CONVERSACIÓN:\n${historyBlock}`);
    }

    sections.push(`SOLICITUD ACTUAL:\n${prompt}`);

    const systemInstruction = SYSTEM_PROMPTS[moduleType] || SYSTEM_PROMPTS.chat;
    const ai = new GoogleGenAI({ vertexai: false, apiKey: geminiKey });

    const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
    let response = null;
    let lastError: unknown = null;

    for (const modelName of models) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents: sections.join("\n\n"),
          config: { systemInstruction, temperature: 0.4 }
        });
        if (response) break;
      } catch (err) {
        lastError = err;
      }
    }

    if (!response) {
      const rawMsg = lastError instanceof Error ? lastError.message : "Error al consultar Gemini.";
      if (rawMsg.includes("429") || rawMsg.includes("RESOURCE_EXHAUSTED") || rawMsg.includes("quota")) {
        return NextResponse.json(
          { error: "Límite temporal de peticiones por minuto alcanzado en Gemini (Error 429). Espera 60 segundos e intenta nuevamente." },
          { status: 429 }
        );
      }
      return NextResponse.json({ error: rawMsg }, { status: 500 });
    }

    return NextResponse.json({ text: response.text || "", webSources });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}