import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";
import { SYSTEM_PROMPTS } from "@/lib/prompts";

interface WebSource {
  title: string;
  uri: string;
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

    const key = (process.env.GEMINI_API_KEY || "").trim().replace(/^["']|["']$/g, "");
    if (!key || key.includes("PEGA")) {
      return NextResponse.json({ error: "Falta configurar tu clave real de Gemini en el servidor." }, { status: 400 });
    }

    const ai = new GoogleGenAI({ vertexai: false, apiKey: key });
    const { moduleType, prompt, context, useWebSearch = false } = await req.json();

    const systemInstruction = SYSTEM_PROMPTS[moduleType] || SYSTEM_PROMPTS.chat;
    const fullPrompt = context
      ? `FUENTES DEL ESPACIO DE TRABAJO:\n${context}\n\nSOLICITUD:\n${prompt}`
      : prompt;

    const attempts: Array<{ model: string; web: boolean }> = useWebSearch
      ? [
          { model: "gemini-3.5-flash-lite", web: true },
          { model: "gemini-3.5-flash-lite", web: false },
          { model: "gemini-3.8-flash", web: false }
        ]
      : [
          { model: "gemini-3.5-flash-lite", web: false },
          { model: "gemini-3.8-flash", web: false }
        ];

    let response = null;
    let lastError: unknown = null;

    for (const attempt of attempts) {
      try {
        response = await ai.models.generateContent({
          model: attempt.model,
          contents: fullPrompt,
          config: {
            systemInstruction,
            ...(attempt.web ? { tools: [{ googleSearch: {} }] } : {})
          }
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
          {
            error:
              "Límite temporal de peticiones por minuto alcanzado en Google AI Studio (Error 429). Espera 60 segundos e intenta nuevamente."
          },
          { status: 429 }
        );
      }
      return NextResponse.json({ error: rawMsg }, { status: 500 });
    }

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const webSources: WebSource[] = chunks
      .map((c: { web?: { title?: string; uri?: string } }) => c.web)
      .filter((w): w is { title?: string; uri: string } => Boolean(w?.uri))
      .map((w) => ({ title: w.title || w.uri, uri: w.uri }))
      .filter((v, idx, arr) => arr.findIndex((x) => x.uri === v.uri) === idx)
      .slice(0, 6);

    return NextResponse.json({ text: response.text || "", webSources });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}