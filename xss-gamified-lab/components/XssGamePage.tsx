"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, User, Star, MessageSquare, Zap } from "lucide-react";
import CookieHeader from "./CookieHeader";
import DomInspector from "./DomInspector";
import XssVictoryModal from "./XssVictoryModal";

const FAKE_SESSION_COOKIE =
  "session_id=eyJhbGciOiJIUzI1NiJ9.dXNlcl9pZD0xMjM7cm9sZT1hZG1pbg.xK9mQ2rTs";

interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  rating: number;
  timestamp: string;
}

const INITIAL_COMMENTS: Comment[] = [
  {
    id: "c-001",
    author: "Carlos M.",
    avatar: "CM",
    content: "Produto excelente! Chegou antes do prazo e a qualidade é incrível. Recomendo muito!",
    rating: 5,
    timestamp: "há 2 dias",
  },
  {
    id: "c-002",
    author: "Ana P.",
    avatar: "AP",
    content: "Bom custo-benefício. Embalagem poderia ser melhor mas o produto em si é ótimo.",
    rating: 4,
    timestamp: "há 5 dias",
  },
];

const AVATARS = ["HX", "SK", "RG", "ZX", "NP", "QR", "VW", "LM"];

// [VULNERABILIDADE INTENCIONAL]: Esta função detecta a execução de scripts XSS
// para fins didáticos, interceptando eventos que scripts maliciosos disparariam.
function detectXssExecution(content: string): boolean {
  const dangerousPatterns = [
    /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
    /on\w+\s*=\s*["']?[^"'>]+["']?/gi,
    /javascript\s*:/gi,
    /data\s*:\s*text\/html/gi,
    /<iframe/gi,
    /<object/gi,
    /<embed/gi,
  ];
  return dangerousPatterns.some((p) => p.test(content));
}

