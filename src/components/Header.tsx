import React from "react";
import { UserProfile, FlowTask } from "../types";
import { CloudRain, CheckCircle2, Flame, LogOut, Clock, Target, Calendar } from "lucide-react";

interface HeaderProps {
  user: UserProfile | null;
  tasks: FlowTask[];
  onLogout: () => void;
  projectName?: string;
  onResetProject?: () => void;
}

export default function Header({ user, tasks, onLogout, projectName, onResetProject }: HeaderProps) {
  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const totalMinutes = tasks.reduce((sum, t) => sum + (t.status === 'completed' ? t.durationMinutes : 0), 0);
  const totalTasks = tasks.length;

  return (
    <header className="glass-panel sticky top-4 z-50 mx-auto mb-6 flex w-full max-w-6xl items-center justify-between rounded-2xl px-6 py-4 shadow-xl">
      {/* Brand & Active Project */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-md shadow-blue-500/20">
          <CloudRain className="h-5 w-5 text-white animate-pulse" />
        </div>
        <div>
          <h1 className="font-display text-lg font-bold tracking-tight text-white flex items-center gap-2">
            FlowState <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-xs font-semibold text-cyan-300">AI Co-pilot</span>
          </h1>
          {projectName ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-300 font-medium max-w-[200px] sm:max-w-[320px] truncate">
                Proyek: <strong className="text-cyan-200">{projectName}</strong>
              </span>
              <button 
                onClick={onResetProject}
                className="text-[10px] text-cyan-400/90 underline hover:text-cyan-300 transition-colors cursor-pointer"
              >
                Ganti Proyek
              </button>
            </div>
          ) : (
            <p className="text-[11px] text-slate-400">Pecah beban tugas, hindari burnout</p>
          )}
        </div>
      </div>

      {/* Metrics Workspace if active */}
      {totalTasks > 0 && (
        <div className="hidden md:flex items-center gap-6 text-slate-300">
          <div className="flex items-center gap-2 rounded-lg bg-white/5 py-1 px-3 border border-white/5">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <div className="text-left">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 leading-none">Progres</div>
              <div className="text-xs font-semibold text-white">{completedCount} / {totalTasks} Selesai</div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-white/5 py-1 px-3 border border-white/5">
            <Clock className="h-4 w-4 text-cyan-400" />
            <div className="text-left">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 leading-none">Waktu Fokus</div>
              <div className="text-xs font-semibold text-white">{totalMinutes} Menit</div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-white/5 py-1 px-3 border border-white/5">
            <Flame className="h-4 w-4 text-amber-400" />
            <div className="text-left">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 leading-none">Status Energi</div>
              <div className="text-xs font-semibold text-white">
                {completedCount === totalTasks ? "100% Segar" : `${Math.max(100 - (completedCount * 10), 50)}% Optimal`}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profile & Logout */}
      {user && (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/5 p-1 px-3 border border-white/5">
            <img 
              src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.email}`} 
              alt={user.name} 
              className="h-8 w-8 rounded-lg bg-teal-500/20 object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-white leading-tight">{user.name}</div>
              <div className="text-[9px] text-slate-400 leading-none">{user.role || "Productive User"}</div>
            </div>
          </div>

          <button
            onClick={onLogout}
            title="Keluar"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      )}
    </header>
  );
}
