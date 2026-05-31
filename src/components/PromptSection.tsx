import React, { useState, useEffect } from "react";
import { ProjectBreakdownResponse } from "../types";
import { Zap, Activity, Coffee, BrainCircuit, HeartHandshake, Loader2, Sparkles, Smile } from "lucide-react";

interface PromptSectionProps {
  onBreakdownReceived: (breakdown: ProjectBreakdownResponse, rawDesc: string, style: 'focus' | 'balanced' | 'steady', burnout: 'easy' | 'regular' | 'challenging') => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export default function PromptSection({ onBreakdownReceived, isLoading, setIsLoading }: PromptSectionProps) {
  const [projectDescription, setProjectDescription] = useState("");
  const [workingStyle, setWorkingStyle] = useState<'focus' | 'balanced' | 'steady'>("balanced");
  const [burnoutPreference, setBurnoutPreference] = useState<'easy' | 'regular' | 'challenging'>("regular");
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadingMessages = [
    "Menghubungi FlowState AI Core...",
    "Menganalisis kompleksitas deskripsi proyek...",
    "Merancang urutan alur aktivitas (Flow) yang optimal...",
    "Memetakan durasi sehat & interval istirahat mikro...",
    "Menghitung urutan urgensi pintar agar tidak kewalahan (burnout)...",
    "Menyatukan energi kreatif Anda ke dalam bentuk visual yang menenangkan..."
  ];

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectDescription.trim()) {
      setErrorMsg("Harap ceritakan atau deskripsikan proyek Anda terlebih dahulu!");
      return;
    }
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/gemini/breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectDescription,
          workingStyle,
          burnoutPreference
        })
      });

      if (!res.ok) {
        throw new Error("Gagal menerima respons dari API server");
      }

      const data: ProjectBreakdownResponse = await res.json();
      onBreakdownReceived(data, projectDescription, workingStyle, burnoutPreference);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Terjadi kesalahan ketika memproses dengan AI. Coba gunakan deskripsi proyek yang berbeda atau kirim ulang.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickTemplate = (desc: string) => {
    setProjectDescription(desc);
  };

  if (isLoading) {
    return (
      <div className="flex min-height-[60vh] flex-col items-center justify-center text-center p-6 bg-slate-950/20 backdrop-blur-md rounded-3xl border border-white/5 mx-auto max-w-2xl shadow-xl">
        <div className="relative flex items-center justify-center mb-8">
          <div className="absolute h-24 w-24 rounded-full border-4 border-cyan-400/20 border-t-cyan-400 animate-spin" />
          <Loader2 className="h-10 w-10 text-cyan-400 animate-pulse" />
        </div>
        
        <span className="rounded-full bg-cyan-400/10 border border-cyan-400/20 px-3 py-1 text-[10px] font-bold tracking-widest text-cyan-300 uppercase mb-4 animate-bounce">
          AI SEDANG DEKOMPOSISI PROYEK
        </span>

        <h3 className="font-display text-xl font-bold text-white mb-2 tracking-tight transition-all">
          {loadingMessages[loadingStep]}
        </h3>
        
        <p className="text-xs text-slate-400 max-w-md mt-2 leading-relaxed">
          FlowState AI tidak hanya membuat daftar, tetapi menyusun rincian langkah kecil yang aman terhadap kesehatan mental Anda agar terhindar dari rasa bosan dan burnout.
        </p>

        {/* Breathing cue for active loading patience */}
        <div className="mt-8 flex items-center gap-2 rounded-xl bg-teal-500/5 px-4 py-2 border border-teal-500/10 text-[11px] text-teal-300">
          <Activity className="h-3.5 w-3.5 animate-pulse text-teal-400" />
          <span>Sambil menunggu, rilekskan bahu Anda dan tarik napas panjang...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-2">
      {errorMsg && (
        <div className="mb-6 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-xs font-medium text-rose-300 text-left">
          {errorMsg}
        </div>
      )}

      <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle decorative background blur */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-48 w-48 rounded-full bg-cyan-500/10 blur-[50px] pointer-events-none" />

        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/25">
            <BrainCircuit className="h-5 w-5 text-cyan-400" />
          </div>
          <div className="text-left">
            <h3 className="font-display text-lg font-bold text-white">Buat Alur Rencana Baru dengan AI</h3>
            <p className="text-xs text-slate-400">Tulis apa yang sedang ingin Anda selesaikan, biarkan AI yang membaginya</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Main prompt input */}
          <div className="text-left">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Deskripsikan Proyek atau Tugas Anda
            </label>
            <textarea
              rows={4}
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              placeholder="Contoh: Saya ingin merintis bisnis jualan baju online lokal, harus mempersiapkan peluncuran pre-order pertama, membuat materi konten promosi Instagram, dan riset kompetitor..."
              className="w-full rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/20 transition-all resize-none leading-relaxed"
            />
            {/* Quick Template tags */}
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="text-[10px] text-slate-400">Ide cepat:</span>
              <button 
                type="button"
                onClick={() => handleQuickTemplate("Belajar dasar figma & membuat UI prototype dashboard toko obat dalam 3 hari")}
                className="rounded-full bg-white/5 border border-white/5 hover:border-cyan-500/20 hover:bg-white/10 px-2.5 py-1 text-[10px] text-slate-300 transition-all cursor-pointer"
              >
                学习 UI figma
              </button>
              <button 
                type="button"
                onClick={() => handleQuickTemplate("Mempersiapkan materi presentasi ujian skripsi teknik kelautan bab satu sampai tiga")}
                className="rounded-full bg-white/5 border border-white/5 hover:border-cyan-500/20 hover:bg-white/10 px-2.5 py-1 text-[10px] text-slate-300 transition-all cursor-pointer"
              >
                Materi Skripsi
              </button>
              <button 
                type="button"
                onClick={() => handleQuickTemplate("Merapikan seisi kamar kos, decluttering buku-buku lama, dan menata meja kerja minimalis")}
                className="rounded-full bg-white/5 border border-white/5 hover:border-cyan-500/20 hover:bg-white/10 px-2.5 py-1 text-[10px] text-slate-300 transition-all cursor-pointer"
              >
                Organize Meja Kerja
              </button>
            </div>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            {/* Working Style Choice */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2.5">
                Gaya Kerja Anda
              </label>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setWorkingStyle("focus")}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    workingStyle === "focus"
                      ? "bg-cyan-500/10 border-cyan-400 text-white"
                      : "bg-slate-950/20 border-white/5 text-slate-400 hover:bg-slate-950/40 hover:text-white"
                  }`}
                >
                  <Zap className={`h-4 w-4 ${workingStyle === "focus" ? "text-cyan-400" : "text-slate-400"}`} />
                  <div>
                    <h4 className="text-xs font-bold">Fokus & Cepat (Fast Focus)</h4>
                    <p className="text-[10px] opacity-80 leading-tight">Langkah padat, cocok untuk kebutuhan tenggat waktu dekat.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setWorkingStyle("balanced")}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    workingStyle === "balanced"
                      ? "bg-blue-500/10 border-blue-400 text-white"
                      : "bg-slate-950/20 border-white/5 text-slate-400 hover:bg-slate-950/40 hover:text-white"
                  }`}
                >
                  <Activity className={`h-4 w-4 ${workingStyle === "balanced" ? "text-blue-400" : "text-slate-400"}`} />
                  <div>
                    <h4 className="text-xs font-bold">Terjadwal & Seimbang</h4>
                    <p className="text-[10px] opacity-80 leading-tight">Kombinasi merata antara fokus dan interval pemulihan energi.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setWorkingStyle("steady")}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    workingStyle === "steady"
                      ? "bg-teal-500/10 border-teal-400 text-white"
                      : "bg-slate-950/20 border-white/5 text-slate-400 hover:bg-slate-950/40 hover:text-white"
                  }`}
                >
                  <Coffee className={`h-4 w-4 ${workingStyle === "steady" ? "text-teal-400" : "text-slate-400"}`} />
                  <div>
                    <h4 className="text-xs font-bold">Stabil & Santai (Zen Mastery)</h4>
                    <p className="text-[10px] opacity-80 leading-tight">Tekanan rendah, menitikberatkan ketenangan proses berkarya.</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Burnout Prevention Factor */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2.5">
                Pacing Jeda Anti-Burnout
              </label>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setBurnoutPreference("easy")}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    burnoutPreference === "easy"
                      ? "bg-emerald-500/10 border-emerald-400 text-white"
                      : "bg-slate-950/20 border-white/5 text-slate-400 hover:bg-slate-950/40 hover:text-white"
                  }`}
                >
                  <Smile className={`h-4 w-4 ${burnoutPreference === "easy" ? "text-emerald-400" : "text-slate-400"}`} />
                  <div>
                    <h4 className="text-xs font-bold">Banyak Jeda mikro (Restful)</h4>
                    <p className="text-[10px] opacity-80 leading-tight">Istirahat singkat tiap 20 menit berkegiatan demi kesegaran mental.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setBurnoutPreference("regular")}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    burnoutPreference === "regular"
                      ? "bg-cyan-500/10 border-cyan-400 text-white"
                      : "bg-slate-950/20 border-white/5 text-slate-400 hover:bg-slate-950/40 hover:text-white"
                  }`}
                >
                  <HeartHandshake className={`h-4 w-4 ${burnoutPreference === "regular" ? "text-cyan-400" : "text-slate-400"}`} />
                  <div>
                    <h4 className="text-xs font-bold">Standar Progresif</h4>
                    <p className="text-[10px] opacity-80 leading-tight">Interval normal yang optimal untuk menjaga konsistensi jangka panjang.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setBurnoutPreference("challenging")}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    burnoutPreference === "challenging"
                      ? "bg-purple-500/10 border-purple-400 text-white"
                      : "bg-slate-950/20 border-white/5 text-slate-400 hover:bg-slate-950/40 hover:text-white"
                  }`}
                >
                  <Sparkles className={`h-4 w-4 ${burnoutPreference === "challenging" ? "text-purple-400" : "text-slate-400"}`} />
                  <div>
                    <h4 className="text-xs font-bold">Tantangan Terpusat (Active Peak)</h4>
                    <p className="text-[10px] opacity-80 leading-tight">Sesi kerja panjang berturut-turut diikuti istirahat istirahat reflektif.</p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Action Trigger */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-600 p-3.5 text-xs font-bold tracking-wider text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:brightness-110 -translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              MEMULAI ALUR KERJA ADAPTIF DISUSUN AI →
            </button>
            <p className="text-[10px] text-center text-slate-400 mt-2.5">
              Alur tugas AI didasarkan pada tingkat kognitif terbaik & peredam stres manusiawi.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
