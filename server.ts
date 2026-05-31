import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize GoogleGenAI client lazily or safely
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY key is missing. FlowState will run with local mock breakdown fallback.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Fallback high-quality mock data when API key is missing
const getMockBreakdown = (projectDescription: string, style: string, burnoutPref: string) => {
  return {
    projectName: projectDescription.slice(0, 30) + " AI Flow",
    projectDescription: `Proyek '${projectDescription}' yang disesuaikan dengan ritme kerja ${style === 'focus' ? 'Fokus & Cepat' : style === 'balanced' ? 'Seimbang & Sehat' : 'Stabil & Lambat'}.`,
    burnoutPreventionStrategy: "Kami menjadwalkan jeda istirahat mikro setiap selesai mengerjakan satu langkah. Jangan terburu-buru, energi Anda adalah aset terbaik.",
    scheduleOverview: "Seluruh alur dialokasikan ke dalam beberapa fase terpisah agar Anda tetap relaks.",
    tasks: [
      {
        id: "task-1",
        title: "Riset Dasar & Cari Konseptual Utama",
        description: "Pelajari referensi sejenis dan buat core core ideation. Hindari membuka multi-tab agar fokus terjaga.",
        durationMinutes: 30,
        burnoutPreventionAdvice: "Setelah ini berakhir, ambil air putih dan regangkan mata Anda selama 2 menit.",
        order: 1,
        urgencyLevel: "high",
        status: "pending",
        scheduledTime: "Hari ini, 09:00 WIB",
        phaseName: "Fase 1: Orientasi",
        isReminderSet: true
      },
      {
        id: "task-2",
        title: "Merancang Kerangka Struktur",
        description: "Tulis poin-poin utama dalam core notes. visualisasikan alur diagram sederhana.",
        durationMinutes: 45,
        burnoutPreventionAdvice: "Putar musik instrumen lo-fi yang menenangkan selagi Anda mencoret-coret.",
        order: 2,
        urgencyLevel: "high",
        status: "pending",
        scheduledTime: "Hari ini, 10:15 WIB",
        phaseName: "Fase 1: Orientasi",
        isReminderSet: false
      },
      {
        id: "task-3",
        title: "Pembuatan Komponen Inti Pekerjaan",
        description: "Mulai masuk ke pengerjaan detail. Fokus pada bagian yang paling memberikan dampak terlebih dahulu.",
        durationMinutes: 60,
        burnoutPreventionAdvice: "Metode Pomodoro aktif! Istirahat 5 menit setelah fokus penuh.",
        order: 3,
        urgencyLevel: "medium",
        status: "pending",
        scheduledTime: "Besok, 09:00 WIB",
        phaseName: "Fase 2: Eksekusi Efisien",
        isReminderSet: false
      },
      {
        id: "task-4",
        title: "Melakukan Review & Penyempurnaan Hasil",
        description: "Evaluasi hasil kerjaan, rapikan typo atau glitch kecil yang masih bersisa.",
        durationMinutes: 40,
        burnoutPreventionAdvice: "Tarik napas dalam 4 detik, tahan 4 detik, embuskan 4 detik. Anda hampir selesai!",
        order: 4,
        urgencyLevel: "low",
        status: "pending",
        scheduledTime: "Besok, 13:00 WIB",
        phaseName: "Fase 3: Poles Sempurna",
        isReminderSet: true
      }
    ]
  };
};

