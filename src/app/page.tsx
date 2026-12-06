"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  BookOpen, FileText, Calendar, CheckCircle2, GraduationCap, Sparkles,
  Send, Plus, Download, Palette, Menu, X, FolderOpen, Trash2,
  Loader2, ChevronDown, Bot, User, Check, LogOut, Lock, Mail, Cloud,
  Globe, ExternalLink, Upload, RotateCcw, Sun, Moon, Pipette
} from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { extractTextFromFile } from "@/lib/fileParser";
import { marked } from "marked";
import MarkdownView from "@/components/MarkdownView";
import { BCEP_STRUCTURE, getNivelInfo, getOaSuggestions } from "@/lib/bcepCatalog";

type TabKey = "fuentes" | "planificacion" | "evaluacion" | "portafolio";

interface SourceDoc {
  id: string;
  title: string;
  content: string;
  tag: string;
}

interface Workspace {
  id: string;
  name: string;
  subtitle: string;
  sources: SourceDoc[];
}

interface WebSource {
  title: string;
  uri: string;
}

interface ChatMsg {
  id?: string;
  role: "user" | "assistant";
  text: string;
  webSources?: WebSource[];
}

interface ThemeColors {
  bg: string;
  sidebar: string;
  headerBg: string;
  headerAuroraA: string;
  headerAuroraB: string;
  headerAuroraC: string;
  headerBottomLine: string;
  card: string;
  cardBgImage: string;
  cardBorder: string;
  cardShadow: string;
  wsActiveBg: string;
  wsActiveBorder: string;
  inputBg: string;
  bubbleBg: string;
  text: string;
  muted: string;
  primary: string;
  primaryText: string;
  primaryGlow: string;
  border: string;
  soft: string;
  activeBg: string;
  activeBorder: string;
  activeShadow: string;
  logoGradient: string;
  pageAurora: string;
  dropzoneBg: string;
}

interface ColorPreset {
  id: string;
  name: string;
  lightPrimary: string;
  darkPrimary: string;
  hue: number;
  sat: number;
}

const WELCOME_MSG: ChatMsg = {
  role: "assistant",
  text: "¡Hola! ¿En qué trabajamos hoy? Pregúntame sobre tus documentos o cualquier tema de Educación Parvularia."
};

const QUICK_PROMPTS = [
  {
    label: "Resumir fuentes",
    prompt: "Haz una síntesis estructurada con los puntos clave de las fuentes activas de este espacio de trabajo, indicando cómo se articulan pedagógicamente."
  },
  {
    label: "Planificar con BCEP",
    prompt: "Sugiere 2 ideas de experiencias de aprendizaje lúdicas alineadas a las BCEP a partir de las fuentes activas de este espacio."
  },
  {
    label: "Apoyos DUA",
    prompt: "Propón estrategias concretas de Diversificación de la Enseñanza (DUA) considerando las características y necesidades detectadas en mis documentos."
  }
];

const COLOR_PRESETS: ColorPreset[] = [
  { id: "sage", name: "Salvia", lightPrimary: "#2e6f40", darkPrimary: "#34d399", hue: 148, sat: 46 },
  { id: "emerald", name: "Esmeralda", lightPrimary: "#059669", darkPrimary: "#10b981", hue: 160, sat: 62 },
  { id: "teal", name: "Turquesa", lightPrimary: "#0d9488", darkPrimary: "#2dd4bf", hue: 173, sat: 64 },
  { id: "cyan", name: "Cielo", lightPrimary: "#0284c7", darkPrimary: "#38bdf8", hue: 199, sat: 72 },
  { id: "blue", name: "Azul Real", lightPrimary: "#2563eb", darkPrimary: "#60a5fa", hue: 221, sat: 74 },
  { id: "indigo", name: "Índigo", lightPrimary: "#4f46e5", darkPrimary: "#818cf8", hue: 239, sat: 68 },
  { id: "lavender", name: "Lavanda", lightPrimary: "#7c3aed", darkPrimary: "#a78bfa", hue: 262, sat: 68 },
  { id: "fuchsia", name: "Fucsia", lightPrimary: "#c026d3", darkPrimary: "#e879f9", hue: 292, sat: 66 },
  { id: "pink", name: "Rosa Suave", lightPrimary: "#c0266a", darkPrimary: "#f472b6", hue: 332, sat: 66 },
  { id: "coral", name: "Coral", lightPrimary: "#e11d48", darkPrimary: "#fb7185", hue: 348, sat: 70 },
  { id: "amber", name: "Ámbar", lightPrimary: "#d97706", darkPrimary: "#fbbf24", hue: 38, sat: 74 },
  { id: "slate", name: "Grafito", lightPrimary: "#334155", darkPrimary: "#94a3b8", hue: 215, sat: 20 }
];

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 13, g: 148, b: 136 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      default:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function getContrastText(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 150 ? "#0B0E14" : "#FFFFFF";
}

