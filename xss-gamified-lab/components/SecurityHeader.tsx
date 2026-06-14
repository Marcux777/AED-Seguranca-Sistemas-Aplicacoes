"use client";

import { ShieldAlert, Terminal } from "lucide-react";

export default function SecurityHeader() {
  return (
    <header className="relative z-50 border-b border-yellow-500/30 bg-yellow-500/5 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-2">
        <div className="flex items-center justify-center gap-3">
          <ShieldAlert className="h-4 w-4 text-yellow-400 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-widest text-yellow-400">
            ⚠ Ambiente Controlado — Educação AppSec ⚠
          </span>
          <Terminal className="h-4 w-4 text-yellow-400 animate-pulse" />
        </div>
        <p className="text-center text-[10px] text-yellow-300/60 mt-0.5">
          Este laboratório contém vulnerabilidades <strong>intencionais</strong> para fins didáticos. Nunca replique essas práticas em produção.
        </p>
      </div>
    </header>
  );
}
