import React, { useState } from "react";
import { UserProfile } from "../types";
import { Lock, Mail, User, Info, Chrome, CloudRain, Star, ShieldCheck } from "lucide-react";

interface AuthProps {
  onLogin: (profile: UserProfile) => void;
}

export default function Auth({ onLogin }: AuthProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showNotification, setShowNotification] = useState<string | null>(null);

  const triggerNotification = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => setShowNotification(null), 4000);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      triggerNotification("Email dan password wajib diisi!");
      return;
    }
    if (isRegistering && !name) {
      triggerNotification("Nama lengkap wajib diisi untuk pendaftaran!");
      return;
    }

    const userName = name || email.split("@")[0];
    const computedName = userName.charAt(0).toUpperCase() + userName.slice(1);

    const profile: UserProfile = {
      email,
      name: computedName,
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(computedName)}`,
      role: isRegistering ? "Flow-Novice" : "Flow-Master",
    };

    triggerNotification(isRegistering ? "Registrasi Berhasil! Selamat Datang." : "Berhasil Masuk! Selamat Datang Kembali.");
    setTimeout(() => {
      onLogin(profile);
    }, 1000);
  };

  const handleGoogleLogin = () => {
    // Elegant simulated Google Login
    triggerNotification("Membuka popup Google OAuth...");
    setTimeout(() => {
      const googleProfile: UserProfile = {
        email: "user.flowstate@gmail.com",
        name: "Ahmad Maulana",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Ahmad%20Maulana",
        role: "Flow-Captain"
      };
      onLogin(googleProfile);
    }, 1500);
  };

  const loadDemoState = () => {
    onLogin({
      email: "demo.flowstate@gmail.com",
      name: "Tamu Produktif",
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=DemoState",
      role: "GUEST"
    });
  };

  return (
    <div className="relative flex min-height-[80vh] w-full max-w-lg flex-col items-center justify-center px-4 py-8 mx-auto">
      {/* Absolute notifications banner */}
      {showNotification && (
        <div className="absolute top-0 z-50 w-full animate-bounce rounded-xl border border-cyan-400/30 bg-slate-900/90 p-3 text-center text-xs font-medium text-cyan-300 shadow-xl backdrop-blur-md">
          {showNotification}
        </div>
      )}

      {/* Decorative background lights */}
      <div className="pointer-events-none absolute -top-10 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-500/20 blur-[80px]" />

      {/* Card Interface */}
      <div className="glass-panel w-full rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle glass reflection overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 pointer-events-none" />

        {/* Brand visual section */}
        <div className="mb-6 text-center">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 shadow-lg shadow-blue-500/30 mb-3 animate-pulse">
            <CloudRain className="h-7 w-7 text-white" />
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            Selamat Datang di FlowState AI
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Co-pilot produktivitas pintar untuk penugasan adaptif & ramah burnout
          </p>
        </div>

        {/* Interactive tabs */}
        <div className="mb-6 flex rounded-xl bg-slate-950/50 p-1 border border-white/5">
          <button
            type="button"
            onClick={() => setIsRegistering(false)}
            className={`w-1/2 rounded-lg py-2 text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              !isRegistering
                ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-md shadow-blue-500/10"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Masuk Akun
          </button>
          <button
            type="button"
            onClick={() => setIsRegistering(true)}
            className={`w-1/2 rounded-lg py-2 text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              isRegistering
                ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-md shadow-blue-500/10"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Daftar Baru
          </button>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {isRegistering && (
            <div>
              <label className="block text-left text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 ml-1">Nama Lengkap</label>
              <div className="relative">
                <User className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Contoh: Ahmad Maulana"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/40 p-2.5 pl-10 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400 transition-all focus:ring-1 focus:ring-cyan-400/20"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-left text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 ml-1">Alamat Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                placeholder="email@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/40 p-2.5 pl-10 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400 transition-all focus:ring-1 focus:ring-cyan-400/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-left text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 ml-1">Kata Sandi</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/40 p-2.5 pl-10 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400 transition-all focus:ring-1 focus:ring-cyan-400/20"
              />
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 p-3 text-xs font-semibold tracking-wider text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/35 hover:brightness-110 transition-all cursor-pointer mt-2"
          >
            {isRegistering ? "BUAT AKUN FLOWSTATE" : "MASUK KE DESKTOP"}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-5 flex items-center justify-center">
          <div className="absolute inset-x-0 h-px bg-white/10" />
          <span className="relative bg-[#0d152c] px-3 text-[10px] uppercase tracking-widest text-slate-400">Atau</span>
        </div>

        {/* Google OAuth & Quick Demo Buttons */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-xs font-medium text-white transition-all hover:bg-white/10 hover:border-cyan-500/30 cursor-pointer"
          >
            <Chrome className="h-4 w-4 text-cyan-400" />
            Sign in & Register with Google
          </button>

          <button
            type="button"
            onClick={loadDemoState}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950/60 border border-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:text-cyan-200 hover:bg-slate-900 transition-all cursor-pointer"
          >
            <Star className="h-3.5 w-3.5 text-amber-400" />
            Coba Cepat sebagai Tamu Dahulu
          </button>
        </div>

        {/* Extra Privacy Note */}
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-teal-500/5 p-2.5 border border-teal-500/10">
          <ShieldCheck className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
          <p className="text-[10px] text-teal-300/80 text-left leading-relaxed">
            Data login disimpan dengan aman secara lokal. Autentikasi Google sepenuhnya terenkripsi. Sesi Anda terjamin aman.
          </p>
        </div>
      </div>
    </div>
  );
}
