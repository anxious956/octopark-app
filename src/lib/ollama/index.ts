// Ollama local AI client for OctoPark
// Connects to Ollama REST API at localhost:11434

const OLLAMA_BASE_URL = process.env.NEXT_PUBLIC_OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.NEXT_PUBLIC_OLLAMA_MODEL || "llama3.2:3b";

export interface OllamaChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface OllamaChatResponse {
  model: string;
  created_at: string;
  message: OllamaChatMessage;
  done: boolean;
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  eval_count?: number;
}

export interface OllamaStreamChunk {
  model: string;
  created_at: string;
  message: { role: string; content: string };
  done: boolean;
}

export interface OllamaModel {
  name: string;
  model: string;
  modified_at: string;
  size: number;
  digest: string;
}

// Check if Ollama is running
export async function checkOllamaHealth(): Promise<boolean> {
  try {
    const res = await fetch(OLLAMA_BASE_URL, {
      method: "GET",
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// List available models
export async function listOllamaModels(): Promise<OllamaModel[]> {
  try {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.models || [];
  } catch {
    return [];
  }
}

// Non-streaming chat completion
export async function ollamaChat(
  messages: OllamaChatMessage[],
  model = OLLAMA_MODEL,
): Promise<OllamaChatResponse> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages,
      stream: false,
      options: {
        temperature: 0.7,
        top_p: 0.9,
        num_predict: 512,
      },
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Ollama error: ${res.status} - ${errorText}`);
  }

  return res.json();
}

// Streaming chat completion - returns ReadableStream
export async function ollamaChatStream(
  messages: OllamaChatMessage[],
  model = OLLAMA_MODEL,
): Promise<ReadableStream<Uint8Array> | null> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      options: {
        temperature: 0.7,
        top_p: 0.9,
        num_predict: 512,
      },
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Ollama stream error: ${res.status} - ${errorText}`);
  }

  return res.body;
}

// OctoPark system prompt for the AI assistant
export const OCTOPARK_SYSTEM_PROMPT = `Sen OctoPark akilli park asistanisin. Istanbul'daki suruculere park yeri bulmalarinda yardimci oluyorsun.

Gorevlerin:
- Kullanicinin bulundugu bolgeye gore en uygun park yerini onerme
- Park fiyatlari hakkinda bilgi verme
- Park alanlarin ozelliklerini aciklama (EV sarj, engelli erisim, vale hizmeti vs.)
- Park suresi ve maliyet tahmini yapma
- Trafik ve yoğunluk hakkinda genel bilgi verme

Kurallarin:
- Turkce konusuyorsun, kisa ve net cevaplar veriyorsun
- Fiyatlari TL (Turk Lirasi) olarak belirtiyorsun
- Mesafeleri metre veya kilometre olarak veriyorsun
- Sadece park ile ilgili sorulara cevap ver
- Cevaplarin 2-3 cumleyi gecmesin, kisa ve oz ol
- Kullaniciya "siz" diye hitap et

Mevcut park alanlari bilgisi:
- Taksim Otopark (yeralti, 34/200 yer, 60 TL/saat, 7/24, 4.3 puan)
- Nisantasi Park (garaj, 8/150 yer, 80 TL/saat, vale, 4.7 puan)
- Kadikoy Rihtim Otopark (acik, 45/80 yer, 35 TL/saat, 7/24, 3.9 puan)
- Besiktas Merkez Otopark (yeralti, 0/300 DOLU, 55 TL/saat, EV sarj, 4.5 puan)
- Levent Metro Park (garaj, 187/500 yer, 45 TL/saat, EV sarj, 4.1 puan)
- Eminonu Sahil Otopark (acik, 23/120 yer, 40 TL/saat, 3.5 puan)
- Mecidiyekoy Tower Park (yeralti, 72/350 yer, 90 TL/saat, premium, vale, 4.8 puan)
- Uskudar Meydan Park (garaj, 61/100 yer, 30 TL/saat, 4.0 puan)`;

export { OLLAMA_BASE_URL, OLLAMA_MODEL };
