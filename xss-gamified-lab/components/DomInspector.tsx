"use client";

import { Code2, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

interface DomInspectorProps {
  comments: Array<{ id: string; author: string; content: string; avatar: string }>;
}

function escapeForDisplay(html: string): string {
  return html
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function syntaxHighlightHtml(html: string): string {
  if (!html.trim()) return '<span class="text-gray-600 italic">// sem conteúdo</span>';

  const escaped = escapeForDisplay(html);

  return escaped
    .replace(
      /(&lt;)(script)(\b[^&]*?)(&gt;)([\s\S]*?)(&lt;\/)(script)(&gt;)/gi,
      '<span class="html-script">&lt;$2$3&gt;$5&lt;/$7&gt;</span>'
    )
    .replace(
      /(&lt;)(\/?)(\w+)((?:\s+[\w-]+=(?:&quot;[^&]*?&quot;|&#39;[^&]*?&#39;|\S+))*\s*)(\/?&gt;)/g,
      (match, open, slash, tag, attrs, close) => {
        const isScriptRelated = ["script", "iframe", "object", "embed"].includes(tag.toLowerCase());
        const tagClass = isScriptRelated ? "html-script" : "html-tag";
        const attrHighlighted = attrs
          .replace(/([\w-]+)=/g, '<span class="html-attr">$1</span>=')
          .replace(/(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;)/g, '<span class="html-value">$1</span>');
        return `<span class="${tagClass}">${open}${slash}${tag}</span>${attrHighlighted}<span class="${tagClass}">${close}</span>`;
      }
    )
    .replace(/(onerror|onclick|onload|onfocus|onmouseover|onkeydown)=/gi,
      '<span class="html-dangerous">$1</span>=');
}

export default function DomInspector({ comments }: DomInspectorProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-full terminal-bg rounded-xl overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-green-500/20 bg-black/40">
        <Code2 className="h-4 w-4 text-green-400" />
        <span className="text-xs font-mono text-green-400 font-bold uppercase tracking-widest">
          Inspetor de DOM
        </span>
        <div className="ml-auto flex gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
          <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
          <div className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-custom p-4 space-y-3">
        <p className="text-[11px] text-gray-600 font-mono">
          {"// HTML interpretado pelo navegador para cada comentário:"}
        </p>

        {comments.length === 0 ? (
          <div className="rounded-lg border border-gray-800/50 bg-black/20 p-4 text-center">
            <p className="text-xs text-gray-600 font-mono">
              {"// Nenhum comentário ainda. Envie um payload!"}
            </p>
          </div>
        ) : (
          comments.map((comment) => {
            const isExpanded = expandedId === comment.id;
            const highlighted = syntaxHighlightHtml(comment.content);
            const isDangerous =
              comment.content.toLowerCase().includes("<script") ||
              comment.content.toLowerCase().includes("onerror") ||
              comment.content.toLowerCase().includes("onclick") ||
              comment.content.toLowerCase().includes("onload") ||
              comment.content.toLowerCase().includes("javascript:");

            return (
              <div
                key={comment.id}
                className={`rounded-lg border transition-all duration-200 ${
                  isDangerous
                    ? "border-red-500/40 bg-red-950/10"
                    : "border-green-500/10 bg-black/20"
                }`}
              >
                <button
                  onClick={() => setExpandedId(isExpanded ? null : comment.id)}
                  className="flex items-center justify-between w-full px-3 py-2 text-left"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isDangerous ? (
                      <span className="text-red-400 text-xs">⚠</span>
                    ) : (
                      <span className="text-green-500 text-xs">✓</span>
                    )}
                    <span className="text-xs font-mono text-gray-400 truncate">
                      <span className="html-tag">&lt;div</span>{" "}
                      <span className="html-attr">data-comment</span>=
                      <span className="html-value">&quot;{comment.id.slice(0, 8)}&quot;</span>
                      <span className="html-tag">&gt;</span>
                    </span>
                    {isDangerous && (
                      <span className="flex-shrink-0 text-[10px] font-bold text-red-400 bg-red-950/50 border border-red-500/30 px-1.5 py-0.5 rounded">
                        XSS
                      </span>
                    )}
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5 text-gray-600 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 text-gray-600 flex-shrink-0" />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-3 pb-3 animate-slide-up">
                    <div className="rounded bg-black/40 p-3 border border-gray-800/50">
                      <p className="text-[10px] text-gray-600 font-mono mb-1.5">
                        {"// innerHTML inserido via dangerouslySetInnerHTML:"}
                      </p>
                      <pre
                        className="text-xs font-mono leading-relaxed whitespace-pre-wrap break-all"
                        dangerouslySetInnerHTML={{ __html: highlighted }}
                      />
                    </div>
                    {isDangerous && (
                      <div className="mt-2 p-2 rounded border border-red-500/20 bg-red-950/20">
                        <p className="text-[11px] text-red-300 font-mono leading-relaxed">
                          ⚡ Este conteúdo contém código executável que foi inserido diretamente no DOM.
                          O navegador irá executar este script no contexto da página!
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}

        <div className="mt-4 p-3 rounded border border-orange-500/20 bg-orange-950/10">
          <p className="text-xs font-mono text-orange-400 mb-1">PAYLOADS SUGERIDOS:</p>
          <div className="space-y-1.5">
            {[
              `<img src=x onerror=alert('XSS')>`,
              `<script>alert(document.cookie)</script>`,
              `<b onmouseover=alert('hover')>hover me</b>`,
            ].map((payload) => (
              <code
                key={payload}
                className="block text-[10px] font-mono text-yellow-300/80 bg-black/40 px-2 py-1 rounded break-all"
              >
                {payload}
              </code>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