export default function XssGamePage() {
  const [comments, setComments] = useState<Comment[]>(INITIAL_COMMENTS);
  const [commentInput, setCommentInput] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGlitching, setIsGlitching] = useState(false);
  const [cookieStolen, setCookieStolen] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [victoryPayload, setVictoryPayload] = useState("");
  const [xssTriggeredCount, setXssTriggeredCount] = useState(0);
  const commentsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const originalAlert = window.alert;
    const originalConfirm = window.confirm;

    // [VULNERABILIDADE INTENCIONAL]: Interceptamos window.alert para capturar
    // quando um payload XSS é executado com sucesso, simulando o comportamento real.
    window.alert = (message: unknown) => {
      const msg = String(message ?? "");
      if (msg.includes(FAKE_SESSION_COOKIE) || msg.toLowerCase().includes("hacked") || msg.toLowerCase().includes("xss")) {
        setCookieStolen(true);
      }
      triggerXssVictory(msg.includes(FAKE_SESSION_COOKIE) ? FAKE_SESSION_COOKIE : msg);
    };

    window.confirm = (message?: string) => {
      triggerXssVictory(message ?? "XSS via confirm()");
      return false;
    };

    return () => {
      window.alert = originalAlert;
      window.confirm = originalConfirm;
    };
  }, []);

  const triggerXssVictory = useCallback((payload: string) => {
    setIsGlitching(true);
    setXssTriggeredCount((p) => p + 1);
    setTimeout(() => setIsGlitching(false), 500);
    setTimeout(() => {
      setVictoryPayload(payload);
      setShowVictoryModal(true);
    }, 600);
  }, []);

  useEffect(() => {
    if (!commentsContainerRef.current) return;

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node instanceof HTMLElement) {
            const imgs = node.querySelectorAll("img");
            imgs.forEach((img) => {
              if (!img.src || img.src === "x" || img.naturalWidth === 0) {
                img.onerror = () => {
                  // [VULNERABILIDADE INTENCIONAL]: Detecta execução de onerror handler
                  // simulando o comportamento de um script XSS via elemento img.
                  setCookieStolen(true);
                  triggerXssVictory(`<img src=x onerror=...> → Acessou: ${FAKE_SESSION_COOKIE}`);
                };
              }
            });
          }
        }
      }
    });

    observer.observe(commentsContainerRef.current, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, [triggerXssVictory]);

  const handleSubmit = async () => {
    if (!commentInput.trim()) return;

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));

    const isXss = detectXssExecution(commentInput);

    const newComment: Comment = {
      id: `c-${Date.now()}`,
      author: authorName.trim() || AVATARS[Math.floor(Math.random() * AVATARS.length)],
      avatar: (authorName.trim().slice(0, 2) || "??").toUpperCase(),
      // [VULNERABILIDADE INTENCIONAL]: O conteúdo do comentário é armazenado e renderizado
      // sem nenhuma sanitização, permitindo a injeção de HTML/JavaScript arbitrário.
      content: commentInput,
      rating,
      timestamp: "agora",
    };

    setComments((prev) => [newComment, ...prev]);

    if (isXss) {
      setCookieStolen(true);
      setIsGlitching(true);
      setTimeout(() => setIsGlitching(false), 500);
      setTimeout(() => {
        setVictoryPayload(commentInput);
        setShowVictoryModal(true);
      }, 800);
    }

    setCommentInput("");
    setAuthorName("");
    setIsSubmitting(false);
  };

  const handleReset = () => {
    setComments(INITIAL_COMMENTS);
    setCommentInput("");
    setAuthorName("");
    setCookieStolen(false);
    setShowVictoryModal(false);
    setVictoryPayload("");
    setXssTriggeredCount(0);
  };

  return (
    <div
      className={`min-h-screen transition-all duration-150 ${
        isGlitching ? "animate-glitch" : ""
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-1.5 mb-4">
            <Zap className="h-3.5 w-3.5 text-red-400" />
            <span className="text-xs font-mono font-semibold text-red-400 uppercase tracking-widest">
              OWASP A03 — Cross-Site Scripting (XSS)
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">
            <span className="neon-text-purple">Review</span>
            <span className="text-white">Store</span>
            <span className="neon-text-red"> Hacks</span>
          </h1>
          <p className="text-gray-400 text-sm max-w-lg mx-auto">
            Você encontrou um mural de avaliações vulnerável. Seu objetivo: injetar um script que{" "}
            <span className="text-red-400 font-semibold">roube o cookie de sessão</span> exibido abaixo.
          </p>
          {xssTriggeredCount > 0 && (
            <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-950/20 px-3 py-1">
              <span className="text-xs text-red-400 font-mono">
                💀 XSS Executado: <strong>{xssTriggeredCount}x</strong>
              </span>
            </div>
          )}
        </div>

        <div className="mb-5">
          <CookieHeader sessionCookie={FAKE_SESSION_COOKIE} isStolen={cookieStolen} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-purple-900/40 to-indigo-900/20 px-5 py-3.5 border-b border-purple-500/20">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-purple-400" />
                  <h2 className="font-bold text-white text-sm">Avaliações do Produto</h2>
                  <span className="ml-auto text-xs text-gray-500 font-mono">
                    {comments.length} comentários
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <div className="space-y-1.5 flex-1">
                      <input
                        type="text"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="Seu nome (opcional)"
                        className="input-field w-full rounded-lg py-2 px-3 text-sm"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setRating(star)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-600"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder={`Escreva sua avaliação...\n\nDICA: tente <img src=x onerror=alert('XSS')>`}
                    rows={4}
                    className="input-field w-full rounded-lg py-3 px-4 text-sm resize-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && e.ctrlKey) handleSubmit();
                    }}
                  />

                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting || !commentInput.trim()}
                    className="btn-primary w-full rounded-xl py-2.5 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Publicando...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Publicar Avaliação
                      </>
                    )}
                  </button>
                </div>

                <div ref={commentsContainerRef} className="space-y-3 mt-4 max-h-80 overflow-y-auto scrollbar-custom">
                  {comments.map((comment) => (
                    <div key={comment.id} className="comment-card rounded-xl p-3">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/20 border border-purple-500/30 text-xs font-bold text-purple-300">
                          {comment.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-white">{comment.author}</span>
                              <div className="flex">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-3 w-3 ${i < comment.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-700"}`}
                                  />
                                ))}
                              </div>
                            </div>
                            <span className="text-[10px] text-gray-600 flex-shrink-0">{comment.timestamp}</span>
                          </div>
                          {/* [VULNERABILIDADE INTENCIONAL]: O conteúdo do comentário é renderizado
                              diretamente como HTML sem sanitização usando dangerouslySetInnerHTML.
                              Em produção, sempre use DOMPurify ou renderize como texto simples. */}
                          <div
                            className="text-xs text-gray-300 leading-relaxed break-words"
                            dangerouslySetInnerHTML={{ __html: comment.content }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="h-[600px]">
            <DomInspector comments={comments} />
          </div>
        </div>
      </div>

      {showVictoryModal && (
        <XssVictoryModal
          payload={victoryPayload}
          onClose={handleReset}
        />
      )}
    </div>
  );
}
