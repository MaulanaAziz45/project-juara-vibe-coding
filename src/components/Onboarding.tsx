import React, { useState } from "react";
import { Sparkles, Compass, Shield, Wind, ArrowRight, ArrowLeft } from "lucide-react";

interface OnboardingProps {
  onComplete: () => void;
  userName: string;
}

export default function Onboarding({ onComplete, userName }: OnboardingProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: `Halo ${userName}! Kenalan dengan FlowState AI.`,
      description: "Ini bukan aplikasi daftar tugas (todo list) biasa yang kaku dan mengintimidasi. FlowState didesain untuk menjadi co-pilot kerja yang memecah proyek rumit menjadi alur santai.",
      icon: <Sparkles className="h-10 w-10 text-cyan-400" />,
      tag: "CORE PHILOSOPHY",
      bgGradient: "from-blue-600/25 to-cyan-500/10"
    },
    {
      title: "Dekompisisi Pintar bertenaga AI",
      description: "Cukup ketik proyek impian atau tumpukan beban kerja Anda dalam satu kalimat alami. AI kami akan secara otomatis menganalisis, menjadwalkan, dan memecahnya menjadi langkah-langkah mikro yang logis.",
      icon: <Compass className="h-10 w-10 text-blue-400" />,
      tag: "SMART BREAKDOWN",
      bgGradient: "from-violet-600/25 to-blue-500/10"
    },
    {
      title: "Alur Visual Urutan (Alur/Chains)",
      description: "Daftar tugas Anda disajikan dalam format alur berantai yang indah dan mengalir (Flow). Anda hanya fokus ke satu tugas aktif dalam satu waktu untuk menghindari kelelahan mental (anti-overwhelm).",
      icon: <Shield className="h-10 w-10 text-teal-400" />,
      tag: "THE FLOW METHOD",
      bgGradient: "from-teal-600/25 to-cyan-500/10"
    },
    {
      title: "Break Zone & Latihan Napas Kotak",
      description: "Dilengkapi pengingat interaktif dan Break Zone terintegrasi. Anda bisa beristirahat di sela-sela fokus dengan berlatih Box Breathing yang dipandu ritme visual interaktif.",
      icon: <Wind className="h-10 w-10 text-emerald-400" />,
      tag: "BURNOUT PREVENTION",
      bgGradient: "from-emerald-600/25 to-teal-500/10"
    }
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  return (
    <div className="flex min-height-[70vh] items-center justify-center px-4 py-6">
      <div className={`glass-panel w-full max-w-xl rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden transition-all duration-500 bg-gradient-to-br ${slides[currentSlide].bgGradient}`}>
        {/* Progress bar indicators */}
        <div className="absolute top-0 left-0 w-full h-1.5 flex gap-1 bg-slate-900/40">
          {slides.map((_, i) => (
            <div 
              key={i} 
              className={`h-full transition-all duration-300 ${
                i <= currentSlide ? "bg-gradient-to-r from-cyan-400 to-blue-500" : "bg-white/10"
              }`}
              style={{ width: `${100 / slides.length}%` }}
            />
          ))}
        </div>

        {/* Content Wrapper */}
        <div className="mt-4 flex flex-col items-center text-center">
          {/* Animated Glow Container */}
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-950/40 border border-white/10 shadow-lg shadow-black/20">
            {slides[currentSlide].icon}
          </div>

          <span className="rounded-full bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 text-[10px] font-bold tracking-widest text-cyan-300 uppercase mb-3">
            {slides[currentSlide].tag}
          </span>

          <h2 className="font-display text-2xl font-bold text-white mb-4 tracking-tight leading-snug">
            {slides[currentSlide].title}
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed max-w-md">
            {slides[currentSlide].description}
          </p>
        </div>

        {/* Navigation buttons */}
        <div className="mt-10 flex items-center justify-between">
          <button
            onClick={handlePrev}
            disabled={currentSlide === 0}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
              currentSlide === 0 
                ? "text-slate-600 cursor-not-allowed opacity-30" 
                : "text-slate-300 hover:text-white bg-white/5 border border-white/5"
            }`}
          >
            <ArrowLeft className="h-4 w-4" /> Kembali
          </button>

          <button
            onClick={handleNext}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/35 hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            {currentSlide === slides.length - 1 ? "Mulai Rancang Proyek" : "Selanjutnya"}{" "}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Skip button info */}
        <div className="mt-6 text-center">
          <button 
            onClick={onComplete}
            className="text-[11px] text-slate-400 hover:text-cyan-300 underline transition-all cursor-pointer"
          >
            Lewati penjelasan & langsung buat tugas
          </button>
        </div>
      </div>
    </div>
  );
}