// Motor Aurora Boreal: tríada armónica (tono elegido + banda boreal secundaria + destello terciario)
function buildThemeColors(paletteId: string, isDark: boolean, customHex: string): ThemeColors {
  const preset = COLOR_PRESETS.find((p) => p.id === paletteId);
  let h = 173;
  let s = 64;
  let primary = "#0d9488";

  if (preset) {
    h = preset.hue;
    s = preset.sat;
    primary = isDark ? preset.darkPrimary : preset.lightPrimary;
  } else {
    const parsed = hexToHsl(customHex);
    h = parsed.h;
    s = Math.max(parsed.s, 26);
    if (isDark && parsed.l < 48) {
      primary = `hsl(${h}, ${Math.max(s, 62)}%, 68%)`;
    } else if (!isDark && parsed.l > 62) {
      primary = `hsl(${h}, ${Math.max(s, 62)}%, 40%)`;
    } else {
      primary = customHex;
    }
  }

  const auroraHueB = (h + 44) % 360;
  const auroraHueC = (h + 318) % 360;
  const accentSat = Math.max(s, 52);
  const primaryText = preset
    ? getContrastText(primary)
    : isDark
      ? "#0B0E14"
      : getContrastText(customHex);

  if (isDark) {
    return {
      bg: "#090C12",
      sidebar: "#0E131D",
      headerBg: "rgba(13, 18, 28, 0.84)",
      headerAuroraA: `radial-gradient(ellipse 52% 145% at 14% 0%, hsla(${h}, ${accentSat}%, 60%, 0.44) 0%, transparent 72%)`,
      headerAuroraB: `radial-gradient(ellipse 46% 140% at 52% -10%, hsla(${auroraHueB}, ${Math.min(accentSat + 10, 82)}%, 62%, 0.34) 0%, transparent 74%)`,
      headerAuroraC: `radial-gradient(ellipse 38% 130% at 86% 10%, hsla(${auroraHueC}, ${accentSat}%, 60%, 0.24) 0%, transparent 70%)`,
      headerBottomLine: `linear-gradient(90deg, hsla(${h}, ${accentSat}%, 66%, 0.55) 0%, hsla(${auroraHueB}, ${accentSat}%, 66%, 0.45) 48%, rgba(35, 44, 63, 0.45) 100%)`,
      card: "#131A27",
      cardBgImage: "linear-gradient(180deg, rgba(255, 255, 255, 0.042) 0%, rgba(255, 255, 255, 0.012) 100%)",
      cardBorder: "rgba(148, 163, 184, 0.14)",
      cardShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 12px 32px rgba(0, 0, 0, 0.34)",
      wsActiveBg: `linear-gradient(115deg, hsla(${h}, ${accentSat}%, 56%, 0.20) 0%, hsla(${auroraHueB}, ${accentSat}%, 56%, 0.10) 58%, rgba(21, 28, 42, 0.85) 100%)`,
      wsActiveBorder: `hsla(${h}, ${accentSat}%, 66%, 0.38)`,
      inputBg: "rgba(9, 13, 20, 0.82)",
      bubbleBg: "rgba(28, 37, 54, 0.78)",
      text: "#F3F6FA",
      muted: "#97A5BA",
      primary,
      primaryText,
      primaryGlow: `0 6px 20px hsla(${h}, ${accentSat}%, 55%, 0.32)`,
      border: "rgba(148, 163, 184, 0.14)",
      soft: `hsla(${h}, ${accentSat}%, 58%, 0.15)`,
      activeBg: `linear-gradient(95deg, hsla(${h}, ${accentSat}%, 56%, 0.26) 0%, hsla(${auroraHueB}, ${accentSat}%, 58%, 0.11) 100%)`,
      activeBorder: `hsla(${h}, ${accentSat}%, 66%, 0.46)`,
      activeShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 0 24px hsla(${h}, ${accentSat}%, 56%, 0.24)`,
      logoGradient: `linear-gradient(135deg, ${primary} 0%, hsl(${auroraHueB}, ${Math.min(accentSat, 78)}%, 65%) 100%)`,
      pageAurora: `radial-gradient(58% 300px at 26% 0%, hsla(${h}, ${accentSat}%, 56%, 0.16) 0%, transparent 72%), radial-gradient(46% 260px at 78% 0%, hsla(${auroraHueB}, ${accentSat}%, 60%, 0.12) 0%, transparent 70%)`,
      dropzoneBg: "rgba(19, 26, 39, 0.46)"
    };
  }

  const lightTintSat = Math.min(s, 18);
  return {
    bg: `hsl(${h}, ${lightTintSat}%, 97.6%)`,
    sidebar: `hsl(${h}, ${Math.min(s, 20)}%, 94.8%)`,
    headerBg: `hsla(${h}, ${lightTintSat}%, 99%, 0.86)`,
    headerAuroraA: `radial-gradient(ellipse 52% 155% at 14% 0%, hsla(${h}, ${accentSat}%, 64%, 0.34) 0%, transparent 72%)`,
    headerAuroraB: `radial-gradient(ellipse 46% 145% at 52% -10%, hsla(${auroraHueB}, ${Math.min(accentSat + 10, 82)}%, 66%, 0.28) 0%, transparent 74%)`,
    headerAuroraC: `radial-gradient(ellipse 38% 130% at 86% 10%, hsla(${auroraHueC}, ${accentSat}%, 68%, 0.22) 0%, transparent 70%)`,
    headerBottomLine: `linear-gradient(90deg, hsla(${h}, ${accentSat}%, 52%, 0.45) 0%, hsla(${auroraHueB}, ${accentSat}%, 56%, 0.35) 50%, hsla(${h}, 18%, 85%, 0.7) 100%)`,
    card: "#FFFFFF",
    cardBgImage: "linear-gradient(180deg, #FFFFFF 0%, rgba(255, 255, 255, 0.94) 100%)",
    cardBorder: `hsla(${h}, ${Math.min(s, 22)}%, 82%, 0.85)`,
    cardShadow: "inset 0 1px 0 #FFFFFF, 0 8px 26px rgba(15, 23, 42, 0.055), 0 1px 3px rgba(15, 23, 42, 0.04)",
    wsActiveBg: `linear-gradient(115deg, hsla(${h}, ${accentSat}%, 60%, 0.16) 0%, hsla(${auroraHueB}, ${accentSat}%, 64%, 0.10) 58%, #FFFFFF 100%)`,
    wsActiveBorder: `hsla(${h}, ${accentSat}%, 52%, 0.36)`,
    inputBg: `hsl(${h}, ${Math.min(s, 14)}%, 96.8%)`,
    bubbleBg: `hsl(${h}, ${Math.min(s, 16)}%, 94.8%)`,
    text: "#0F172A",
    muted: "#5B6B82",
    primary,
    primaryText,
    primaryGlow: `0 6px 18px hsla(${h}, ${accentSat}%, 46%, 0.24)`,
    border: `hsla(${h}, ${Math.min(s, 20)}%, 84%, 0.9)`,
    soft: `hsla(${h}, ${accentSat}%, 46%, 0.12)`,
    activeBg: `linear-gradient(95deg, hsla(${h}, ${accentSat}%, 52%, 0.18) 0%, hsla(${auroraHueB}, ${accentSat}%, 56%, 0.09) 100%)`,
    activeBorder: `hsla(${h}, ${accentSat}%, 46%, 0.34)`,
    activeShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 4px 16px hsla(${h}, ${accentSat}%, 46%, 0.14)`,
    logoGradient: `linear-gradient(135deg, ${primary} 0%, hsl(${auroraHueB}, ${Math.min(accentSat, 72)}%, 56%) 100%)`,
    pageAurora: `radial-gradient(58% 260px at 26% 0%, hsla(${h}, ${accentSat}%, 64%, 0.14) 0%, transparent 72%), radial-gradient(46% 220px at 78% 0%, hsla(${auroraHueB}, ${accentSat}%, 68%, 0.10) 0%, transparent 70%)`,
    dropzoneBg: "rgba(255, 255, 255, 0.65)"
  };
}

function getTagBadgeStyle(tag: string, isDark: boolean, fallbackSoft: string, fallbackPrimary: string): { bg: string; color: string; border: string } {
  const key = tag.toLowerCase();
  if (key.includes("diagn")) {
    return isDark
      ? { bg: "rgba(16, 185, 129, 0.16)", color: "#34d399", border: "rgba(52, 211, 153, 0.26)" }
      : { bg: "#d1fae5", color: "#065f46", border: "#a7f3d0" };
  }
  if (key.includes("curr") || key.includes("norma")) {
    return isDark
      ? { bg: "rgba(139, 92, 246, 0.18)", color: "#c4b5fd", border: "rgba(196, 181, 253, 0.26)" }
      : { bg: "#ede9fe", color: "#5b21b6", border: "#ddd6fe" };
  }
  if (key.includes("pdf")) {
    return isDark
      ? { bg: "rgba(244, 63, 94, 0.16)", color: "#fda4af", border: "rgba(253, 164, 175, 0.26)" }
      : { bg: "#ffe4e6", color: "#9f1239", border: "#fecdd3" };
  }
  if (key.includes("excel") || key.includes("csv")) {
    return isDark
      ? { bg: "rgba(34, 197, 94, 0.16)", color: "#86efac", border: "rgba(134, 239, 172, 0.26)" }
      : { bg: "#dcfce7", color: "#166534", border: "#bbf7d0" };
  }
  if (key.includes("word")) {
    return isDark
      ? { bg: "rgba(56, 189, 248, 0.16)", color: "#7dd3fc", border: "rgba(125, 211, 252, 0.26)" }
      : { bg: "#e0f2fe", color: "#075985", border: "#bae6fd" };
  }
  if (key.includes("power") || key.includes("ppt")) {
    return isDark
      ? { bg: "rgba(245, 158, 11, 0.16)", color: "#fcd34d", border: "rgba(252, 211, 77, 0.26)" }
      : { bg: "#fef3c7", color: "#92400e", border: "#fde68a" };
  }
  return { bg: fallbackSoft, color: fallbackPrimary, border: "transparent" };
}

const INITIAL_WORKSPACES: Workspace[] = [
  {
    id: "ws-practica",
    name: "Práctica Profesional (NT1)",
    subtitle: "Nivel Transición 1 · Jardín Infantil",
    sources: [
      { id: "doc-diag", title: "Diagnóstico Grupal Inicial NT1 (24 párvulos)", tag: "Diagnóstico", content: "El grupo muestra alto interés por juegos exploratorios, cuentos ilustrados y canciones. Un 35% requiere mayor mediación en expresión oral de emociones y turnos de habla. Dos párvulos presentan hipersensibilidad auditiva, por lo que se privilegian apoyos visuales y anticipación DUA." },
      { id: "doc-bcep", title: "Síntesis BCEP - Comunicación y Entorno NT1", tag: "Currículum", content: "Bases Curriculares Educación Parvularia (Tramo 3 Transición): Núcleo Lenguaje Verbal OA 3: Descubrir en contextos lúdicos atributos fonológicos de palabras conocidas. Núcleo Pensamiento Matemático OA 6: Emplear los números para contar, identificar, cuantificar y comparar cantidades hasta el 20." }
    ]
  },
  {
    id: "ws-tesis",
    name: "Seminario de Tesis",
    subtitle: "Juego Libre y Autorregulación en Párvulos",
    sources: [
      { id: "doc-marco", title: "Marco Teórico - Vygotsky y Bodrova (Juego Protagonizado)", tag: "Bibliografía", content: "Vygotsky (1978) plantea que en el juego simbólico el niño actúa por encima de su edad promedio, creando una Zona de Desarrollo Próximo. Bodrova y Leong (2007) destacan que el juego sociodramático maduro fortalece las funciones ejecutivas y la autorregulación conductual." }
    ]
  },
  {
    id: "ws-portafolio",
    name: "Portafolio Docente (MBE EP)",
    subtitle: "Evidencias y Reflexión Pedagógica",
    sources: [
      { id: "doc-mbe", title: "Dominios A, B y D - Marco para la Buena Enseñanza EP", tag: "Normativa", content: "Dominio A: Preparación del proceso de enseñanza y aprendizaje considerando características y diversidad del grupo. Dominio B: Creación de un ambiente propicio para el aprendizaje basado en vínculos afectivos. Dominio D: Compromiso y desarrollo profesional mediante reflexión crítica sobre la práctica." }
    ]
  }
];

export default function AuroraLabsPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authMsg, setAuthMsg] = useState("");
  const [submittingAuth, setSubmittingAuth] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);

  const [paletteId, setPaletteId] = useState<string>("teal");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [customHex, setCustomHex] = useState<string>("#0d9488");
  const [themeOpenHeader, setThemeOpenHeader] = useState(false);
  const [themeOpenSide, setThemeOpenSide] = useState(false);

  const [webSearchEnabled, setWebSearchEnabled] = useState<boolean>(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [workspaces, setWorkspaces] = useState<Workspace[]>(INITIAL_WORKSPACES);
  const [activeWsId, setActiveWsId] = useState<string>("ws-practica");
  const [activeTab, setActiveTab] = useState<TabKey>("fuentes");
  const [disabledSourceIds, setDisabledSourceIds] = useState<Record<string, boolean>>({});
  const [isDragging, setIsDragging] = useState(false);

  const [newWsName, setNewWsName] = useState("");
  const [addingWs, setAddingWs] = useState(false);
  const [docTitle, setDocTitle] = useState("");
  const [docContent, setDocContent] = useState("");
  const [showDocForm, setShowDocForm] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([WELCOME_MSG]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [nivel, setNivel] = useState("NT1 (Pre-Kínder)");
  const [ambito, setAmbito] = useState("Comunicación Integral");
  const [nucleo, setNucleo] = useState("Lenguaje Verbal");
  const [oaDetalle, setOaDetalle] = useState(() => getOaSuggestions("NT1 (Pre-Kínder)", "Lenguaje Verbal")[0]);
  const [oaCustomEdited, setOaCustomEdited] = useState(false);

  useEffect(() => {
    if (!oaCustomEdited) {
      const suggestions = getOaSuggestions(nivel, nucleo);
      if (suggestions.length > 0) setOaDetalle(suggestions[0]);
    }
  }, [nivel, nucleo, oaCustomEdited]);
  const [planOutput, setPlanOutput] = useState("");
  const [editMode, setEditMode] = useState<{ plan: boolean; eval: boolean; port: boolean }>({ plan: false, eval: false, port: false });
  const [planSources, setPlanSources] = useState<WebSource[]>([]);
  const [loadingPlan, setLoadingPlan] = useState(false);

  const [evalInput, setEvalInput] = useState("Observación niño M.R. (4 años, 5 meses): Durante el rincón de lectura identificó las sílabas de su nombre dando palmadas y ayudó a una compañera a ordenar las tarjetas de animales por tamaño.");
  const [evalOutput, setEvalOutput] = useState("");
  const [evalSources, setEvalSources] = useState<WebSource[]>([]);
  const [loadingEval, setLoadingEval] = useState(false);

  const [portTipo, setPortTipo] = useState("Reflexión Pedagógica Portafolio (MBE EP)");
  const [portInput, setPortInput] = useState("Durante la experiencia de exploración sensorial observé que los niños mantuvieron mayor concentración al incorporar apoyos visuales de anticipación (DUA). Vincular esto con el Dominio B del MBE EP.");
  const [portOutput, setPortOutput] = useState("");
  const [portSources, setPortSources] = useState<WebSource[]>([]);
  const [loadingPort, setLoadingPort] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const savedPalette = localStorage.getItem("auroralabs_palette");
    const savedDark = localStorage.getItem("auroralabs_dark_mode");
    const savedCustom = localStorage.getItem("auroralabs_custom_hex");
    const legacyTheme = localStorage.getItem("parvulab_theme");

    if (savedPalette) {
      setPaletteId(savedPalette);
    } else if (legacyTheme) {
      if (legacyTheme === "dark") {
        setPaletteId("teal");
        setIsDarkMode(true);
      } else if (["sage", "pink", "lavender"].includes(legacyTheme)) {
        setPaletteId(legacyTheme);
        setIsDarkMode(false);
      }
    }

    if (savedDark === "true") setIsDarkMode(true);
    if (savedDark === "false") setIsDarkMode(false);
    if (savedCustom && /^#[0-9A-Fa-f]{6}$/.test(savedCustom)) {
      setCustomHex(savedCustom);
    }

    const savedWeb = localStorage.getItem("auroralabs_tavily_search");
    if (savedWeb === "true") {
      setWebSearchEnabled(true);
    }

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadCloudData = useCallback(async (userId: string) => {
    setSyncingCloud(true);
    try {
      const { data: wsRows, error: wsErr } = await supabase
        .from("workspaces")
        .select("id, name, subtitle, created_at")
        .order("created_at", { ascending: true });

      if (wsErr) throw wsErr;

      if (!wsRows || wsRows.length === 0) {
        const seeded: Workspace[] = [];
        for (const initWs of INITIAL_WORKSPACES) {
          const { data: createdWs, error: insWsErr } = await supabase
            .from("workspaces")
            .insert({ user_id: userId, name: initWs.name, subtitle: initWs.subtitle })
            .select("id, name, subtitle")
            .single();
          if (insWsErr || !createdWs) continue;

          const insertedSources: SourceDoc[] = [];
          for (const src of initWs.sources) {
            const { data: createdSrc } = await supabase
              .from("sources")
              .insert({
                workspace_id: createdWs.id,
                user_id: userId,
                title: src.title,
                category: src.tag,
                content: src.content
              })
              .select("id, title, category, content")
              .single();
            if (createdSrc) {
              insertedSources.push({
                id: createdSrc.id,
                title: createdSrc.title,
                tag: createdSrc.category || "Apunte",
                content: createdSrc.content
              });
            }
          }
          seeded.push({
            id: createdWs.id,
            name: createdWs.name,
            subtitle: createdWs.subtitle || "",
            sources: insertedSources
          });
        }
        if (seeded.length > 0) {
          setWorkspaces(seeded);
          setActiveWsId(seeded[0].id);
        }
        return;
      }

      const { data: srcRows, error: srcErr } = await supabase
        .from("sources")
        .select("id, workspace_id, title, category, content, created_at")
        .order("created_at", { ascending: false });

      if (srcErr) throw srcErr;

      const mapped: Workspace[] = wsRows.map((w) => ({
        id: w.id,
        name: w.name,
        subtitle: w.subtitle || "",
        sources: (srcRows || [])
          .filter((s) => s.workspace_id === w.id)
          .map((s) => ({
            id: s.id,
            title: s.title,
            tag: s.category || "Apunte",
            content: s.content
          }))
      }));

      setWorkspaces(mapped);
      setActiveWsId((prev) => (mapped.some((m) => m.id === prev) ? prev : mapped[0].id));
    } catch (err) {
      const detail = (err && typeof err === "object" && "message" in err) ? String((err as { message: unknown }).message) : JSON.stringify(err);
      console.warn("Aviso Supabase:", detail);
    } finally {
      setSyncingCloud(false);
    }
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      loadCloudData(session.user.id);
    }
  }, [session?.user?.id, loadCloudData]);

  useEffect(() => {
    let cancelled = false;

    async function fetchChatHistory() {
      if (!session?.user?.id || !activeWsId || activeWsId.startsWith("ws-")) {
        setMessages([WELCOME_MSG]);
        return;
      }
      setLoadingHistory(true);
      try {
        const { data, error } = await supabase
          .from("chat_messages")
          .select("id, role, content, web_sources")
          .eq("workspace_id", activeWsId)
          .order("created_at", { ascending: true });

        if (cancelled) return;
        if (error) {
          console.warn("Aviso historial chat:", error.message);
          setMessages([WELCOME_MSG]);
          return;
        }

        if (data && data.length > 0) {
          const loaded: ChatMsg[] = data.map((row) => ({
            id: row.id,
            role: row.role === "user" ? "user" : "assistant",
            text: row.content,
            webSources: Array.isArray(row.web_sources) ? (row.web_sources as WebSource[]) : []
          }));
          setMessages(loaded);
        } else {
          setMessages([WELCOME_MSG]);
        }
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    }

    fetchChatHistory();
    return () => {
      cancelled = true;
    };
  }, [activeWsId, session?.user?.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loadingChat]);

  const selectPreset = (id: string) => {
    setPaletteId(id);
    localStorage.setItem("auroralabs_palette", id);
  };

  const toggleDarkMode = (darkVal?: boolean) => {
    setIsDarkMode((prev) => {
      const next = typeof darkVal === "boolean" ? darkVal : !prev;
      localStorage.setItem("auroralabs_dark_mode", String(next));
      return next;
    });
  };

  const handleCustomHexChange = (hex: string) => {
    setCustomHex(hex);
    setPaletteId("custom");
    localStorage.setItem("auroralabs_custom_hex", hex);
    localStorage.setItem("auroralabs_palette", "custom");
  };

  const toggleWebSearch = () => {
    setWebSearchEnabled((prev) => {
      const next = !prev;
      localStorage.setItem("auroralabs_tavily_search", String(next));
      return next;
    });
  };

  const toggleSourceEnabled = (docId: string) => {
    setDisabledSourceIds((prev) => ({ ...prev, [docId]: !prev[docId] }));
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthMsg("");
    if (!email.trim() || !password.trim()) {
      setAuthError("Ingresa tu correo y contraseña.");
      return;
    }
    setSubmittingAuth(true);
    try {
      if (authMode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password
        });
        if (error) throw error;
        if (!data.session) {
          setAuthMsg("Cuenta creada. Si no ingresó automáticamente, cambia a 'Iniciar sesión' e ingresa tus datos.");
          setAuthMode("login");
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error de autenticación";
      if (msg.includes("Invalid login credentials")) {
        setAuthError("Correo o contraseña incorrectos.");
      } else if (msg.includes("Password should be at least")) {
        setAuthError("La contraseña debe tener al menos 6 caracteres.");
      } else {
        setAuthError(msg);
      }
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setWorkspaces(INITIAL_WORKSPACES);
    setActiveWsId("ws-practica");
    setMessages([WELCOME_MSG]);
    setMobileMenu(false);
  };

  const currentWs = workspaces.find((w) => w.id === activeWsId) || workspaces[0];
  const activeSources = currentWs.sources.filter((s) => !disabledSourceIds[s.id]);
  const t = buildThemeColors(paletteId, isDarkMode, customHex);
  const activePresetObj = COLOR_PRESETS.find((p) => p.id === paletteId);
  const activeColorName = activePresetObj ? activePresetObj.name : `Libre (${customHex.toUpperCase()})`;

  const cardSurfaceStyle: React.CSSProperties = {
    backgroundColor: t.card,
    backgroundImage: t.cardBgImage,
    borderColor: t.cardBorder,
    boxShadow: t.cardShadow
  };

  const getContextString = () =>
    activeSources.map((s) => `--- FUENTE: ${s.title} (${s.tag}) ---\n${s.content}`).join("\n\n");

  const callAI = async (
    moduleType: string,
    prompt: string,
    history?: ChatMsg[]
  ): Promise<{ text: string; webSources: WebSource[] }> => {
    const { data: { session: freshSession } } = await supabase.auth.getSession();
    const token = freshSession?.access_token || session?.access_token || "";
    const cleanHistory = (history || [])
      .filter((m) => m.id || m.role === "user")
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        moduleType,
        prompt,
        context: getContextString(),
        useWebSearch: webSearchEnabled,
        history: cleanHistory
      })
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || "No se pudo conectar con Gemini.");
    }
    return {
      text: data.text || "",
      webSources: Array.isArray(data.webSources) ? data.webSources : []
    };
  };

  const handleSendChat = async (overrideQuestion?: string) => {
    const question = (overrideQuestion ?? chatInput).trim();
    if (!question || loadingChat || !session?.user?.id) return;
    const wsId = currentWs.id;
    const userId = session.user.id;
    const historySnapshot = [...messages];

    if (!overrideQuestion) setChatInput("");
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setLoadingChat(true);

    if (!wsId.startsWith("ws-")) {
      supabase
        .from("chat_messages")
        .insert({ workspace_id: wsId, user_id: userId, role: "user", content: question })
        .then(({ error }) => {
          if (error) console.warn("No se guardó mensaje de usuario:", error.message);
        });
    }

    try {
      const { text, webSources } = await callAI("chat", question, historySnapshot);
      let savedId: string | undefined;

      if (!wsId.startsWith("ws-")) {
        const { data: savedRow } = await supabase
          .from("chat_messages")
          .insert({
            workspace_id: wsId,
            user_id: userId,
            role: "assistant",
            content: text,
            web_sources: webSources
          })
          .select("id")
          .single();
        savedId = savedRow?.id;
      }

      setMessages((prev) => [...prev, { id: savedId, role: "assistant", text, webSources }]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error de conexión";
      setMessages((prev) => [...prev, { role: "assistant", text: `Aviso del servidor: ${msg}` }]);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleClearChat = async () => {
    if (!session?.user?.id || loadingChat) return;
    const wsId = currentWs.id;
    setMessages([WELCOME_MSG]);
    if (!wsId.startsWith("ws-")) {
      await supabase.from("chat_messages").delete().eq("workspace_id", wsId);
    }
  };

  const handleGeneratePlan = async () => {
    setLoadingPlan(true);
    setPlanSources([]);
    try {
      const nivelInfo = getNivelInfo(nivel);
      const prompt = `Genera una planificación pedagógica completa para Educación Parvularia en Chile con estos parámetros:
- Nivel: ${nivel} (${nivelInfo.tramo} · ${nivelInfo.edad})
- Foco evolutivo del nivel: ${nivelInfo.enfoque}
- Ámbito BCEP: ${ambito}
- Núcleo BCEP: ${nucleo}
- Objetivo de Aprendizaje (OA) y contexto: ${oaDetalle}
Articula con un OAT transversal de Desarrollo Personal y Social, las fuentes activas del espacio de trabajo y estrategias DUA.`;
      const { text, webSources } = await callAI("planificacion", prompt);
      setPlanOutput(text);
      setPlanSources(webSources);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al generar";
      setPlanOutput(`Error: ${msg}`);
    } finally {
      setLoadingPlan(false);
    }
  };

  const handleGenerateEval = async () => {
    setLoadingEval(true);
    setEvalSources([]);
    try {
      const prompt = `Analiza los siguientes registros de observación/evaluación considerando todos los ámbitos y núcleos BCEP 2018 (incluido Pensamiento Matemático) según el tramo evolutivo correspondiente y redacta: 1) Análisis Técnico Pedagógico Grupal por núcleo BCEP, y 2) Informe al Hogar cercano y empático centrado en fortalezas con sugerencia lúdica para la familia:\n\n${evalInput}`;
      const { text, webSources } = await callAI("evaluacion", prompt);
      setEvalOutput(text);
      setEvalSources(webSources);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al generar";
      setEvalOutput(`Error: ${msg}`);
    } finally {
      setLoadingEval(false);
    }
  };

  const handleGeneratePortafolio = async () => {
    setLoadingPort(true);
    setPortSources([]);
    try {
      const prompt = `Tipo de documento requerido: ${portTipo}.\nEvidencia o tema base:\n${portInput}\n\nRedacta el texto académico fundamentado en las fuentes activas, BCEP, MBE EP y literatura actualizada, incluyendo citas y referencias en formato APA 7.`;
      const { text, webSources } = await callAI("portafolio", prompt);
      setPortOutput(text);
      setPortSources(webSources);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al generar";
      setPortOutput(`Error: ${msg}`);
    } finally {
      setLoadingPort(false);
    }
  };

  const handleAddSource = async () => {
    if (!docTitle.trim() || !docContent.trim() || !session?.user?.id) return;
    const titleVal = docTitle.trim();
    const contentVal = docContent.trim().slice(0, 50000);
    setDocTitle("");
    setDocContent("");
    setShowDocForm(false);

    const { data, error } = await supabase
      .from("sources")
      .insert({
        workspace_id: currentWs.id,
        user_id: session.user.id,
        title: titleVal,
        category: "Apunte",
        content: contentVal
      })
      .select("id, title, category, content")
      .single();

    if (!error && data) {
      const newDoc: SourceDoc = { id: data.id, title: data.title, content: data.content, tag: data.category || "Apunte" };
      setWorkspaces((prev) => prev.map((w) => (w.id === currentWs.id ? { ...w, sources: [newDoc, ...w.sources] } : w)));
    }
  };

  const processFiles = async (files: File[]) => {
    if (files.length === 0 || !session?.user?.id) return;

    const userId = session.user.id;
    const wsId = currentWs.id;
    setUploadingFile(true);
    setUploadNotice(null);

    let loadedCount = 0;
    let truncatedAny = false;
    const errors: string[] = [];

    for (const file of files) {
      try {
        const parsed = await extractTextFromFile(file);
        if (parsed.truncated) truncatedAny = true;

        const { data, error } = await supabase
          .from("sources")
          .insert({
            workspace_id: wsId,
            user_id: userId,
            title: file.name,
            category: parsed.category,
            content: parsed.text
          })
          .select("id, title, category, content")
          .single();

        if (error) throw new Error(error.message);

        if (data) {
          const newDoc: SourceDoc = {
            id: data.id,
            title: data.title,
            content: data.content,
            tag: data.category || parsed.category
          };
          setWorkspaces((prev) =>
            prev.map((w) => (w.id === wsId ? { ...w, sources: [newDoc, ...w.sources] } : w))
          );
          loadedCount++;
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : `Error con ${file.name}`;
        errors.push(msg);
      }
    }

    setUploadingFile(false);

    if (errors.length > 0) {
      setUploadNotice({ type: "err", text: errors.join(" | ") });
    } else if (loadedCount > 0) {
      setUploadNotice({
        type: "ok",
        text: truncatedAny
          ? `${loadedCount} archivo(s) guardado(s) (recortado a 50.000 caracteres para optimizar cuota IA).`
          : `${loadedCount} archivo(s) cargado(s) y sincronizado(s) en la nube.`
      });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    await processFiles(files);
  };

  const handleDropFiles = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files || []);
    await processFiles(files);
  };

  const handleDeleteSource = async (docId: string) => {
    setWorkspaces((prev) =>
      prev.map((w) => (w.id === currentWs.id ? { ...w, sources: w.sources.filter((s) => s.id !== docId) } : w))
    );
    await supabase.from("sources").delete().eq("id", docId);
  };

  const handleCreateWorkspace = async () => {
    if (!newWsName.trim() || !session?.user?.id) return;
    const nameVal = newWsName.trim();
    setNewWsName("");
    setAddingWs(false);

    const { data, error } = await supabase
      .from("workspaces")
      .insert({
        user_id: session.user.id,
        name: nameVal,
        subtitle: "Espacio sincronizado"
      })
      .select("id, name, subtitle")
      .single();

    if (!error && data) {
      const created: Workspace = { id: data.id, name: data.name, subtitle: data.subtitle || "", sources: [] };
      setWorkspaces((prev) => [...prev, created]);
      setActiveWsId(created.id);
    }
  };

  const exportToWord = (filename: string, title: string, bodyText: string) => {
    const renderedHtml = marked.parse(bodyText, { async: false }) as string;
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.5;color:#1e293b}h1,h2,h3{color:#0f172a;margin-top:12pt;margin-bottom:6pt}ul,ol{margin-left:18pt}li{margin-bottom:4pt}table{border-collapse:collapse;width:100%;margin:10pt 0}th,td{border:1px solid #cbd5e1;padding:6pt 8pt;text-align:left;vertical-align:top}th{background-color:#f1f5f9;font-weight:bold}</style></head><body style="font-family:Calibri,Arial,sans-serif;line-height:1.5;"><h2>${title}</h2><p><strong>Espacio de trabajo:</strong> ${currentWs.name}</p><hr/><div style="">${renderedHtml}</div></body></html>`;
    const blob = new Blob(["\ufeff", html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const WebSourcesList = ({ sources }: { sources?: WebSource[] }) => {
    if (!sources || sources.length === 0) return null;
    return (
      <div style={{ borderColor: t.border }} className="mt-3 pt-2.5 border-t flex flex-wrap items-center gap-1.5">
        <span style={{ color: t.muted }} className="text-[11px] font-semibold flex items-center gap-1 mr-1">
          <Globe className="w-3 h-3" style={{ color: t.primary }} /> Fuentes Web:
        </span>
        {sources.map((ws, i) => (
          <a
            key={i}
            href={ws.uri}
            target="_blank"
            rel="noopener noreferrer"
            style={{ backgroundColor: t.soft, color: t.primary }}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium hover:opacity-80 transition max-w-[210px] truncate"
            title={ws.title}
          >
            <span className="truncate">{ws.title}</span>
            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
          </a>
        ))}
      </div>
    );
  };

  const ThemeMenu = ({ open, setOpen, upward }: { open: boolean; setOpen: (v: boolean) => void; upward?: boolean; }) => (
    <div className="relative flex items-center gap-2">
      <button
        type="button"
        onClick={() => toggleDarkMode()}
        style={{ backgroundColor: t.card, color: t.text, borderColor: t.cardBorder }}
        className="p-2 rounded-xl border hover:opacity-90 transition backdrop-blur-md"
        title={isDarkMode ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
      >
        {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5" style={{ color: t.primary }} />}
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          style={{ backgroundColor: t.card, color: t.text, borderColor: t.cardBorder }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium hover:opacity-90 transition backdrop-blur-md"
        >
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: t.primary, boxShadow: `0 0 10px ${t.primary}` }} />
          <Palette className="w-3.5 h-3.5 sm:hidden" style={{ color: t.primary }} />
          <span className="hidden sm:inline max-w-[96px] truncate font-display">{activeColorName}</span>
          <ChevronDown className="w-3.5 h-3.5 opacity-60" />
        </button>

        {open && (
          <div
            style={{ backgroundColor: t.card, borderColor: t.cardBorder, color: t.text, boxShadow: "0 24px 60px rgba(0,0,0,0.38)" }}
            className={`absolute ${upward ? "bottom-full mb-2 left-0" : "top-full mt-2 right-0"} w-64 rounded-2xl border p-3.5 z-50 space-y-3`}
          >
            <div className="flex items-center justify-between">
              <span style={{ color: t.muted }} className="text-[11px] font-display font-semibold uppercase tracking-wider">
                Estilo Aurora
              </span>
              <button type="button" onClick={() => setOpen(false)} style={{ color: t.muted }} className="p-0.5 hover:opacity-80">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div style={{ backgroundColor: t.inputBg, borderColor: t.border }} className="grid grid-cols-2 p-1 rounded-xl border text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => toggleDarkMode(false)}
                style={{
                  backgroundColor: !isDarkMode ? t.card : "transparent",
                  color: !isDarkMode ? t.primary : t.muted
                }}
                className="py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition"
              >
                <Sun className="w-3.5 h-3.5" /> Claro
              </button>
              <button
                type="button"
                onClick={() => toggleDarkMode(true)}
                style={{
                  backgroundColor: isDarkMode ? t.card : "transparent",
                  color: isDarkMode ? t.primary : t.muted
                }}
                className="py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition"
              >
                <Moon className="w-3.5 h-3.5" /> Oscuro
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span style={{ color: t.muted }} className="text-[11px]">Color Aurora:</span>
                <span className="text-[11px] font-display font-bold" style={{ color: t.primary }}>{activeColorName}</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {COLOR_PRESETS.map((preset) => {
                  const swatchColor = isDarkMode ? preset.darkPrimary : preset.lightPrimary;
                  const selected = paletteId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectPreset(preset.id)}
                      style={{
                        backgroundColor: selected ? t.soft : t.inputBg,
                        borderColor: selected ? swatchColor : t.border
                      }}
                      className="flex flex-col items-center gap-1 p-1.5 rounded-xl border transition hover:scale-105"
                      title={`${preset.name} (${isDarkMode ? "Modo Oscuro" : "Modo Claro"})`}
                    >
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center shadow-sm"
                        style={{ backgroundColor: swatchColor, color: getContrastText(swatchColor) }}
                      >
                        {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </span>
                      <span className="text-[9px] font-medium truncate w-full text-center">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ borderColor: t.border }} className="pt-2.5 border-t">
              <label
                style={{ backgroundColor: paletteId === "custom" ? t.soft : t.inputBg, borderColor: paletteId === "custom" ? t.primary : t.border }}
                className="flex items-center justify-between px-2.5 py-2 rounded-xl border cursor-pointer hover:opacity-90 transition"
              >
                <span className="flex items-center gap-2 text-[11px] font-semibold">
                  <Pipette className="w-3.5 h-3.5" style={{ color: t.primary }} />
                  <span>Tono libre</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span style={{ color: t.muted }} className="text-[10px] font-mono uppercase">{customHex}</span>
                  <input
                    type="color"
                    value={customHex}
                    onChange={(e) => handleCustomHexChange(e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                    title="Elige cualquier tono de la paleta completa"
                  />
                </span>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (authLoading) {
    return (
      <div style={{ backgroundColor: t.bg, backgroundImage: t.pageAurora, color: t.text }} className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm font-display font-medium">
          <Loader2 className="w-5 h-5 animate-spin" style={{ color: t.primary }} />
          <span>Verificando sesión segura en Aurora Labs AI...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div style={{ backgroundColor: t.bg, backgroundImage: t.pageAurora, color: t.text }} className="min-h-screen flex flex-col justify-between p-4 transition-colors duration-300">
        <div className="flex justify-end">
          <ThemeMenu open={themeOpenHeader} setOpen={setThemeOpenHeader} upward={false} />
        </div>

        <div className="max-w-md w-full mx-auto my-auto">
          <div style={cardSurfaceStyle} className="p-6 sm:p-8 rounded-3xl border space-y-5 backdrop-blur-md">
            <div className="flex items-center gap-3.5">
              <div style={{ backgroundImage: t.logoGradient, color: t.primaryText, boxShadow: t.primaryGlow }} className="w-12 h-12 rounded-2xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-display font-bold text-xl tracking-tight leading-tight">Aurora Labs AI</h1>
                <p style={{ color: t.muted }} className="text-xs">Acceso Privado · Educación Parvularia Chile</p>
              </div>
            </div>

            <div style={{ backgroundColor: t.inputBg, borderColor: t.border }} className="grid grid-cols-2 p-1 rounded-xl border text-xs font-semibold">
              <button
                type="button"
                onClick={() => { setAuthMode("login"); setAuthError(""); setAuthMsg(""); }}
                style={{ backgroundColor: authMode === "login" ? t.card : "transparent", color: authMode === "login" ? t.primary : t.muted }}
                className="py-2 rounded-lg transition"
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode("signup"); setAuthError(""); setAuthMsg(""); }}
                style={{ backgroundColor: authMode === "signup" ? t.card : "transparent", color: authMode === "signup" ? t.primary : t.muted }}
                className="py-2 rounded-lg transition"
              >
                Crear Cuenta
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              <div>
                <label style={{ color: t.muted }} className="block text-xs font-medium mb-1.5">Correo electrónico</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3 opacity-50" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="educadora@auroralabs.cl"
                    style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-[13px] outline-none"
                  />
                </div>
              </div>

              <div>
                <label style={{ color: t.muted }} className="block text-xs font-medium mb-1.5">Contraseña (mínimo 6 caracteres)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3 opacity-50" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-[13px] outline-none"
                  />
                </div>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                  {authError}
                </div>
              )}

              {authMsg && (
                <div style={{ backgroundColor: t.soft, color: t.primary, borderColor: t.activeBorder }} className="p-3 rounded-xl border text-xs">
                  {authMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submittingAuth}
                style={{ backgroundColor: t.primary, color: t.primaryText, boxShadow: t.primaryGlow }}
                className="w-full py-2.5 rounded-xl text-[13px] font-display font-semibold flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-95 transition"
              >
                {submittingAuth ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                {authMode === "login" ? "Entrar a mi Espacio de Trabajo" : "Registrar y Sincronizar en la Nube"}
              </button>
            </form>
          </div>
        </div>

        <p style={{ color: t.muted }} className="text-center text-[11px]">
          Aurora Labs AI · Protegido con Supabase Auth + RLS · Sincronización PC e iPhone
        </p>
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: t.bg, backgroundImage: t.pageAurora, color: t.text }}
      className="min-h-screen flex flex-col md:flex-row transition-colors duration-300"
    >
      {mobileMenu && <div onClick={() => setMobileMenu(false)} className="fixed inset-0 bg-black/55 backdrop-blur-sm z-30 md:hidden" />}

      <aside
        style={{ backgroundColor: t.sidebar, borderColor: t.border }}
        className={`fixed md:static inset-y-0 left-0 z-40 w-72 border-r flex flex-col justify-between p-4 transform transition-transform duration-200 ${mobileMenu ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="space-y-6 overflow-y-auto pr-0.5">
          <div className="flex items-center justify-between pt-0.5">
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundImage: t.logoGradient, color: t.primaryText, boxShadow: t.primaryGlow }}
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              >
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display font-bold text-[17px] leading-tight">Aurora Labs AI</h1>
                <p style={{ color: t.muted }} className="text-[11px] font-medium">Educación Parvularia · Chile</p>
              </div>
            </div>
            <button type="button" onClick={() => setMobileMenu(false)} className="md:hidden p-1.5 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5 px-1">
              <span style={{ color: t.muted }} className="text-[10px] font-display font-bold uppercase tracking-[0.12em]">Espacios de Trabajo</span>
              <button type="button" onClick={() => setAddingWs(!addingWs)} style={{ color: t.primary }} className="text-xs flex items-center gap-1 font-display font-semibold hover:opacity-80">
                <Plus className="w-3.5 h-3.5" /> Nuevo
              </button>
            </div>
            {addingWs && (
              <div className="mb-2.5 flex gap-1.5">
                <input
                  type="text"
                  value={newWsName}
                  onChange={(e) => setNewWsName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreateWorkspace()}
                  placeholder="Ej: Práctica Nivel Medio"
                  style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }}
                  className="flex-1 px-2.5 py-1.5 rounded-xl border text-xs outline-none"
                />
                <button type="button" onClick={handleCreateWorkspace} style={{ backgroundColor: t.primary, color: t.primaryText }} className="px-2.5 py-1.5 rounded-xl text-xs font-semibold">Crear</button>
              </div>
            )}
            <div className="space-y-1.5">
              {workspaces.map((ws) => {
                const isSelected = ws.id === currentWs.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => { setActiveWsId(ws.id); setMobileMenu(false); }}
                    style={{
                      backgroundImage: isSelected ? t.wsActiveBg : "none",
                      backgroundColor: isSelected ? t.card : "transparent",
                      borderColor: isSelected ? t.wsActiveBorder : "transparent",
                      boxShadow: isSelected ? t.cardShadow : "none"
                    }}
                    className="relative overflow-hidden w-full text-left p-3 rounded-2xl border transition flex items-start gap-2.5 hover:opacity-95"
                  >
                    {isSelected && (
                      <span
                        className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full"
                        style={{ backgroundImage: t.logoGradient }}
                      />
                    )}
                    <FolderOpen className="w-4 h-4 mt-0.5 shrink-0" style={{ color: isSelected ? t.primary : t.muted }} />
                    <div className="min-w-0">
                      <div className="font-display text-[13px] font-semibold truncate">{ws.name}</div>
                      <div style={{ color: t.muted }} className="text-[11px] truncate">{ws.sources.length} fuentes activas</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span style={{ color: t.muted }} className="block text-[10px] font-display font-bold uppercase tracking-[0.12em] mb-2.5 px-1">Módulos Pedagógicos</span>
            <nav className="space-y-1.5">
              {[
                { id: "fuentes" as TabKey, label: "Documentos y Chat RAG", icon: BookOpen },
                { id: "planificacion" as TabKey, label: "Planificaciones BCEP", icon: Calendar },
                { id: "evaluacion" as TabKey, label: "Evaluación e Informes", icon: CheckCircle2 },
                { id: "portafolio" as TabKey, label: "Portafolio y Tesis (APA 7)", icon: FileText }
              ].map((nav) => {
                const Icon = nav.icon;
                const active = activeTab === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => { setActiveTab(nav.id); setMobileMenu(false); }}
                    style={{
                      backgroundImage: active ? t.activeBg : "none",
                      backgroundColor: "transparent",
                      borderColor: active ? t.activeBorder : "transparent",
                      boxShadow: active ? t.activeShadow : "none",
                      color: active ? (isDarkMode ? "#FFFFFF" : t.primary) : t.text
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border font-display text-[13px] font-medium transition hover:opacity-90"
                  >
                    <Icon className="w-4 h-4 shrink-0" style={{ color: active ? t.primary : t.muted }} />
                    <span>{nav.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div style={{ borderColor: t.border }} className="pt-3.5 border-t space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span style={{ color: t.muted }} className="text-[11px] flex items-center gap-1.5 truncate">
              <Cloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{session.user.email}</span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              style={{ color: t.muted, borderColor: t.border, backgroundColor: t.inputBg }}
              className="px-2.5 py-1 rounded-xl border text-[11px] font-medium flex items-center gap-1 hover:opacity-80 shrink-0"
              title="Cerrar sesión"
            >
              <LogOut className="w-3 h-3" /> Salir
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div className="md:hidden">
              <ThemeMenu open={themeOpenSide} setOpen={setThemeOpenSide} upward={true} />
            </div>
            <span style={{ color: t.muted }} className="text-[11px] flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${syncingCloud ? "bg-amber-400 animate-pulse" : "bg-emerald-400"} inline-block`} />
              {syncingCloud ? "Sincronizando..." : "Nube sincronizada"}
            </span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Cabecera con Aurora Boreal multicapa visible detrás de "Práctica Profesional (NT1)" */}
        <header
          style={{ backgroundColor: t.headerBg }}
          className="relative h-[76px] px-4 md:px-7 flex items-center justify-between gap-3 sticky top-0 z-20 backdrop-blur-xl"
        >
          {/* Capa aislada para las ondas de Aurora Boreal (no recorta el dropdown de temas) */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div
              className="aurora-wave absolute -inset-x-10 -inset-y-6"
              style={{ backgroundImage: `${t.headerAuroraA}, ${t.headerAuroraB}, ${t.headerAuroraC}` }}
            />
            <div
              className="absolute bottom-0 inset-x-0 h-[1.5px]"
              style={{ backgroundImage: t.headerBottomLine }}
            />
          </div>

          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setMobileMenu(true)} className="md:hidden p-1.5 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="font-display text-base md:text-lg font-bold tracking-tight truncate">{currentWs.name}</h2>
              <p style={{ color: t.muted }} className="text-xs font-medium truncate">{currentWs.subtitle}</p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleWebSearch}
              style={{
                backgroundColor: webSearchEnabled ? t.soft : t.card,
                color: webSearchEnabled ? t.primary : t.muted,
                borderColor: webSearchEnabled ? t.activeBorder : t.cardBorder
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-display font-semibold transition backdrop-blur-md"
              title="Activa o desactiva la búsqueda web Tavily en tiempo real"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{webSearchEnabled ? "Web Tavily: ON" : "Docs + IA"}</span>
            </button>
            <span
              style={{ backgroundColor: t.soft, color: t.primary, borderColor: t.activeBorder }}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-display font-semibold backdrop-blur-md"
            >
              <Sparkles className="w-3.5 h-3.5" /> Gemini 3.5 Flash-Lite
            </span>
            <ThemeMenu open={themeOpenHeader} setOpen={setThemeOpenHeader} upward={false} />
          </div>
        </header>

        <main className="flex-1 p-4 md:p-7 max-w-[1380px] w-full mx-auto">
          {activeTab === "fuentes" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-[15px] font-bold tracking-tight">Fuentes ({activeSources.length}/{currentWs.sources.length})</h3>
                  </div>
                  <div className="flex gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.xlsx,.xls,.xlsm,.xlsb,.ods,.csv,.docx,.doc,.pptx,.txt,.md,.json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingFile}
                      onClick={() => fileInputRef.current?.click()}
                      style={{ backgroundColor: t.card, borderColor: t.cardBorder, color: t.text, boxShadow: t.cardShadow }}
                      className="px-3.5 py-2 rounded-xl border text-xs font-display font-semibold hover:opacity-90 flex items-center gap-1.5 disabled:opacity-50 transition"
                      title="Soporta PDF, Excel (.xlsx/.xls/.csv), Word (.docx), PowerPoint (.pptx) y texto"
                    >
                      {uploadingFile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" style={{ color: t.primary }} />}
                      <span>{uploadingFile ? "Leyendo..." : "Subir Archivo"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDocForm(!showDocForm)}
                      style={{ backgroundColor: t.primary, color: t.primaryText, boxShadow: t.primaryGlow }}
                      className="px-3.5 py-2 rounded-xl text-xs font-display font-bold flex items-center gap-1 hover:opacity-95 transition"
                    >
                      <Plus className="w-3.5 h-3.5" /> Apunte
                    </button>
                  </div>
                </div>

                <p style={{ color: t.muted }} className="text-xs leading-relaxed">
                  Formatos: PDF, Excel (.xlsx, .xls, .csv), Word (.docx), PowerPoint (.pptx) y texto.
                </p>

                {uploadNotice && (
                  <div
                    style={uploadNotice.type === "ok" ? { backgroundColor: t.soft, color: t.primary, borderColor: t.activeBorder } : undefined}
                    className={`p-3 rounded-2xl border text-xs flex items-center justify-between gap-2 ${uploadNotice.type === "err" ? "bg-red-500/10 border-red-500/30 text-red-400" : ""}`}
                  >
                    <span>{uploadNotice.text}</span>
                    <button type="button" onClick={() => setUploadNotice(null)} className="opacity-70 hover:opacity-100">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {showDocForm && (
                  <div style={cardSurfaceStyle} className="p-4 rounded-2xl border space-y-3">
                    <input
                      type="text"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      placeholder="Título (ej: Diagnóstico Fonoaudiológico)"
                      style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }}
                      className="w-full px-3.5 py-2.5 rounded-xl border text-[13px] outline-none"
                    />
                    <textarea
                      rows={4}
                      value={docContent}
                      onChange={(e) => setDocContent(e.target.value)}
                      placeholder="Pega aquí el texto de tus BCEP, informe, pauta o artículo..."
                      style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }}
                      className="w-full px-3.5 py-2.5 rounded-xl border text-[13px] outline-none leading-relaxed"
                    />
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setShowDocForm(false)} style={{ color: t.muted }} className="px-3 py-1.5 text-xs font-medium">Cancelar</button>
                      <button type="button" onClick={handleAddSource} style={{ backgroundColor: t.primary, color: t.primaryText }} className="px-4 py-2 rounded-xl text-xs font-display font-semibold">Guardar en Nube</button>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {currentWs.sources.map((src) => {
                    const enabled = !disabledSourceIds[src.id];
                    const badge = getTagBadgeStyle(src.tag, isDarkMode, t.soft, t.primary);
                    return (
                      <div key={src.id} className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleSourceEnabled(src.id)}
                          style={{
                            backgroundColor: enabled ? t.soft : "transparent",
                            borderColor: enabled ? t.primary : t.border,
                            color: t.primary
                          }}
                          className="w-[18px] h-[18px] rounded-md border flex items-center justify-center shrink-0 transition"
                          title={enabled ? "Incluida en el contexto de Aurora (clic para excluir)" : "Excluida del contexto (clic para activar)"}
                        >
                          {enabled && <Check className="w-3 h-3 stroke-[2.8]" />}
                        </button>

                        <div
                          style={{
                            ...cardSurfaceStyle,
                            opacity: enabled ? 1 : 0.5
                          }}
                          className="aurora-card flex-1 min-w-0 p-4 rounded-2xl border space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 space-y-1.5">
                              <span
                                style={{ backgroundColor: badge.bg, color: badge.color, borderColor: badge.border }}
                                className="inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-display font-semibold"
                              >
                                {src.tag}
                              </span>
                              <h4 className="font-display text-[14px] font-bold leading-snug break-words">{src.title}</h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteSource(src.id)}
                              style={{ color: t.muted }}
                              className="p-1.5 rounded-xl hover:text-red-400 shrink-0 transition"
                              title="Eliminar fuente"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p style={{ color: t.muted }} className="text-[12.5px] line-clamp-3 leading-relaxed">{src.content}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDropFiles}
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    backgroundColor: isDragging ? t.soft : t.dropzoneBg,
                    borderColor: isDragging ? t.primary : t.cardBorder
                  }}
                  className="aurora-card rounded-2xl border border-dashed p-6 text-center cursor-pointer flex flex-col items-center justify-center gap-2"
                >
                  <div
                    style={{ backgroundColor: t.soft, color: t.primary, borderColor: t.activeBorder }}
                    className="w-10 h-10 rounded-2xl border flex items-center justify-center"
                  >
                    {uploadingFile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  </div>
                  <p className="font-display text-[13px] font-semibold">
                    {isDragging ? "Suelta tus archivos para analizarlos" : "Arrastra PDF, Word, Excel o PowerPoint aquí"}
                  </p>
                  <span style={{ color: t.muted }} className="text-xs">o haz clic para explorar en tu equipo</span>
                </div>
              </div>

              <div
                style={cardSurfaceStyle}
                className="lg:col-span-7 rounded-3xl border flex flex-col h-[590px] lg:h-[calc(100vh-8.2rem)] lg:min-h-[550px] overflow-hidden"
              >
                <div style={{ borderColor: t.border }} className="px-5 py-4 border-b flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div style={{ backgroundImage: t.logoGradient, color: t.primaryText }} className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-display text-sm font-bold tracking-tight block leading-tight">Aurora</span>
                      <span style={{ color: t.muted }} className="text-[11px] block">Asistente pedagógico contextual</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span style={{ color: t.muted, backgroundColor: t.inputBg, borderColor: t.border }} className="text-[11px] hidden sm:inline px-2.5 py-1 rounded-full border font-medium">
                      {webSearchEnabled ? "Web Tavily activa" : "Historial guardado"}
                    </span>
                    {messages.length > 1 && (
                      <button
                        type="button"
                        onClick={handleClearChat}
                        style={{ color: t.muted, borderColor: t.border, backgroundColor: t.inputBg }}
                        className="px-2.5 py-1 rounded-xl border text-[11px] font-medium flex items-center gap-1 hover:opacity-80"
                        title="Vaciar historial de este espacio de trabajo"
                      >
                        <RotateCcw className="w-3 h-3" /> Limpiar
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex-1 p-5 overflow-y-auto space-y-4">
                  {loadingHistory ? (
                    <div style={{ color: t.muted }} className="flex items-center gap-2 text-xs">
                      <Loader2 className="w-4 h-4 animate-spin" /> Recuperando historial de conversación...
                    </div>
                  ) : (
                    <>
                      {messages.map((m, idx) => (
                        <div key={m.id || idx} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                          {m.role === "assistant" && (
                            <div style={{ backgroundColor: t.soft, color: t.primary, borderColor: t.activeBorder }} className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 mt-0.5">
                              <Bot className="w-4 h-4" />
                            </div>
                          )}
                          <div
                            style={{
                              backgroundColor: m.role === "user" ? t.primary : t.bubbleBg,
                              color: m.role === "user" ? t.primaryText : t.text,
                              borderColor: m.role === "user" ? "transparent" : t.cardBorder,
                              boxShadow: m.role === "user" ? t.primaryGlow : "none"
                            }}
                            className="max-w-[84%] rounded-2xl border px-4 py-3.5 text-[13.5px] leading-relaxed whitespace-pre-wrap"
                          >
                            {m.role === "assistant" ? (
                      <MarkdownView
                        content={m.text}
                        primaryColor={t.primary}
                        borderColor={t.border}
                        softBg={t.soft}
                        mutedColor={t.muted}
                      />
                    ) : (
                      <div className="whitespace-pre-wrap">{m.text}</div>
                    )}
                            {m.role === "assistant" && <WebSourcesList sources={m.webSources} />}
                          </div>
                          {m.role === "user" && (
                            <div style={{ backgroundColor: t.soft, color: t.primary, borderColor: t.activeBorder }} className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 mt-0.5">
                              <User className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                      ))}

                      {messages.length === 1 && !loadingChat && (
                        <div className="pl-11 flex flex-wrap gap-2">
                          {QUICK_PROMPTS.map((qp) => (
                            <button
                              key={qp.label}
                              type="button"
                              onClick={() => handleSendChat(qp.prompt)}
                              style={{ backgroundColor: t.inputBg, borderColor: t.cardBorder, color: t.text }}
                              className="aurora-card inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-display text-xs font-medium hover:opacity-90"
                            >
                              <Sparkles className="w-3 h-3" style={{ color: t.primary }} />
                              <span>{qp.label}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                  {loadingChat && (
                    <div style={{ color: t.muted }} className="flex items-center gap-2 text-xs pl-11">
                      <Loader2 className="w-4 h-4 animate-spin" style={{ color: t.primary }} />
                      {webSearchEnabled ? "Buscando en internet (Tavily) y analizando fuentes..." : "Analizando fuentes e historial con Gemini..."}
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div style={{ borderColor: t.border }} className="p-4 border-t">
                  <div
                    style={{ backgroundColor: t.inputBg, borderColor: t.cardBorder }}
                    className="flex items-center gap-2 p-1.5 pl-4 rounded-2xl border"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                      placeholder="Pregunta sobre tus documentos..."
                      style={{ color: t.text }}
                      className="flex-1 bg-transparent py-2 text-[13.5px] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSendChat()}
                      disabled={loadingChat}
                      style={{ backgroundColor: t.primary, color: t.primaryText, boxShadow: t.primaryGlow }}
                      className="px-4 py-2.5 rounded-xl font-display text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 hover:opacity-95 transition"
                    >
                      <Send className="w-3.5 h-3.5" /> Enviar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "planificacion" && (
            <div className="space-y-5">
              <div style={cardSurfaceStyle} className="p-6 rounded-3xl border space-y-4">
                <h3 className="font-display text-base font-bold">Generador de Planificación Curricular (BCEP + DUA)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label style={{ color: t.muted }} className="block text-xs font-medium mb-1.5">Nivel Educativo</label>
                    <select value={nivel} onChange={(e) => setNivel(e.target.value)} style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }} className="w-full px-3.5 py-2.5 rounded-xl border text-[13px] outline-none">
                      <option>Sala Cuna Menor</option>
                      <option>Sala Cuna Mayor</option>
                      <option>Nivel Medio Menor</option>
                      <option>Nivel Medio Mayor</option>
                      <option>NT1 (Pre-Kínder)</option>
                      <option>NT2 (Kínder)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ color: t.muted }} className="block text-xs font-medium mb-1.5">Ámbito de Experiencias</label>
                    <select value={ambito} onChange={(e) => { const next = e.target.value; setAmbito(next); const list = BCEP_STRUCTURE[next] || []; if (list.length > 0) setNucleo(list[0]); }} style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }} className="w-full px-3.5 py-2.5 rounded-xl border text-[13px] outline-none">
                      <option>Desarrollo Personal y Social</option>
                      <option>Comunicación Integral</option>
                      <option>Interacción y Comprensión del Entorno</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ color: t.muted }} className="block text-xs font-medium mb-1.5">Núcleo de Aprendizaje</label>
                    <select value={nucleo} onChange={(e) => setNucleo(e.target.value)} style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }} className="w-full px-3.5 py-2.5 rounded-xl border text-[13px] outline-none">
                      {(BCEP_STRUCTURE[ambito] || []).map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ color: t.muted }} className="block text-xs font-medium mb-1.5">Objetivo de Aprendizaje (OA) y Contexto</label>
                  <textarea rows={2} value={oaDetalle} onChange={(e) => { setOaDetalle(e.target.value); setOaCustomEdited(e.target.value.trim().length > 0); }} style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }} className="w-full px-3.5 py-2.5 rounded-xl border text-[13px] outline-none leading-relaxed" />
                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span style={{ color: t.muted }} className="text-[11px] font-medium">
                        Sugerencias de OA para {nivel} · {nucleo}:
                      </span>
                      {oaCustomEdited && (
                        <button
                          type="button"
                          onClick={() => setOaCustomEdited(false)}
                          style={{ color: t.primary }}
                          className="text-[11px] font-semibold hover:underline"
                        >
                          Sincronizar con nivel
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {getOaSuggestions(nivel, nucleo).map((sug, idx) => {
                        const isSelected = oaDetalle.trim() === sug.trim();
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setOaDetalle(sug);
                              setOaCustomEdited(false);
                            }}
                            style={{
                              backgroundColor: isSelected ? t.soft : "transparent",
                              borderColor: isSelected ? t.primary : t.border,
                              color: isSelected ? t.primary : t.muted
                            }}
                            className="text-left px-2.5 py-1.5 rounded-lg border text-[11px] leading-snug hover:opacity-90 transition"
                          >
                            {sug}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button type="button" onClick={handleGeneratePlan} disabled={loadingPlan} style={{ backgroundColor: t.primary, color: t.primaryText, boxShadow: t.primaryGlow }} className="px-4 py-2.5 rounded-xl font-display text-xs font-bold flex items-center gap-2 disabled:opacity-50 hover:opacity-95 transition">
                    {loadingPlan ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {loadingPlan ? "Diseñando experiencia BCEP..." : "Generar Planificación con IA"}
                  </button>
                  {planOutput && (
                    <button type="button" onClick={() => exportToWord("Planificacion_BCEP", `Planificación ${nivel} - ${nucleo}`, planOutput)} style={{ backgroundColor: t.soft, color: t.primary, borderColor: t.activeBorder }} className="px-4 py-2.5 rounded-xl border font-display text-xs font-semibold flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5" /> Descargar Word (.doc)
                    </button>
                  )}
                </div>
              </div>
              {planOutput && (
                <div style={cardSurfaceStyle} className="p-6 rounded-3xl border space-y-3">
                  <span style={{ color: t.muted }} className="text-xs font-display font-semibold">Resultado editable:</span>
                  <>
                  <div className="flex items-center justify-end mb-2">
                    <button
                      type="button"
                      onClick={() => setEditMode((prev) => ({ ...prev, plan: !prev.plan }))}
                      style={{ backgroundColor: t.soft, color: t.primary }}
                      className="px-3 py-1 rounded-lg text-[11px] font-semibold hover:opacity-85 transition"
                    >
                      {editMode.plan ? "Ver formateado" : "Editar texto"}
                    </button>
                  </div>
                  {editMode.plan ? (
                    <textarea rows={16} value={planOutput} onChange={(e) => setPlanOutput(e.target.value)} style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }} className="w-full p-4 rounded-2xl border text-[13.5px] leading-relaxed outline-none" />
                  ) : (
                    <div
                      style={{ backgroundColor: t.bg, borderColor: t.border, color: t.text }}
                      className="w-full p-4 rounded-xl border"
                    >
                      <MarkdownView
                        content={planOutput}
                        primaryColor={t.primary}
                        borderColor={t.border}
                        softBg={t.soft}
                        mutedColor={t.muted}
                      />
                    </div>
                  )}
                </>
                  <WebSourcesList sources={planSources} />
                </div>
              )}
            </div>
          )}

          {activeTab === "evaluacion" && (
            <div className="space-y-5">
              <div style={cardSurfaceStyle} className="p-6 rounded-3xl border space-y-4">
                <h3 className="font-display text-base font-bold">Evaluación Auténtica e Informes al Hogar</h3>
                <p style={{ color: t.muted }} className="text-xs leading-relaxed">Ingresa registros anecdóticos, listas de cotejo o notas de observación (usa iniciales en lugar de nombres reales).</p>
                <textarea rows={4} value={evalInput} onChange={(e) => setEvalInput(e.target.value)} style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }} className="w-full p-4 rounded-2xl border text-[13px] outline-none leading-relaxed" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button type="button" onClick={handleGenerateEval} disabled={loadingEval} style={{ backgroundColor: t.primary, color: t.primaryText, boxShadow: t.primaryGlow }} className="px-4 py-2.5 rounded-xl font-display text-xs font-bold flex items-center gap-2 disabled:opacity-50 hover:opacity-95 transition">
                    {loadingEval ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {loadingEval ? "Redactando informe..." : "Generar Análisis e Informe al Hogar"}
                  </button>
                  {evalOutput && (
                    <button type="button" onClick={() => exportToWord("Informe_Evaluacion_Hogar", "Análisis Técnico e Informe al Hogar", evalOutput)} style={{ backgroundColor: t.soft, color: t.primary, borderColor: t.activeBorder }} className="px-4 py-2.5 rounded-xl border font-display text-xs font-semibold flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5" /> Descargar Word (.doc)
                    </button>
                  )}
                </div>
              </div>
              {evalOutput && (
                <div style={cardSurfaceStyle} className="p-6 rounded-3xl border space-y-3">
                  <>
                  <div className="flex items-center justify-end mb-2">
                    <button
                      type="button"
                      onClick={() => setEditMode((prev) => ({ ...prev, eval: !prev.eval }))}
                      style={{ backgroundColor: t.soft, color: t.primary }}
                      className="px-3 py-1 rounded-lg text-[11px] font-semibold hover:opacity-85 transition"
                    >
                      {editMode.eval ? "Ver formateado" : "Editar texto"}
                    </button>
                  </div>
                  {editMode.eval ? (
                    <textarea rows={14} value={evalOutput} onChange={(e) => setEvalOutput(e.target.value)} style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }} className="w-full p-4 rounded-2xl border text-[13.5px] leading-relaxed outline-none" />
                  ) : (
                    <div
                      style={{ backgroundColor: t.bg, borderColor: t.border, color: t.text }}
                      className="w-full p-4 rounded-xl border"
                    >
                      <MarkdownView
                        content={evalOutput}
                        primaryColor={t.primary}
                        borderColor={t.border}
                        softBg={t.soft}
                        mutedColor={t.muted}
                      />
                    </div>
                  )}
                </>
                  <WebSourcesList sources={evalSources} />
                </div>
              )}
            </div>
          )}

          {activeTab === "portafolio" && (
            <div className="space-y-5">
              <div style={cardSurfaceStyle} className="p-6 rounded-3xl border space-y-4">
                <h3 className="font-display text-base font-bold">Asistente de Portafolio Docente (MBE EP) y Tesis (APA 7)</h3>
                <div>
                  <label style={{ color: t.muted }} className="block text-xs font-medium mb-1.5">Tipo de Redacción Académica</label>
                  <select value={portTipo} onChange={(e) => setPortTipo(e.target.value)} style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }} className="w-full px-3.5 py-2.5 rounded-xl border text-[13px] outline-none">
                    <option>Reflexión Pedagógica Portafolio (MBE EP)</option>
                    <option>Redacción Marco Teórico / Capítulo Tesis (APA 7)</option>
                    <option>Análisis de Resultados y Discusión Pedagógica</option>
                  </select>
                </div>
                <textarea rows={4} value={portInput} onChange={(e) => setPortInput(e.target.value)} style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }} className="w-full p-4 rounded-2xl border text-[13px] outline-none leading-relaxed" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button type="button" onClick={handleGeneratePortafolio} disabled={loadingPort} style={{ backgroundColor: t.primary, color: t.primaryText, boxShadow: t.primaryGlow }} className="px-4 py-2.5 rounded-xl font-display text-xs font-bold flex items-center gap-2 disabled:opacity-50 hover:opacity-95 transition">
                    {loadingPort ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {loadingPort ? "Redactando con citas APA 7..." : "Redactar Texto Académico"}
                  </button>
                  {portOutput && (
                    <button type="button" onClick={() => exportToWord("Portafolio_Tesis_APA7", portTipo, portOutput)} style={{ backgroundColor: t.soft, color: t.primary, borderColor: t.activeBorder }} className="px-4 py-2.5 rounded-xl border font-display text-xs font-semibold flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5" /> Descargar Word (.doc)
                    </button>
                  )}
                </div>
              </div>
              {portOutput && (
                <div style={cardSurfaceStyle} className="p-6 rounded-3xl border space-y-3">
                  <>
                  <div className="flex items-center justify-end mb-2">
                    <button
                      type="button"
                      onClick={() => setEditMode((prev) => ({ ...prev, port: !prev.port }))}
                      style={{ backgroundColor: t.soft, color: t.primary }}
                      className="px-3 py-1 rounded-lg text-[11px] font-semibold hover:opacity-85 transition"
                    >
                      {editMode.port ? "Ver formateado" : "Editar texto"}
                    </button>
                  </div>
                  {editMode.port ? (
                    <textarea rows={15} value={portOutput} onChange={(e) => setPortOutput(e.target.value)} style={{ backgroundColor: t.inputBg, borderColor: t.border, color: t.text }} className="w-full p-4 rounded-2xl border text-[13.5px] leading-relaxed outline-none" />
                  ) : (
                    <div
                      style={{ backgroundColor: t.bg, borderColor: t.border, color: t.text }}
                      className="w-full p-4 rounded-xl border"
                    >
                      <MarkdownView
                        content={portOutput}
                        primaryColor={t.primary}
                        borderColor={t.border}
                        softBg={t.soft}
                        mutedColor={t.muted}
                      />
                    </div>
                  )}
                </>
                  <WebSourcesList sources={portSources} />
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}