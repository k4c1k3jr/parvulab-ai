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
    const { moduleType, prompt, context, useWebSearch = true } = await req.json();

    const systemInstruction = SYSTEM_PROMPTS[moduleType] || SYSTEM_PROMPTS.chat;
    const fullPrompt = context
      ? `FUENTES DEL ESPACIO DE TRABAJO:\n${context}\n\nSOLICITUD:\n${prompt}`
      : prompt;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.4,
        ...(useWebSearch ? { tools: [{ googleSearch: {} }] } : {})
      }
    });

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