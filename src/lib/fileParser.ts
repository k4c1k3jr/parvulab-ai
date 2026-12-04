export interface ParsedDocument {
  text: string;
  category: string;
  truncated: boolean;
}

const MAX_CHARS = 50000;

export async function extractTextFromFile(file: File): Promise<ParsedDocument> {
  const nameLower = file.name.toLowerCase();
  const ext = nameLower.split(".").pop() || "";
  let rawText = "";
  let category = "Archivo";

  try {
    if (ext === "pdf") {
      category = "PDF";
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
      const pages: string[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        if (pageText) {
          pages.push(`--- PÁGINA ${i} ---\n${pageText}`);
        }
      }

      rawText = pages.join("\n\n");
      if (!rawText.trim()) {
        throw new Error("El PDF parece ser una imagen escaneada sin capa de texto seleccionable.");
      }
    } else if (["xlsx", "xls", "xlsm", "xlsb", "ods", "csv"].includes(ext)) {
      category = "Excel";
      const XLSX = await import("xlsx");
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheets: string[] = [];

      for (const sheetName of workbook.SheetNames) {
        const worksheet = workbook.Sheets[sheetName];
        const csv = XLSX.utils.sheet_to_csv(worksheet, { blankrows: false }).trim();
        if (csv) {
          sheets.push(`--- HOJA: ${sheetName} ---\n${csv}`);
        }
      }
      rawText = sheets.join("\n\n");
    } else if (ext === "docx") {
      category = "Word";
      const mammothMod = await import("mammoth");
      const extractRawText = mammothMod.extractRawText || mammothMod.default?.extractRawText;
      const buffer = await file.arrayBuffer();
      const result = await extractRawText({ arrayBuffer: buffer });
      rawText = result.value || "";
    } else if (ext === "doc") {
      throw new Error("El formato antiguo .doc no es compatible directamente; guárdalo como .docx o copia y pega el texto.");
    } else if (ext === "pptx") {
      category = "PowerPoint";
      const JSZip = (await import("jszip")).default;
      const buffer = await file.arrayBuffer();
      const zip = await JSZip.loadAsync(buffer);
      const slideFiles = Object.keys(zip.files)
        .filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))
        .sort((a, b) => {
          const numA = parseInt(a.match(/slide(\d+)\.xml/)?.[1] || "0", 10);
          const numB = parseInt(b.match(/slide(\d+)\.xml/)?.[1] || "0", 10);
          return numA - numB;
        });

      const parser = new DOMParser();
      const slidesText: string[] = [];

      for (let idx = 0; idx < slideFiles.length; idx++) {
        const xmlStr = await zip.files[slideFiles[idx]].async("string");
        const xmlDoc = parser.parseFromString(xmlStr, "application/xml");
        const textNodes = Array.from(xmlDoc.getElementsByTagName("a:t"));
        const line = textNodes.map((n) => n.textContent || "").join(" ").replace(/\s+/g, " ").trim();
        if (line) {
          slidesText.push(`--- DIAPOSITIVA ${idx + 1} ---\n${line}`);
        }
      }
      rawText = slidesText.join("\n\n");
    } else {
      category = "Texto";
      rawText = await file.text();
    }

    const cleaned = rawText.trim();
    if (!cleaned) {
      throw new Error(`No se encontró texto legible dentro de "${file.name}".`);
    }

    const truncated = cleaned.length > MAX_CHARS;
    return {
      text: truncated ? cleaned.slice(0, MAX_CHARS) : cleaned,
      category,
      truncated
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : `No se pudo leer el archivo ${file.name}`;
    throw new Error(msg);
  }
}