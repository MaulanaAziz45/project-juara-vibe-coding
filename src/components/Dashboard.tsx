import React, { useState, useEffect, useRef } from "react";
import { FlowTask, ProjectBreakdownResponse } from "../types";
import { 
  Compass, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Coffee, 
  Wind, 
  Bell, 
  BellRing, 
  Plus, 
  Play, 
  Pause, 
  Check, 
  Sparkles, 
  RefreshCw, 
  Flame,
  User,
  Bot,
  Activity,
  Heart,
  Undo2,
  BookOpen,
  Folder,
  Settings,
  Zap
} from "lucide-react";
import { playZenSound } from "../utils/audio";

interface DashboardProps {
  breakdown: ProjectBreakdownResponse;
  rawDesc: string;
  onAddNewTask: (task: FlowTask) => void;
  onUpdateTasks: (tasks: FlowTask[]) => void;
  onModifyProject: (newDesc: string) => void;
  onRestart: () => void;
}

export default function Dashboard({ 
  breakdown, 
  rawDesc, 
  onAddNewTask, 
  onUpdateTasks, 
  onModifyProject,
  onRestart 
}: DashboardProps) {
  const [tasks, setTasks] = useState<FlowTask[]>(breakdown.tasks);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(
    breakdown.tasks.length > 0 ? breakdown.tasks[0].id : null
  );

  // Active navigation tab in left sidebar
  const [activeTab, setActiveTab] = useState<'flow' | 'focus' | 'tasks' | 'insights' | 'analytics' | 'settings'>('flow');

  // Timer Focus state
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60);
  const timerIntervalRef = useRef<any>(null);

  // Box Breathing exercise state
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'holdIn' | 'exhale' | 'holdOut'>('inhale');
  const [breathCountdown, setBreathCountdown] = useState(4);
  const breathIntervalRef = useRef<any>(null);

  // Subtasks checklist persistence
  const [checkedSubTasks, setCheckedSubTasks] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem("flowstate_subtasks");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("flowstate_subtasks", JSON.stringify(checkedSubTasks));
  }, [checkedSubTasks]);

  const handleToggleSubTask = (taskId: string, subIndex: number, subText: string) => {
    const key = `${taskId}-sub-${subIndex}`;
    const nextChecked = !checkedSubTasks[key];
    setCheckedSubTasks(prev => ({
      ...prev,
      [key]: nextChecked
    }));
    playZenSound('bell');
    addToast(nextChecked ? `Pecahan tugas selesai: "${subText}"` : `Langkah dikembalikan untuk pengerjaan.`, 'info');
  };

  const getMicroSteps = (task: FlowTask) => {
    const titleKey = task.title || "Langkah";
    // Formulate 3 distinct parts contextually
    return [
      `Fokus Awal: Persiapkan ide pokok & analisis referensi untuk "${titleKey.substring(0, 30)}..."`,
      `Fokus Eksekusi: Langkah pembuatan draf & optimasi komponen penting`,
      `Fokus Tinjauan: Uji kelayakan hasil akhir & lakukan peregangan otot`
    ];
  };

  // Re-engineer / dynamic task addition
  const [additionText, setAdditionText] = useState("");

  // Toast notifications for interactive reminders
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'alert' | 'info' }[]>([]);

  const addToast = (message: string, type: 'success' | 'alert' | 'info' = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    playZenSound('notification');
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  // Synchronize internal tasks state with parent if needed
  useEffect(() => {
    setTasks(breakdown.tasks);
    if (breakdown.tasks.length > 0 && !activeTaskId) {
      setActiveTaskId(breakdown.tasks[0].id);
    }
  }, [breakdown]);

  // Sync back to parent when tasks change
  const syncWithParent = (updated: FlowTask[]) => {
    setTasks(updated);
    onUpdateTasks(updated);
  };

  // Timer logic
  useEffect(() => {
    if (isTimerRunning) {
      const activeTask = tasks.find(t => t.id === activeTaskId);
      if (activeTask && secondsRemaining === 25 * 60) {
        setSecondsRemaining(activeTask.durationMinutes * 60);
      }

      timerIntervalRef.current = setInterval(() => {
        setSecondsRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            setIsTimerRunning(false);
            playZenSound('level');
            addToast(`Selamat! Sesi fokus '${activeTask?.title}' telah usai. Ambil jeda sehat.`, 'success');
            
            if (activeTaskId) {
              handleToggleComplete(activeTaskId);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [isTimerRunning, activeTaskId]);

  // Box Breathing Loop
  useEffect(() => {
    if (isBreathing) {
      playZenSound('breath');
      breathIntervalRef.current = setInterval(() => {
        setBreathCountdown(prev => {
          if (prev <= 1) {
            setBreathPhase(curr => {
              let nextPhase: 'inhale' | 'holdIn' | 'exhale' | 'holdOut' = 'inhale';
              if (curr === 'inhale') {
                nextPhase = 'holdIn';
                addToast("Tahan napas Anda... Jaga paru-paru tetap tenang", 'info');
              } else if (curr === 'holdIn') {
                nextPhase = 'exhale';
                addToast("Hembuskan perlahan... Lepaskan beban pikiran", 'info');
              } else if (curr === 'exhale') {
                nextPhase = 'holdOut';
                addToast("Tahan napas kosong... Rasakan keheningan batin", 'info');
              } else if (curr === 'holdOut') {
                nextPhase = 'inhale';
                addToast("Tarik napas kembali... Isi energi segar baru", 'success');
              }
              playZenSound('breath');
              return nextPhase;
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (breathIntervalRef.current) {
        clearInterval(breathIntervalRef.current);
      }
      setBreathCountdown(4);
      setBreathPhase('inhale');
    }
    return () => clearInterval(breathIntervalRef.current);
  }, [isBreathing]);

  // Actions
  const handleToggleComplete = (id: string) => {
    const updated = tasks.map(t => {
      if (t.id === id) {
        const isNowCompleted = t.status !== 'completed';
        if (isNowCompleted) {
          playZenSound('level');
          addToast(`Tugas "${t.title}" diselesaikan! Ingatlah untuk istirahat sejenak.`, 'success');
        }
        return { 
          ...t, 
          status: (isNowCompleted ? 'completed' : 'pending') as 'completed' | 'pending'
        };
      }
      return t;
    });
    syncWithParent(updated);
  };

  const handleSelectActiveTask = (id: string) => {
    setActiveTaskId(id);
    const task = tasks.find(t => t.id === id);
    if (task) {
      setSecondsRemaining(task.durationMinutes * 60);
      setIsTimerRunning(false);
      playZenSound('bell');
      addToast(`Fokus aktif diarahkan ke: ${task.title}`, 'info');
    }
  };

  const handleToggleReminder = (id: string) => {
    const updated = tasks.map(t => {
      if (t.id === id) {
        const nextState = !t.isReminderSet;
        addToast(
          nextState 
            ? `Pengingat interaktif diaktifkan untuk "${t.title}"` 
            : `Pengingat dinonaktifkan untuk "${t.title}"`,
          'info'
        );
        return { ...t, isReminderSet: nextState };
      }
      return t;
    });
    syncWithParent(updated);
  };

  const handleAddTaskManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!additionText.trim()) return;

    const newTask: FlowTask = {
      id: `task-manual-${Date.now()}`,
      title: additionText.trim(),
      description: "Langkah pelengkap ditambahkan secara dinamis ke peta jalan alur kognitif Anda.",
      durationMinutes: 30,
      burnoutPreventionAdvice: "Minum segelas air putih dan regangkan tubuh sebelum memulai.",
      order: tasks.length + 1,
      urgencyLevel: "medium",
      status: "pending",
      scheduledTime: "Hari ini, Menyesuaikan",
      phaseName: "Fase Dinamis",
      isReminderSet: true
    };

    const updated = [...tasks, newTask];
    syncWithParent(updated);
    addToast(`Berhasil menyisipkan tugas baru ke dalam alur!`, 'success');
    setAdditionText("");
  };

  // Helper formatting for timer mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const activeTaskObj = tasks.find(t => t.id === activeTaskId);

  // Compute stats for Plan Summary
  const totalFocusMinutes = tasks.reduce((sum, t) => sum + (t.status !== 'completed' ? t.durationMinutes : 0), 0);
  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const pendingCount = tasks.length - completedCount;

  // Task-specific icon mapper based on titles/content for premium custom look
  const getTaskIconAndColor = (title: string, index: number) => {
    const lowercaseTitle = title.toLowerCase();
    
    // Beautiful gradients that are extremely vibrant
    const gradients = [
      "from-purple-500 to-indigo-600 shadow-[0_0_20px_rgba(139,92,246,0.55)]", // purple
      "from-cyan-400 to-blue-600 shadow-[0_0_20px_rgba(6,182,212,0.55)]",   // cyan
      "from-emerald-400 to-teal-600 shadow-[0_0_20px_rgba(52,211,153,0.55)]", // emerald
      "from-amber-400 to-orange-500 shadow-[0_0_20px_rgba(245,158,11,0.55)]", // amber
      "from-pink-500 to-rose-600 shadow-[0_0_20px_rgba(236,72,153,0.55)]",  // pink
    ];

    const selectedGrad = gradients[index % gradients.length];

    if (lowercaseTitle.includes("laporan") || lowercaseTitle.includes("tulis") || lowercaseTitle.includes("draft") || lowercaseTitle.includes("belajar")) {
      return { icon: <BookOpen className="h-5 w-5 text-white" />, grad: selectedGrad };
    }
    if (lowercaseTitle.includes("istirahat") || lowercaseTitle.includes("recharge") || lowercaseTitle.includes("break") || lowercaseTitle.includes("makan")) {
      return { icon: <Coffee className="h-5 w-5 text-white" />, grad: selectedGrad };
    }
    if (lowercaseTitle.includes("basis data") || lowercaseTitle.includes("database") || lowercaseTitle.includes("code") || lowercaseTitle.includes("revisi")) {
      return { icon: <Folder className="h-5 w-5 text-white" />, grad: selectedGrad };
    }
    return { icon: <Sparkles className="h-5 w-5 text-white" />, grad: selectedGrad };
  };

  // Human-friendly Indonesian step label mapper to mimic "SEKARANG", "SELANJUTNYA", etc.
  const getStepTimelineLabel = (index: number, isActive: boolean) => {
    if (isActive) return "SEKARANG";
    if (index === 0) return "PERTAMA";
    if (index === 1) return "SELANJUTNYA";
    if (index === 2) return "SETELAHNYA";
    if (index === 3) return "NANTI";
    return "AKHIR HARI";
  };

  // Pre-calculated S-curve river road path coordinates based on task counts
  // This creates a majestic glowing highway curving down through nodes
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1280); // Treat screens smaller than 'xl' as mobile/tablet for compact visual adjustments
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const roadWidth = isMobile ? 65 : 140;
  const ySegmentHeight = isMobile ? 320 : 240; 
  const coords = tasks.map((_, i) => {
    const y = i * ySegmentHeight + 80;
    // Alternate x coord in wide S-curve inside coordinate channel
    const x = isMobile ? (i % 2 === 0 ? 15 : 45) : (i % 2 === 0 ? 35 : 105);
    return { x, y };
  });

  let roadPathD = "";
  if (coords.length > 0) {
    roadPathD = `M ${coords[0].x},${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const ctrlY1 = prev.y + (isMobile ? 150 : 110);
      const ctrlY2 = curr.y - (isMobile ? 150 : 110);
      roadPathD += ` C ${prev.x},${ctrlY1} ${curr.x},${ctrlY2} ${curr.x},${curr.y}`;
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-2 py-1 text-left relative z-10">
      
      {/* Toast Notification Overlays */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm">
        {toasts.map(t => (
          <div 
            key={t.id} 
            className={`rounded-2xl p-4 shadow-[0_10px_35px_rgba(0,0,0,0.6)] border backdrop-blur-xl transform transition-all duration-300 translate-y-0 scale-100 flex items-start gap-3 border-cyan-500/35 ${
              t.type === 'success' 
                ? 'bg-slate-950 border-emerald-500/50 text-emerald-100' 
                : t.type === 'alert'
                ? 'bg-slate-950 border-rose-500/50 text-rose-100'
                : 'bg-slate-950 border-cyan-500/50 text-cyan-100'
            }`}
          >
            {t.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-cyan-400 shrink-0" />
            )}
            <div className="text-xs">
              <span className="font-extrabold block text-white mb-0.5">FlowState Co-pilot</span>
              <p className="text-slate-300 font-medium leading-normal">{t.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Title block from premium image screen */}
      <div className="mb-8 pl-1">
        <h2 className="text-[12px] font-extrabold tracking-[0.25em] text-cyan-400 uppercase mb-1">
          WORKFLOW DIGITAL MONITOR
        </h2>
        <h3 className="text-3xl md:text-4xl font-extrabold font-display text-white tracking-tight flex items-center gap-3">
          <Activity className="h-8 w-8 text-cyan-400 animate-pulse" />
          FLOW HARI INI
        </h3>
        <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
          AI menyusuaikan alur kerja berdasarkan prioritas, deadline, kondisi energi diri, dan memecah pekerjaan Anda menjadi node-node kognitif interaktif.
        </p>
      </div>

      {/* Layout Grid mirroring the uploaded premium mock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
        
        {/* ========================================================
            COLUMN 1 (LEFT SIDEBAR): Vertical Navigation & Energy Level Meter
            ======================================================== */}
        <aside className="lg:col-span-12 xl:col-span-3 flex flex-col sm:flex-row xl:flex-col gap-6 w-full">
          
          {/* Navigation vertical rail from references */}
          <div className="glass-panel p-3.5 rounded-[22px] border border-cyan-500/20 bg-slate-950/80 shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
            <span className="text-[10px] font-black tracking-widest text-slate-500 block px-3 py-2 uppercase">Menu Utama</span>
            <nav className="flex flex-col gap-1.5 mt-1">
              {[
                { id: 'flow', label: 'Flow', icon: <Activity className="h-4.5 w-4.5" /> },
                { id: 'focus', label: 'Focus Sesi', icon: <Clock className="h-4.5 w-4.5" /> },
                { id: 'tasks', label: 'Daftar Tugas', icon: <CheckCircle2 className="h-4.5 w-4.5" /> },
                { id: 'insights', label: 'Insights AI', icon: <Bot className="h-4.5 w-4.5" /> },
                { id: 'analytics', label: 'Analytics', icon: <Compass className="h-4.5 w-4.5" /> },
                { id: 'settings', label: 'Setelan', icon: <Settings className="h-4.5 w-4.5" /> },
              ].map(item => {
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as any);
                      addToast(`Navigasi ke tab '${item.label}' disimulasikan`, 'info');
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all tracking-wide text-left cursor-pointer ${
                      isSelected 
                        ? 'bg-gradient-to-r from-cyan-950/70 to-blue-950/40 border border-cyan-400/60 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.15)]' 
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className={isSelected ? 'text-cyan-400' : 'text-slate-400'}>{item.icon}</span>
                    <span>{item.label}</span>
                    {isSelected && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Energy level widget mirrored from image bottom-left */}
          <div className="glass-panel p-5 rounded-[24px] border border-cyan-500/20 bg-slate-950/90 text-left relative overflow-hidden shadow-2xl">
            <div className="flex items-center gap-2 mb-4">
              <Heart className="h-4 w-4 text-emerald-400" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Energy Level</span>
            </div>
            
            <div className="flex flex-col items-center justify-center my-2">
              <div className="relative h-28 w-28 flex items-center justify-center">
                
                {/* SVG Circular Progression Meter */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle 
                    cx="56" cy="56" r="46" 
                    stroke="rgba(15, 23, 42, 0.8)" strokeWidth="8" fill="transparent" 
                  />
                  <circle 
                    cx="56" cy="56" r="46" 
                    stroke="url(#energy-grad)" strokeWidth="8" fill="transparent"
                    strokeDasharray={2 * Math.PI * 46}
                    strokeDashoffset={2 * Math.PI * 46 * (1 - 0.72)}
                    strokeLinecap="round"
                    className="drop-shadow-[0_0_8px_rgba(52,211,153,0.4)]"
                  />
                  <defs>
                    <linearGradient id="energy-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#34d399" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>
                </svg>
                
                <div className="absolute text-center">
                  <span className="font-extrabold text-3xl text-white tracking-tighter">72%</span>
                </div>
              </div>
              
              <div className="text-center mt-3">
                <span className="px-2.5 py-0.5 bg-emerald-950 text-emerald-400 text-[10px] font-black tracking-widest rounded-full border border-emerald-500/30 uppercase">
                  Good
                </span>
                <p className="text-slate-300 font-bold text-[11px] mt-2 mb-1">Kapasitas Maksimal</p>
                <p className="text-[10px] text-slate-400 leading-snug">Optimal untuk fokus mendalam & penyelesaian draf utama.</p>
              </div>
            </div>
          </div>

          {/* Quick interactive context strategy */}
          <div className="glass-panel text-white p-5 rounded-[24px] border border-cyan-500/20 bg-slate-950/70 shadow-lg">
            <div className="flex items-center gap-2 mb-2.5">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pacing Proyek AI</span>
            </div>
            <h4 className="text-xs font-bold text-slate-200 capitalize">{breakdown.projectName}</h4>
            <p className="text-[11px] text-slate-400 line-clamp-3 mt-1.5 leading-normal font-normal">
              {breakdown.projectDescription}
            </p>
          </div>

        </aside>

        {/* ========================================================
            COLUMN 2 (MIDDLE PANEL): Connected Flow Bubble Board (Majestic Highway!)
            ======================================================== */}
        <section className="lg:col-span-8 xl:col-span-6 flex flex-col gap-6">

          {/* Majestic Interactive Curved Highway / Road Map */}
          <div className="glass-panel rounded-[32px] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.7)] relative overflow-hidden flex flex-col bg-slate-950/90 border-2 border-cyan-500/30 min-h-[600px]">
            
            <div className="flex items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-2.5">
                <Compass className="h-6 w-6 text-cyan-400 animate-spin" />
                <div>
                  <h4 className="text-sm font-black tracking-widest text-slate-400 uppercase">Interactive Road Map</h4>
                  <p className="text-[11px] text-slate-400 font-medium">Klik checkpoint pada jalur glowing atau tombol di sela tugas.</p>
                </div>
              </div>
              
              <div className="px-3.5 py-1.5 bg-cyan-950 border border-cyan-400 text-cyan-300 text-xs font-black tracking-widest rounded-full shadow-[0_0_15px_rgba(34,211,238,0.25)] flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                NEON GRID ON
              </div>
            </div>

            {/* Dynamic S-Curve Highway Container */}
            <div className="flex-1 relative flex">
              
              {/* Left Channel Gutter: holding the majestic winding SVG road */}
              <div 
                className="shrink-0 relative transition-all duration-300 pr-1 md:pr-4" 
                style={{ 
                  width: isMobile ? '55px' : '140px',
                  height: `${coords.length * (isMobile ? 320 : 240) + 120}px` 
                }}
              >
                
                {/* Winding road SVG */}
                <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-0 overflow-visible" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    {/* Linear gradient mapping color shift from start to stop like in the reference image */}
                    <linearGradient id="road-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#8b5cf6" /> {/* Deep Purple Start */}
                      <stop offset="25%" stopColor="#22d3ee" /> {/* Electric Cyan */}
                      <stop offset="50%" stopColor="#10b981" /> {/* Emerald green */}
                      <stop offset="75%" stopColor="#f59e0b" /> {/* Amber */}
                      <stop offset="100%" stopColor="#ec4899" /> {/* Pink finish */}
                    </linearGradient>
                  </defs>

                  {/* Backdrop thick highway road block */}
                  {roadPathD && (
                    <>
                      {/* Deep backdrop neon dispersion shadow */}
                      <path 
                        d={roadPathD} 
                        stroke="url(#road-grad)" 
                        strokeWidth="56" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        fill="none" 
                        opacity="0.12" 
                        filter="blur(10px)" 
                      />
                      {/* Secondary vibrant glow path */}
                      <path 
                        d={roadPathD} 
                        stroke="url(#road-grad)" 
                        strokeWidth="34" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        fill="none" 
                        opacity="0.7" 
                        className="drop-shadow-[0_0_12px_rgba(6,182,212,0.6)]"
                      />
                      {/* Core highway track */}
                      <path 
                        d={roadPathD} 
                        stroke="url(#road-grad)" 
                        strokeWidth="18" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        fill="none" 
                        opacity="0.95" 
                      />
                      {/* Running particle laser dash inside core */}
                      <path 
                        d={roadPathD} 
                        stroke="#ffffff" 
                        strokeWidth="2.5" 
                        strokeDasharray="14 10" 
                        strokeLinecap="round" 
                        fill="none" 
                        opacity="0.85" 
                        className="animate-[dash_12s_linear_infinite]"
                        style={{ strokeDashoffset: '100' }}
                      />
                    </>
                  )}
                </svg>

                {/* Road Terminal START Badge overlay */}
                {coords.length > 0 && (
                  <div 
                    className="absolute z-10 p-1 flex items-center justify-center transition-all bg-indigo-950 text-indigo-300 font-extrabold text-[10px] tracking-widest border border-indigo-400 rounded-full h-11 w-11 shrink-0 shadow-[0_0_20px_rgba(139,92,246,0.6)]"
                    style={{
                      left: isMobile ? `${coords[0].x - 17}px` : `${coords[0].x - 22}px`,
                      top: '15px'
                    }}
                  >
                    START
                  </div>
                )}

                {/* Road Nodes mapped on top of road checkpoints */}
                {coords.map((point, index) => {
                  const task = tasks[index];
                  const isActive = task.id === activeTaskId;
                  const isCompleted = task.status === 'completed';
                  const { grad } = getTaskIconAndColor(task.title, index);

                  return (
                    <button
                      key={task.id}
                      onClick={() => handleSelectActiveTask(task.id)}
                      className={`absolute z-20 h-10 w-10 rounded-full border-3 flex items-center justify-center font-bold text-xs cursor-pointer transition-all duration-300 transform -translate-x-5 -translate-y-5 ${
                        isCompleted
                          ? 'bg-emerald-500 border-white text-white shadow-[0_0_15px_rgba(16,185,129,0.7)]'
                          : isActive
                          ? 'bg-gradient-to-r from-cyan-400 to-blue-500 border-white text-white active-pulse-ring scale-110'
                          : 'bg-slate-900 border-cyan-500/40 text-slate-300 hover:scale-105 hover:border-cyan-400'
                      }`}
                      style={{
                        left: `${point.x}px`,
                        top: `${point.y}px`
                      }}
                    >
                      {isCompleted ? <Check className="h-4 w-4 stroke-[4]" /> : index + 1}
                    </button>
                  );
                })}

                {/* Road Terminal FINISH Badge overlay */}
                {coords.length > 0 && (
                  <div 
                    className="absolute z-10 p-1 flex flex-col items-center justify-center transition-all bg-pink-950 text-pink-300 font-extrabold text-[9px] tracking-widest border border-pink-400 rounded-full h-12 w-12 shrink-0 shadow-[0_0_20px_rgba(236,72,153,0.6)] animate-pulse"
                    style={{
                      left: isMobile ? `${coords[coords.length - 1].x - 19}px` : `${coords[coords.length - 1].x - 24}px`,
                      top: `${coords[coords.length - 1].y + (isMobile ? 120 : 70)}px`
                    }}
                  >
                    <span>🏁</span>
                    <span className="mt-0.5">FINISH</span>
                  </div>
                )}

              </div>

              {/* Right Channel Content: holding the parallel, overlapping Task Cards */}
              <div 
                className="flex-1 flex flex-col z-10 pl-2"
                style={{ 
                  gap: isMobile ? '110px' : '40px',
                  marginTop: isMobile ? '70px' : '56px'
                }}
              >
                
                {tasks.map((task, index) => {
                  const isActive = task.id === activeTaskId;
                  const isCompleted = task.status === 'completed';
                  const { icon, grad } = getTaskIconAndColor(task.title, index);
                  const microSteps = getMicroSteps(task);

                  // Count completed microsteps
                  const indices = [0, 1, 2];
                  const checkedCount = indices.filter(i => !!checkedSubTasks[`${task.id}-sub-${i}`]).length;
                  const checkedPerc = Math.round((checkedCount / 3) * 100);

                  const timelineLabel = getStepTimelineLabel(index, isActive);

                  return (
                    <div 
                      key={task.id}
                      onClick={() => handleSelectActiveTask(task.id)}
                      className={`relative z-10 transition-all duration-300 ${
                        isActive ? 'scale-[1.01]' : 'hover:scale-[1.005]'
                      }`}
                      style={{ minHeight: isMobile ? '210px' : '200px' }}
                    >
                      {/* Connection Beam from node on path to the card header */}
                      <div className={`absolute pointer-events-none h-0.5 border-t-2 border-dashed transition-all duration-300 ${
                        isActive 
                          ? 'border-cyan-400/40' 
                          : isCompleted
                          ? 'border-emerald-500/30'
                          : 'border-cyan-500/10'
                      }`}
                      style={{
                        left: isMobile ? '-20px' : '-65px',
                        width: isMobile ? '20px' : '65px',
                        top: '40px'
                      }}
                      />

                      {/* Timeline status label overlay */}
                      <span className={`absolute -top-3.5 left-4 z-20 px-3.5 py-1 rounded-full text-[9px] font-black tracking-widest text-white uppercase shadow-lg ${
                        isCompleted
                          ? 'bg-emerald-600 shadow-[0_4px_12px_rgba(16,185,129,0.3)]'
                          : isActive
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 shadow-[0_4px_12px_rgba(99,102,241,0.4)]'
                          : 'bg-slate-800 border border-slate-700/60'
                      }`}>
                        {timelineLabel}
                      </span>

                      {/* Dual Section Box Card: Task Info + AI Justification reason side-by-side */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden rounded-[24px] border-2 bg-slate-950/80 shadow-[0_8px_30px_rgba(0,0,0,0.5)] transition-all">
                        
                        {/* Task Main Info Segment (lg:col-span-7) */}
                        <div className={`lg:col-span-7 p-5 flex flex-col justify-between transition-all border-b lg:border-b-0 lg:border-r ${
                          isActive 
                            ? 'border-cyan-400/60 bg-gradient-to-br from-slate-900 to-indigo-950/20' 
                            : 'border-slate-800/80'
                        }`}>
                          
                          <div className="flex items-start gap-3.5">
                            {/* Deep circular iconic badge */}
                            <div className={`p-3 rounded-2xl shrink-0 bg-gradient-to-br ${grad}`}>
                              {icon}
                            </div>
                            
                            <div className="text-left w-full">
                              {/* Metadata tags */}
                              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                                <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase">
                                  {task.phaseName}
                                </span>
                                <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full ${
                                  task.urgencyLevel === 'high'
                                    ? 'bg-rose-950/60 text-rose-300 border border-rose-500/40'
                                    : task.urgencyLevel === 'medium'
                                    ? 'bg-amber-950/60 text-amber-300 border border-amber-500/40'
                                    : 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                                }`}>
                                  {task.urgencyLevel.toUpperCase()}
                                </span>
                                <span className="text-[10px] text-cyan-300 font-bold ml-auto flex items-center gap-0.5">
                                  <Clock className="h-3 w-3" /> {task.durationMinutes}m
                                </span>
                              </div>

                              {/* Title */}
                              <h4 className={`text-base font-extrabold tracking-tight ${
                                isCompleted ? 'line-through text-slate-500' : 'text-white'
                              }`}>
                                {task.title}
                              </h4>
                              {/* Description */}
                              <p className="text-[11px] text-slate-400 leading-relaxed font-normal mt-1">
                                {task.description}
                              </p>
                            </div>
                          </div>

                          {/* Pecahan sub-tugas - checklist container */}
                          <div className="mt-4 pt-4 border-t border-slate-800/40">
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase flex items-center gap-1">
                                <Bot className="h-3 w-3 text-cyan-400" /> PECALAH SUB-BAGIAN:
                              </span>
                              <span className="text-[10px] text-cyan-400 font-mono font-bold">
                                {checkedCount}/3 Selesa
                              </span>
                            </div>

                            {/* Sub-tugas checkbox options */}
                            <div className="space-y-1.5">
                              {microSteps.map((stepText, stepIdx) => {
                                const isStepChecked = !!checkedSubTasks[`${task.id}-sub-${stepIdx}`];
                                return (
                                  <button
                                    type="button"
                                    key={stepIdx}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleSubTask(task.id, stepIdx, stepText);
                                    }}
                                    className={`w-full flex items-start gap-2.5 p-2 rounded-xl text-[11px] font-semibold text-left transition-all border cursor-pointer ${
                                      isStepChecked
                                        ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                                        : 'bg-slate-900/40 border-slate-800/60 text-slate-300 hover:border-cyan-500/20'
                                    }`}
                                  >
                                    <div className={`mt-0.5 h-3.5 w-3.5 shrink-0 rounded border flex items-center justify-center transition-all ${
                                      isStepChecked
                                        ? 'bg-emerald-400 border-emerald-400 text-slate-950'
                                        : 'border-slate-700 text-transparent hover:border-cyan-400'
                                    }`}>
                                      <Check className="h-2.5 w-2.5 stroke-[4.5]" />
                                    </div>
                                    <span className={isStepChecked ? 'line-through text-slate-500 text-[10.5px]' : 'text-slate-300 text-[10.5px]'}>
                                      {stepText}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Quick Interactive Tool Buttons */}
                          <div className="mt-4 pt-3.5 border-t border-slate-800/40 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleComplete(task.id);
                              }}
                              className={`px-3 py-1.5 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all cursor-pointer flex items-center gap-1 border ${
                                isCompleted
                                  ? 'bg-emerald-500 text-slate-950 border-emerald-300 hover:bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                                  : 'bg-cyan-950/60 text-cyan-300 border-cyan-500/30 hover:bg-cyan-900/60'
                              }`}
                            >
                              <Check className="h-3 w-3 stroke-[3]" />
                              {isCompleted ? 'SELESAI' : 'Tandai Selesai'}
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleReminder(task.id);
                              }}
                              className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                                task.isReminderSet
                                  ? 'bg-cyan-900/40 border-cyan-400/40 text-cyan-300 hover:bg-cyan-900'
                                  : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                              }`}
                              title={task.isReminderSet ? "Hentikan pengingat desktop" : "Aktifkan pengingat desktop"}
                            >
                              {task.isReminderSet ? <BellRing className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
                            </button>

                            {isActive && (
                              <span className="text-[10px] text-cyan-300 font-extrabold ml-auto flex items-center gap-1.5 tracking-wider uppercase">
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
                                </span>
                                FOKUS AKTIF
                              </span>
                            )}
                          </div>

                        </div>

                        {/* AI Justification reason right side box ("Alasan AI") */}
                        <div className={`lg:col-span-5 p-5 flex flex-col justify-between bg-slate-950/95 transition-all text-xs font-normal ${
                          isActive 
                            ? 'border-t lg:border-t-0 lg:border-l border-cyan-400/60 bg-gradient-to-br from-indigo-950/20 to-slate-900' 
                            : 'border-t lg:border-t-0 lg:border-l border-slate-800/80 bg-slate-950/40'
                        }`}>
                          <div>
                            <div className="flex items-center gap-1.5 text-cyan-400 mb-2">
                              <Bot className="h-4 w-4 shrink-0" />
                              <span className="text-[9px] font-black tracking-widest uppercase">Alasan AI & Energi</span>
                            </div>
                            <p className="text-slate-300 font-medium leading-relaxed leading-normal">
                              Tugas ini diposisikan strategis karena kapasitas kognitif optimal Anda sejalan dengan urgensi "{task.urgencyLevel.toUpperCase()}" proyek Anda.
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-800/40 bg-slate-900/40 p-2.5 rounded-xl border border-slate-800">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                              Saran Istirahat Anti Burnout:
                            </span>
                            <p className="text-[10.5px] text-slate-300 italic leading-relaxed">
                              "{task.burnoutPreventionAdvice}"
                            </p>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}

              </div>
            </div>

            {/* Quick interactive Task Insertion Form with updated naming/colors */}
            <div className="mt-12 p-5 bg-slate-900/60 border border-cyan-500/15 rounded-[24px]">
              <h5 className="text-xs font-extrabold text-white mb-2 ml-1 flex items-center gap-2 tracking-wide">
                <Plus className="h-4 w-4 text-cyan-400" />
                Tambah Rantai Alur Kerja Manual
              </h5>
              <form onSubmit={handleAddTaskManual} className="flex gap-2">
                <input
                  type="text"
                  value={additionText}
                  onChange={(e) => setAdditionText(e.target.value)}
                  placeholder="Isi tugas khusus... Misal: Konsultasi klien / finalisasi draf..."
                  className="flex-1 bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400 transition-all"
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-black text-xs px-5 rounded-xl shadow-lg cursor-pointer transition-all hover:brightness-110 shrink-0"
                >
                  Sisipkan Rantai
                </button>
              </form>
            </div>

          </div>

          {/* POTENSI RISIKO & AUTOMATION PANEL (Mirrored from bottoms of raw mock) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="glass-panel p-4.5 rounded-[22px] border border-cyan-500/20 bg-slate-950/80 text-left flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-rose-400 mb-2">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-[10px] font-black tracking-widest uppercase">Komputasi Potensi Risiko</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-normal font-medium">
                  Jika tugas urutan pertama Anda ditunda selama 1 jam, probabilitas kelelahan mental melonjak 35% di akhir hari akibat penat kognitif.
                </p>
              </div>
              <button 
                onClick={() => addToast(`Simulasi stres kognitif diaktifkan! Mengacak estimasi risiko...`, 'alert')}
                className="self-start mt-3 px-3.5 py-1.5 bg-rose-950 text-rose-300 border border-rose-500/40 text-[10px] font-black tracking-widest rounded-lg transition-all hover:bg-rose-900 cursor-pointer"
              >
                Lihat Simulasi
              </button>
            </div>

            <div className="glass-panel p-4.5 rounded-[22px] border border-cyan-500/20 bg-slate-950/80 text-left">
              <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase block mb-2.5">
                AI Actions Otomatis
              </span>
              <div className="space-y-1.5 text-[10.5px]">
                <div className="flex items-center gap-2 text-slate-300 bg-slate-900/60 p-1.5 rounded-lg border border-slate-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                  <span>Memecah tugas besar menjadi 3 bagian</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300 bg-slate-900/60 p-1.5 rounded-lg border border-slate-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                  <span>Jeda istirahat otomatis setiap 25 menit</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200 bg-slate-900/60 p-1.5 rounded-lg border border-cyan-900/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span>Menyeimbangkan kapasitas energi harian</span>
                </div>
              </div>
            </div>

          </div>

        </section>

        {/* ========================================================
            COLUMN 3 (RIGHT SIDEBAR): Sesi Timer & Box Breathing & AI Insights
            ======================================================== */}
        <aside className="lg:col-span-4 xl:col-span-3 flex flex-col gap-6 w-full">

          {/* AI INSIGHTS CARD: Deadline / Burnout Risk gauge */}
          <div className="glass-panel text-white p-5 rounded-[28px] shadow-2xl border-t-4 border-t-cyan-400 bg-slate-950/90 border-cyan-500/20">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">AI Insights Panel</h3>
            
            {/* Dynamic semi-donut Gauge */}
            <div className="flex flex-col items-center justify-center py-2.5">
              <div className="w-full max-w-[180px] h-24 relative flex flex-col items-center">
                <svg viewBox="0 0 100 50" className="w-full h-full">
                  {/* Track arc */}
                  <path 
                    d="M 10,48 A 38,38 0 0,1 90,48" 
                    fill="none" 
                    stroke="rgba(15, 23, 42, 0.9)" 
                    strokeWidth="10" 
                    strokeLinecap="round" 
                  />
                  {/* Progress arc representing 72% */}
                  <path 
                    d="M 10,48 A 38,38 0 0,1 90,48" 
                    fill="none" 
                    stroke="url(#arc-grad)" 
                    strokeWidth="10" 
                    strokeDasharray="125 125"
                    strokeDashoffset={125 * (1 - 0.72)} // 72% filled
                    strokeLinecap="round" 
                    className="drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                  />
                  <defs>
                    <linearGradient id="arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ef4444" /> {/* red */}
                      <stop offset="60%" stopColor="#f59e0b" /> {/* orange */}
                      <stop offset="100%" stopColor="#10b981" /> {/* green */}
                    </linearGradient>
                  </defs>
                </svg>

                <div className="absolute bottom-1 text-center">
                  <span className="font-extrabold text-3xl text-white block tracking-tighter">72%</span>
                  <span className="text-[9px] font-black tracking-widest text-[#ef4444] uppercase">Risiko Tinggi</span>
                </div>
              </div>
              
              <p className="text-[11px] text-slate-400 text-center leading-normal font-sans px-2 mt-2">
                <strong>Ancaman Burnout Tingkat Tinggi</strong> terdeteksi jika alur kerja ditunda atau terputus-putus. Gunakan istirahat Pomodoro.
              </p>
            </div>

            <button 
              onClick={() => addToast(`Tinjauan audit analitik diluncurkan di latar belakang...`, 'info')}
              className="w-full mt-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-black tracking-widest text-slate-300 rounded-xl transition-all cursor-pointer"
            >
              LIHAT DETAIL INSIGHTS
            </button>
          </div>

          {/* TODAY'S PLAN SUMMARY WIDGET */}
          <div className="glass-panel text-white p-5 rounded-[28px] shadow-2xl bg-slate-950/80 border border-cyan-500/20">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Today's Plan Summary</h3>
            
            <div className="space-y-3 font-semibold text-xs text-slate-200">
              
              <div className="flex items-center justify-between p-2.5 bg-slate-900/60 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <Clock className="h-4.5 w-4.5 text-cyan-400" />
                  <span>Total Rencana Fokus</span>
                </div>
                <span className="font-mono text-cyan-200 font-bold">{Math.ceil(totalFocusMinutes / 60)}j {totalFocusMinutes % 60}m</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-900/60 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
                  <span>Tugas Fokus Utama</span>
                </div>
                <span className="font-mono font-bold text-white">{tasks.length} Langkah</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-900/60 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <Coffee className="h-4.5 w-4.5 text-amber-400" />
                  <span>Sesi Istirahat Pomodoro</span>
                </div>
                <span className="font-mono font-bold text-amber-300">15m Rencana</span>
              </div>

            </div>
          </div>

          {/* DYNAMIC FOCUS TIMER SECTION */}
          <div className="glass-panel text-white p-5 rounded-[28px] shadow-2xl border-t-4 border-t-cyan-400 bg-slate-950/90 border-cyan-500/20">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Timer Fokus Sesi</h3>
              <Zap className="h-4.5 w-4.5 text-cyan-400" />
            </div>
            
            <div className="text-center py-4 bg-slate-900/60 rounded-2xl mb-4 border border-cyan-500/10">
              <span className="font-mono text-3.5xl font-black tracking-tight text-white block">
                {formatTime(secondsRemaining)}
              </span>
              <span className="text-[9px] font-black tracking-widest text-cyan-400 uppercase block mt-1">
                {activeTaskObj ? activeTaskObj.phaseName : "Pilih Tugas"}
              </span>
            </div>

            <div className="text-left mb-4 px-1">
              <p className="text-xs font-bold text-white line-clamp-1">
                {activeTaskObj ? activeTaskObj.title : "Tidak ada fokus aktif"}
              </p>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                Kunci pandangan mata & pusatkan seluruh daya cipta tanpa gawai atau gangguan sosial media.
              </p>
            </div>

            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className={`w-full py-2.5 rounded-xl text-xs font-black tracking-widest transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 uppercase ${
                isTimerRunning 
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-[0_5px_15px_rgba(220,38,38,0.25)]' 
                  : 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:brightness-110 text-slate-950 font-black shadow-[0_5px_15px_rgba(34,211,238,0.3)]'
              }`}
            >
              {isTimerRunning ? (
                <>
                  <Pause className="h-4 w-4" /> Jeda Timer Fokus
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" /> Mulai Fokus Sekarang
                </>
              )}
            </button>
          </div>

          {/* BOX BREATHING / BREAK ZONE */}
          <div className="glass-panel text-white p-5 rounded-[28px] shadow-2xl border border-emerald-500/25 bg-slate-950/80 relative overflow-hidden">
            <div className="absolute top-2.5 right-2.5">
              <Wind className="h-4.5 w-4.5 text-emerald-400" />
            </div>
            
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
              Zen Breathe: Break Zone
            </h3>
            <p className="text-[10px] text-slate-400 mb-4 leading-normal">
              Redakan kelelahan mental instan Anda lewat latihan pernapasan kotak 4-4-4-4 detik.
            </p>

            {/* Breathing Animated Ball */}
            <div className="my-5 flex flex-col items-center justify-center h-36 relative">
              <div 
                className={`absolute rounded-full bg-emerald-400/10 border border-emerald-450/30 flex flex-col items-center justify-center transition-all ${
                  isBreathing 
                    ? 'h-28 w-28 duration-[4000ms] ease-in-out' 
                    : 'h-20 w-20'
                }`}
                style={{
                  transform: isBreathing && (breathPhase === 'inhale' || breathPhase === 'holdIn') ? 'scale(1.3)' : 'scale(1)'
                }}
              >
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 opacity-90 flex items-center justify-center text-slate-950">
                  <Wind className="h-5.5 w-5.5 animate-pulse" />
                </div>
              </div>

              {/* Status Overlay */}
              <div className="absolute inset-x-0 bottom-0 text-center z-10 bg-slate-950/95 border border-slate-800 mx-auto max-w-[130px] py-1 px-2.5 rounded-full shadow-lg">
                <span className="text-[10px] font-black text-emerald-300 block capitalize">
                  {isBreathing ? (
                    breathPhase === 'inhale' ? 'Tarik Napas...' :
                    breathPhase === 'holdIn' ? 'Tahan Napas...' :
                    breathPhase === 'exhale' ? 'Hembuskan...' : 'Tahan Kosong...'
                  ) : 'Berhenti'}
                </span>
                <span className="text-[11px] font-extrabold text-emerald-400 font-mono">
                  {isBreathing ? `${breathCountdown} d` : '4-4-4-4 Sesi'}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setIsBreathing(!isBreathing);
                if(!isBreathing) {
                  addToast(`Mulai latihan pernapasan kotak. Ikuti bola pemandu!`, 'success');
                } else {
                  addToast(`Latihan pernapasan dihentikan.`, 'info');
                }
              }}
              className={`w-full py-2.5 rounded-xl text-xs font-black tracking-widest uppercase transition-all cursor-pointer ${
                isBreathing
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-950'
                  : 'bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-slate-950'
              }`}
            >
              {isBreathing ? 'Hentikan Zen Breathe' : 'MULAI ZEN BREATHE'}
            </button>
          </div>

          {/* Quick interactive retry reset button */}
          <button 
            onClick={onRestart}
            className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[10px] font-black text-slate-400 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer uppercase hover:text-white"
          >
            <Undo2 className="h-3.5 w-3.5" /> Ganti Workspace Baru
          </button>

        </aside>

      </div>
    </div>
  );
}