// API Endpoint for project breakdown using Gemini 3.5 Flash
app.post("/api/gemini/breakdown", async (req, res) => {
  const { projectDescription, workingStyle, burnoutPreference } = req.body;

  if (!projectDescription || typeof projectDescription !== "string") {
    res.status(400).json({ error: "Deskripsi proyek diperlukan dan harus bertipe string" });
    return;
  }

  // If apiKey is missing or set to mock value, short-circuit gracefully to mock data
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
    console.log("Using mock breakdown fallback (No GEMINI_API_KEY configured)");
    res.json(getMockBreakdown(projectDescription, workingStyle, burnoutPreference));
    return;
  }

  try {
    const ai = getGenAI();

    const promptMessage = `
Kamu adalah core engine dari "FlowState AI", asisten produktivitas cerdas & penuh empati.
Tugas kamu adalah memecah deskripsi proyek berikut menjadi langkah-langkah kecil (task) yang sangat taktis, membumi, tidak mengintimidasi, dan dirancang khusus untuk mencegah kelelahan mental (burnout).

PROYEK DETAIL:
- Deskripsi: "${projectDescription}"
- Gaya Kerja Pengguna: ${workingStyle === 'focus' ? 'Sangat Fokus & Cepat (Pomodoro ketat)' : workingStyle === 'balanced' ? 'Seimbang (Kombinasi fokus dan istirahat bernutrisi)' : 'Stabil & Santai (Kecepatan bertahap, tekanan rendah)'}
- Aturan Mencegah Burnout: ${burnoutPreference === 'easy' ? 'Sangat Santai & Banyak Jeda Menenangkan' : burnoutPreference === 'regular' ? 'Jeda Istirahat Standar' : 'Tantangan Tinggi dengan Jeda Terstruktur'}

Aturan Pemecahan:
1. Hubungkan tugas sebagai sebuah Alur/Flow yang berurutan (order 1, 2, 3, dst).
2. Maksimal pecah menjadi 4-6 tugas kecil. Jangan terlalu banyak agar tidak membuat kewalahan (burnout).
3. Setiap tugas harus diberi 'burnoutPreventionAdvice' yang kreatif, nyata (seperti mencuci muka, minum segelas air hangat, bernapas kotak/box breathing, mendengarkan 1 lagu instrumental).
4. Kelompokkan ke dalam beberapa fase atau "phaseName" (misal: "Orientasi & Persiapan", "Eksekusi Utama", "Sesi Poles Akhir").
5. Tentukan "urgencyLevel" secara cerdas ('high', 'medium', atau 'low') dan berikan perkiraan waktu "durationMinutes" realistis (biasanya berkisar 20 sampai 60 menit).
6. Tentukan waktu mulai realistis "scheduledTime" dalam bahasa Indonesia ceria (e.g., "Hari ini, 09:15 WIB", "Besok, 10:00 WIB").

Jawablah dalan format JSON yang valid dan lengkap sesuai struktur skema. Gunakan bahasa Indonesia yang ramah, sopan, mengayomi, dan memotivasi.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            projectName: { type: Type.STRING, description: "Nama proyek ringkas, padat, dan estetik" },
            projectDescription: { type: Type.STRING, description: "Ringkasan proyek buatan AI yang mendorong semangat" },
            burnoutPreventionStrategy: { type: Type.STRING, description: "Strategi utama mencegah burnout yang paling cocok untuk proyek ini" },
            scheduleOverview: { type: Type.STRING, description: "Ikhtisar jadwal dan pembagian energi kerja" },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "ID unik misal 'task-1', 'task-2' dst" },
                  title: { type: Type.STRING, description: "Judul task singkat dan jelas" },
                  description: { type: Type.STRING, description: "Detail kegiatan task yang operasional dan santai" },
                  durationMinutes: { type: Type.NUMBER, description: "Durasi durasi dalam menit" },
                  burnoutPreventionAdvice: { type: Type.STRING, description: "Saran rileksasi konkret pasca-task" },
                  order: { type: Type.NUMBER, description: "Urutan langkah (1, 2, 3..)" },
                  urgencyLevel: { type: Type.STRING, description: "Pilihan: 'high', 'medium', 'low'" },
                  status: { type: Type.STRING, description: "Wajib diisi string 'pending'" },
                  scheduledTime: { type: Type.STRING, description: "Waktu penugasan yang bersahabat, misal: 'Hari ini, 14:00 WIB'" },
                  phaseName: { type: Type.STRING, description: "Nama grup fase pengerjaan" },
                  isReminderSet: { type: Type.BOOLEAN, description: "Apakah butuh pengingat di awal" }
                },
                required: ["id", "title", "description", "durationMinutes", "burnoutPreventionAdvice", "order", "urgencyLevel", "status", "scheduledTime", "phaseName", "isReminderSet"]
              }
            }
          },
          required: ["projectName", "projectDescription", "burnoutPreventionStrategy", "scheduleOverview", "tasks"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Respons teks kosong dari Gemini");
    }

    const payload = JSON.parse(text.trim());
    res.json(payload);
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    res.status(500).json({ error: "Gagal memproses alur kerja dengan AI. " + err.message });
  }
});

// Setup Vite Dev server middleware or production serving
async function bootstrap() {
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
    console.log(`[FlowState server] running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Bootstrap failure:", err);
});
