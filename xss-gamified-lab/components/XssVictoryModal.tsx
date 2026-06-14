"use client";

import { Trophy, X, ShieldCheck, Code2, AlertTriangle, CheckCircle2, Lock } from "lucide-react";

interface XssVictoryModalProps {
  payload: string;
  onClose: () => void;
}

export default function XssVictoryModal({ payload, onClose }: XssVictoryModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay p-4">
      <div className="animate-slide-up w-full max-w-2xl">
        <div className="glass-card rounded-2xl border border-red-500/40 overflow-hidden">
          <div className="bg-gradient-to-r from-red-900/40 to-purple-900/20 border-b border-red-500/20 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="animate-achievement-pop flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/20 border-2 border-red-500/50">
                  <Trophy className="h-6 w-6 text-red-400" />
                </div>
                <div>
                  <h2 className="text-lg font-black neon-text-red">
                    💀 XSS Executado com Sucesso!
                  </h2>
                  <p className="text-xs text-red-400/70 font-mono">XSS HACKER — Nível 1 Concluído</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-gray-500 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto scrollbar-custom">
            <div className="rounded-xl border border-red-500/20 bg-red-950/10 p-4">
              <p className="text-sm text-gray-300 leading-relaxed">
                Você injetou código JavaScript malicioso no mural de avaliações! O payload{" "}
                <code className="bg-black/50 text-yellow-300 px-2 py-0.5 rounded text-xs border border-yellow-500/20 break-all">
                  {payload.slice(0, 80)}{payload.length > 80 ? "..." : ""}
                </code>{" "}
                foi executado no navegador de <strong className="text-white">todos os visitantes</strong> da página.
              </p>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-3">
                <AlertTriangle className="h-4 w-4 text-red-400" />
                O que um atacante real poderia fazer:
              </h3>
              <ul className="space-y-2">
                {[
                  "Roubar cookies de sessão (document.cookie) e sequestrar contas",
                  "Redirecionar usuários para sites de phishing (window.location)",
                  "Capturar keystrokes e roubar senhas digitadas pelo usuário",
                  "Realizar ações em nome do usuário (CSRF via XSS)",
                  "Minerar criptomoedas usando os recursos computacionais da vítima",
                  "Instalar keyloggers persistentes via Service Workers",
                ].map((risk) => (
                  <li key={risk} className="flex items-start gap-2 text-xs text-gray-400">
                    <span className="text-red-400 mt-0.5 flex-shrink-0">💀</span>
                    {risk}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-3">
                <Code2 className="h-4 w-4 text-purple-400" />
                Por que isso aconteceu (o código vulnerável):
              </h3>
              <div className="rounded-xl bg-black/60 border border-red-500/20 p-4 font-mono text-xs space-y-3">
                <div>
                  <p className="text-red-400 font-bold mb-1">VULNERÁVEL (React com dangerouslySetInnerHTML):</p>
                  <pre className="text-red-300/80 whitespace-pre-wrap leading-relaxed">{`// [VULNERABILIDADE INTENCIONAL]: renderiza HTML do usuário
// diretamente no DOM sem nenhuma sanitização
<div
  dangerouslySetInnerHTML={{ __html: comment.content }}
/>`}</pre>
                </div>
                <div className="border-t border-gray-800 pt-3">
                  <p className="text-yellow-400 font-bold mb-1">⚠ O payload injetado tornou-se:</p>
                  <pre className="text-yellow-300/70 whitespace-pre-wrap break-all leading-relaxed">{payload}</pre>
                </div>
              </div>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-3">
                <ShieldCheck className="h-4 w-4 text-green-400" />
                Como prevenir: Sanitização e CSP
              </h3>
              <div className="rounded-xl bg-black/60 border border-green-500/20 p-4 font-mono text-xs space-y-3">
                <div>
                  <p className="text-green-400 font-bold mb-1">Opção 1: Escape de HTML (sem renderizar HTML):</p>
                  <pre className="text-green-300/80 whitespace-pre-wrap leading-relaxed">{`// Simplesmente renderize como texto, não como HTML:
<p>{comment.content}</p>
// React escapa automaticamente — sem risco de XSS!`}</pre>
                </div>
                <div className="border-t border-gray-800 pt-3">
                  <p className="text-green-400 font-bold mb-1">Opção 2: Sanitização com DOMPurify:</p>
                  <pre className="text-green-300/80 whitespace-pre-wrap leading-relaxed">{`import DOMPurify from 'dompurify';

const clean = DOMPurify.sanitize(comment.content, {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a'],
  ALLOWED_ATTR: ['href']
});

<div dangerouslySetInnerHTML={{ __html: clean }} />`}</pre>
                </div>
              </div>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-3">
                <Lock className="h-4 w-4 text-blue-400" />
                Content Security Policy (CSP):
              </h3>
              <div className="rounded-xl bg-black/60 border border-blue-500/20 p-4 font-mono text-xs">
                <p className="text-blue-400 font-bold mb-2">HTTP Header (Next.js next.config.ts):</p>
                <pre className="text-blue-300/80 whitespace-pre-wrap leading-relaxed">{`// next.config.ts
headers: [{
  source: '/(.*)',
  headers: [{
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self'",           // bloqueia scripts inline
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:", // bloqueia src=x
      "object-src 'none'",
    ].join('; ')
  }]
}]`}</pre>
                <p className="text-blue-300/60 mt-2 text-[11px]">
                  ℹ Com CSP, mesmo que um payload seja injetado, o navegador recusa executá-lo!
                </p>
              </div>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-3">
                <ShieldCheck className="h-4 w-4 text-green-400" />
                Defesas adicionais:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { title: "HttpOnly Cookie", desc: "Impede JavaScript de acessar document.cookie — a principal defesa contra roubo de sessão via XSS" },
                  { title: "SameSite=Strict Cookie", desc: "Previne CSRF e limita o uso do cookie a requisições same-site" },
                  { title: "Output Encoding", desc: "Encode o output no contexto correto: HTML, JS, CSS, URL — cada um tem seu encode específico" },
                  { title: "Validação de Input", desc: "Rejeite ou strip inputs com tags HTML no servidor, não apenas no cliente" },
                ].map((item) => (
                  <div key={item.title} className="rounded-lg border border-green-500/20 bg-green-950/10 p-3">
                    <div className="flex items-center gap-1.5 mb-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-400 flex-shrink-0" />
                      <span className="text-xs font-bold text-green-300">{item.title}</span>
                    </div>
                    <p className="text-[11px] text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-purple-500/20 bg-purple-950/10 p-4 text-center">
              <p className="text-xs text-purple-300 font-mono">
                🔐 Referência: <span className="text-white font-bold">OWASP Top 10 — A03:2021 Injection (XSS)</span>
              </p>
              <p className="text-[11px] text-gray-500 mt-1">
                owasp.org/www-community/attacks/xss
              </p>
            </div>

            <button
              onClick={onClose}
              className="btn-primary w-full rounded-xl py-3 text-sm"
            >
              Tentar Novamente / Próximo Nível →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
