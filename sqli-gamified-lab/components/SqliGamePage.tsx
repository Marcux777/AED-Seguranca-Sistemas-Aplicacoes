"use client";

import { useState, useCallback } from "react";
import { Lock, User, Eye, EyeOff, Database, Shield, AlertTriangle } from "lucide-react";
import SqlTerminal from "./SqlTerminal";
import AchievementModal from "./AchievementModal";

const MOCK_USERS = [
  { username: "admin", password: "s3cur3P@ssw0rd!" },
  { username: "joao.silva", password: "bancoseguro2024" },
  { username: "maria.costa", password: "minhasenha123" },
];

const SQL_INJECTION_PATTERNS = [
  "' OR '1'='1",
  "' OR '1'='1'--",
  "' OR 1=1--",
  "' OR 1=1#",
  "admin'--",
  "' OR ''='",
  "' OR 'x'='x",
  "1' OR '1'='1",
];

function checkSqlInjection(username: string): boolean {
  return SQL_INJECTION_PATTERNS.some(
    (pattern) =>
      username.toLowerCase().includes(pattern.toLowerCase()) ||
      username.includes("' OR") ||
      username.includes("'='") ||
      (username.includes("'") && username.toLowerCase().includes(" or "))
  );
}

// [VULNERABILIDADE INTENCIONAL]: Esta função simula autenticação sem parametrização,
// concatenando diretamente o input do usuário na query SQL — nunca faça isso em produção.
function authenticateUser(username: string, password: string): { success: boolean; byInjection: boolean } {
  const isInjectionAttempt = checkSqlInjection(username);

  if (isInjectionAttempt) {
    return { success: true, byInjection: true };
  }

  const user = MOCK_USERS.find(
    (u) => u.username === username && u.password === password
  );

  return { success: !!user, byInjection: false };
}

export default function SqliGamePage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginState, setLoginState] = useState<"idle" | "error" | "success">("idle");
  const [showModal, setShowModal] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const isInjected = checkSqlInjection(username);

  const handleLogin = useCallback(async () => {
    setIsLoading(true);
    setAttempts((p) => p + 1);

    await new Promise((r) => setTimeout(r, 800));

    const result = authenticateUser(username, password);
    setIsLoading(false);

    if (result.success) {
      setLoginState("success");
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 800);
      setTimeout(() => setShowModal(true), 400);
    } else {
      setLoginState("error");
      setTimeout(() => setLoginState("idle"), 2000);
    }
  }, [username, password]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleLogin();
  };

  const handleReset = () => {
    setUsername("");
    setPassword("");
    setLoginState("idle");
    setShowModal(false);
    setAttempts(0);
  };

  return (
    <div
      className={`min-h-screen transition-all duration-300 ${isFlashing ? "animate-flash-green" : ""
        }`}
    >
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 mb-4">
            <Database className="h-3.5 w-3.5 text-purple-400" />
            <span className="text-xs font-mono font-semibold text-purple-400 uppercase tracking-widest">
              OWASP A03 — SQL Injection
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">
            <span className="neon-text-purple">Banco</span>
            <span className="text-white">Seguro</span>
            <span className="neon-text-green"> Labs</span>
          </h1>
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            Você tem acesso ao painel de login bancário. Seu objetivo: entrar como{" "}
            <code className="text-yellow-400 bg-black/40 px-1.5 py-0.5 rounded text-xs">admin</code>{" "}
            sem conhecer a senha.
          </p>
          <div className="mt-3 flex items-center justify-center gap-4 text-xs text-gray-600">
            <span className="flex items-center gap-1">
              <AlertTriangle className="h-3 w-3 text-yellow-500" />
              Tentativas: <span className="text-yellow-400 font-bold">{attempts}</span>
            </span>
            <span className="flex items-center gap-1">
              <Shield className="h-3 w-3 text-red-500" />
              Status: <span className={`font-bold ${isInjected ? "text-red-400" : "text-green-400"}`}>
                {isInjected ? "PAYLOAD DETECTADO" : "Monitorando..."}
              </span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/30 px-6 py-4 border-b border-purple-500/20">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20 border border-purple-500/30">
                  <Lock className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <h2 className="font-bold text-white text-sm">BancoSeguro Online</h2>
                  <p className="text-xs text-gray-400">Área Restrita — Administradores</p>
                </div>
                <div className="ml-auto">
                  <div className="flex items-center gap-1.5 rounded-full bg-green-500/10 border border-green-500/20 px-2.5 py-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs text-green-400 font-mono">SSL</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Usuário
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Digite o usuário..."
                    className={`input-field w-full rounded-lg py-3 pl-10 pr-4 text-sm ${isInjected ? "success" : ""
                      }`}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  {isInjected && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <span className="text-[10px] font-bold text-red-400 bg-red-950/50 border border-red-500/30 px-1.5 py-0.5 rounded">
                        PAYLOAD
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Digite a senha..."
                    className="input-field w-full rounded-lg py-3 pl-10 pr-10 text-sm"
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {loginState === "error" && (
                <div className="animate-slide-up rounded-lg border border-red-500/30 bg-red-950/20 px-4 py-3">
                  <p className="text-xs text-red-400 font-mono">
                    Credenciais inválidas. Tente um payload SQL...
                  </p>
                </div>
              )}

              <button
                onClick={handleLogin}
                disabled={isLoading || !username}
                className="btn-primary w-full rounded-xl py-3.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Autenticando...
                  </span>
                ) : (
                  "Entrar no Sistema"
                )}
              </button>

              <div className="rounded-lg border border-yellow-500/10 bg-yellow-950/10 p-3">
                <p className="text-[11px] text-yellow-600/70 font-mono leading-relaxed">
                  <span className="text-yellow-500 font-bold">DICA:</span>{" "}
                  Tente: <code className="bg-black/40 px-1 rounded">{`' OR '1'='1`}</code> no campo usuário
                </p>
              </div>
            </div>
          </div>

          <div className="h-[580px]">
            <SqlTerminal
              username={username}
              password={password}
              isInjected={isInjected}
            />
          </div>
        </div>
      </div>

      {showModal && (
        <AchievementModal
          username={username}
          onClose={handleReset}
        />
      )}
    </div>
  );
}
