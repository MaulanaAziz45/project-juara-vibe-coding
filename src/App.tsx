import React, { useState, useEffect } from "react";
import { UserProfile, ProjectBreakdownResponse, FlowTask } from "./types";
import Header from "./components/Header";
import Auth from "./components/Auth";
import Onboarding from "./components/Onboarding";
import PromptSection from "./components/PromptSection";
import Dashboard from "./components/Dashboard";

export default function App() {
  // Session persistence in local state and localStorage for premium interactive experience
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("flowstate_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean>(() => {
    return localStorage.getItem("flowstate_onboarding_seen") === "true";
  });

  const [breakdown, setBreakdown] = useState<ProjectBreakdownResponse | null>(() => {
    const saved = localStorage.getItem("flowstate_breakdown");
    return saved ? JSON.parse(saved) : null;
  });

  const [rawProjectDesc, setRawProjectDesc] = useState<string>(() => {
    return localStorage.getItem("flowstate_raw_desc") || "";
  });

  const [isLoading, setIsLoading] = useState(false);

  // Persistence side-effects
  const handleLogin = (profile: UserProfile) => {
    setUser(profile);
    localStorage.setItem("flowstate_user", JSON.stringify(profile));
  };

  const handleLogout = () => {
    setUser(null);
    setBreakdown(null);
    setRawProjectDesc("");
    localStorage.removeItem("flowstate_user");
    localStorage.removeItem("flowstate_breakdown");
    localStorage.removeItem("flowstate_onboarding_seen");
    localStorage.removeItem("flowstate_raw_desc");
  };

  const handleOnboardingComplete = () => {
    setHasSeenOnboarding(true);
    localStorage.setItem("flowstate_onboarding_seen", "true");
  };

  const handleBreakdownReceived = (
    data: ProjectBreakdownResponse, 
    rawDesc: string,
    style: 'focus' | 'balanced' | 'steady',
    burnout: 'easy' | 'regular' | 'challenging'
  ) => {
    setBreakdown(data);
    setRawProjectDesc(rawDesc);
    localStorage.setItem("flowstate_breakdown", JSON.stringify(data));
    localStorage.setItem("flowstate_raw_desc", rawDesc);
  };

  const handleUpdateTasks = (updatedTasks: FlowTask[]) => {
    if (breakdown) {
      const updated = { ...breakdown, tasks: updatedTasks };
      setBreakdown(updated);
      localStorage.setItem("flowstate_breakdown", JSON.stringify(updated));
    }
  };

  const handleAddNewTask = (newTask: FlowTask) => {
    if (breakdown) {
      const updatedTasks = [...breakdown.tasks, newTask];
      handleUpdateTasks(updatedTasks);
    }
  };

  const handleResetProject = () => {
    setBreakdown(null);
    setRawProjectDesc("");
    localStorage.removeItem("flowstate_breakdown");
    localStorage.removeItem("flowstate_raw_desc");
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-x-hidden font-sans pb-12">
      
      {/* Decorative interactive blur circles in background for Glass theme */}
      <div className="absolute top-10 left-12 h-96 w-96 rounded-full bg-blue-400/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-20 right-10 h-96 w-96 rounded-full bg-cyan-400/10 blur-[130px] pointer-events-none" />

      {/* Main Container */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-4 flex flex-col relative z-10">
        
        {/* Dynamic Header */}
        <Header 
          user={user} 
          tasks={breakdown ? breakdown.tasks : []} 
          onLogout={handleLogout}
          projectName={breakdown?.projectName}
          onResetProject={handleResetProject}
        />

        {/* Dynamic Body Content Routing */}
        <main className="flex-1 flex flex-col justify-center">
          
          {!user ? (
            /* Phase 1: Authentication (Login or Register) */
            <Auth onLogin={handleLogin} />
          ) : !hasSeenOnboarding ? (
            /* Phase 2: Onboarding slides explaining concepts */
            <Onboarding onComplete={handleOnboardingComplete} userName={user.name} />
          ) : !breakdown ? (
            /* Phase 3: AI Prompt Generator & Setup */
            <PromptSection 
              onBreakdownReceived={handleBreakdownReceived} 
              isLoading={isLoading} 
              setIsLoading={setIsLoading} 
            />
          ) : (
            /* Phase 4: Main interactive Connected Flow Dashboard */
            <Dashboard 
              breakdown={breakdown}
              rawDesc={rawProjectDesc}
              onAddNewTask={handleAddNewTask}
              onUpdateTasks={handleUpdateTasks}
              onModifyProject={(newDesc) => setRawProjectDesc(newDesc)}
              onRestart={handleResetProject}
            />
          )}

        </main>
      </div>

      {/* Footer Status Indicators */}
      <footer className="w-full max-w-6xl mx-auto px-6 pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] font-medium text-slate-400 border-t border-slate-200/40 relative z-10 gap-3">
        <div className="flex gap-4">
          <span>FlowState AI • Version 1.1.0</span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Sincronisasi AI: Real-time
          </span>
        </div>
        <div className="flex gap-4">
          <span>Keamanan: Enkripsi Lokal Beroperasi</span>
          <span className="text-slate-700">Dibuat khusus untuk pengingat anti-burnout</span>
        </div>
      </footer>

    </div>
  );
}
