"use client";

import { Cookie, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface CookieHeaderProps {
  sessionCookie: string;
  isStolen: boolean;
}

export default function CookieHeader({ sessionCookie, isStolen }: CookieHeaderProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div
      className={`rounded-xl border px-4 py-3 transition-all duration-500 ${
        isStolen
          ? "border-red-500/60 bg-red-950/20 animate-red-flash"
          : "border-purple-500/20 bg-purple-950/10"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Cookie
            className={`h-4 w-4 flex-shrink-0 transition-colors ${
              isStolen ? "text-red-400" : "text-purple-400"
            }`}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                session_id
              </span>
              {isStolen && (
                <span className="text-[10px] font-bold text-red-400 bg-red-950/50 border border-red-500/30 px-1.5 py-0.5 rounded animate-pulse">
                  ⚠ ROUBADO PELO XSS!
                </span>
              )}
            </div>
            <p className="font-mono text-xs mt-0.5 truncate">
              {revealed ? (
                <span className={isStolen ? "text-red-300" : "text-green-300"}>
                  {sessionCookie}
                </span>
              ) : (
                <span className="text-gray-600">{"•".repeat(Math.min(sessionCookie.length, 40))}</span>
              )}
            </p>
          </div>
        </div>
        <button
          onClick={() => setRevealed(!revealed)}
          className="flex-shrink-0 rounded-lg p-1.5 text-gray-500 hover:text-white hover:bg-white/10 transition-colors"
          title={revealed ? "Ocultar cookie" : "Revelar cookie"}
        >
          {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      <div className="mt-1.5 flex items-center gap-4">
        <span className="text-[10px] text-gray-600 font-mono">
          HttpOnly: <span className="text-red-400">false</span>
        </span>
        <span className="text-[10px] text-gray-600 font-mono">
          Secure: <span className="text-red-400">false</span>
        </span>
        <span className="text-[10px] text-gray-600 font-mono">
          SameSite: <span className="text-red-400">None</span>
        </span>
      </div>
      <p className="text-[10px] text-gray-600 mt-1">
        {isStolen
          ? "⚠ Um script malicioso acessou document.cookie via XSS!"
          : "🎯 Objetivo: Injetar um script que acesse este cookie"}
      </p>
    </div>
  );
}
