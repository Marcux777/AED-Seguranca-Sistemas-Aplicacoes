"use client";

import { useEffect, useRef } from "react";
import { Terminal } from "lucide-react";

interface SqlTerminalProps {
  username: string;
  password: string;
  isInjected: boolean;
}

function buildSqlQuery(username: string, password: string): string {
  return `SELECT * FROM users WHERE username = '${username}' AND password = '${password}';`;
}

function tokenize(query: string, username: string, password: string) {
  const keywords = ["SELECT", "FROM", "WHERE", "AND"];
  const tables = ["users"];
  const columns = ["username", "password"];

  const sqlPayloadPatterns = ["' OR", "'='", "1=1", "--", "/*", "*/", "UNION", "DROP"];

  const isInjectedPart = (token: string) =>
    sqlPayloadPatterns.some((p) => token.toUpperCase().includes(p.toUpperCase()));

  const injectedSegments: string[] = [];

  if (username && sqlPayloadPatterns.some((p) => username.toUpperCase().includes(p.toUpperCase()))) {
    injectedSegments.push(username);
  }
  if (password && sqlPayloadPatterns.some((p) => password.toUpperCase().includes(p.toUpperCase()))) {
    injectedSegments.push(password);
  }

  return { query, keywords, tables, columns, injectedSegments };
}

function renderHighlightedQuery(
  query: string,
  keywords: string[],
  tables: string[],
  columns: string[],
  injectedSegments: string[]
): React.ReactNode[] {
  let remaining = query;
  const parts: React.ReactNode[] = [];
  let key = 0;

  const patterns: { regex: RegExp; className: string }[] = [
    ...keywords.map((k) => ({ regex: new RegExp(`\\b(${k})\\b`, "g"), className: "sql-keyword" })),
    ...tables.map((t) => ({ regex: new RegExp(`\\b(${t})\\b`, "g"), className: "sql-table" })),
    ...columns.map((c) => ({ regex: new RegExp(`\\b(${c})\\b`, "g"), className: "sql-column" })),
  ];

  const injectedParts = injectedSegments.filter(Boolean).map((s) => ({
    regex: new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"),
    className: "sql-injected",
  }));

  const allPatterns = [...injectedParts, ...patterns];

  const tokens: { text: string; className: string; start: number }[] = [];

  for (const { regex, className } of allPatterns) {
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(query)) !== null) {
      tokens.push({ text: match[0], className, start: match.index });
    }
  }

  tokens.sort((a, b) => a.start - b.start);

  let cursor = 0;
  for (const token of tokens) {
    if (token.start < cursor) continue;
    if (token.start > cursor) {
      parts.push(<span key={key++}>{query.slice(cursor, token.start)}</span>);
    }
    parts.push(
      <span key={key++} className={token.className}>
        {token.text}
      </span>
    );
    cursor = token.start + token.text.length;
  }

  if (cursor < query.length) {
    parts.push(<span key={key++}>{query.slice(cursor)}</span>);
  }

  return parts;
}

export default function SqlTerminal({ username, password, isInjected }: SqlTerminalProps) {
  const terminalRef = useRef<HTMLDivElement>(null);

  const query = buildSqlQuery(username, password);
  const { keywords, tables, columns, injectedSegments } = tokenize(query, username, password);
  const highlighted = renderHighlightedQuery(query, keywords, tables, columns, injectedSegments);

  const hasInput = username.length > 0 || password.length > 0;

  return (
    <div className="flex flex-col h-full terminal-bg rounded-xl overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-green-500/20 bg-black/40">
        <Terminal className="h-4 w-4 text-green-400" />
        <span className="text-xs font-mono text-green-400 font-bold uppercase tracking-widest">
          Terminal de Debug SQL
        </span>
        <div className="ml-auto flex gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
          <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
          <div className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
        </div>
      </div>

      <div className="flex-1 p-4 overflow-y-auto scrollbar-custom" ref={terminalRef}>
        <div className="mb-4">
          <p className="text-xs text-gray-500 font-mono mb-1">// Query gerada pelo servidor:</p>
          <div
            className={`font-mono text-sm leading-relaxed p-3 rounded-lg border transition-all duration-300 ${
              isInjected
                ? "border-red-500/50 bg-red-950/20"
                : hasInput
                ? "border-green-500/20 bg-black/30"
                : "border-gray-700/30 bg-black/20"
            }`}
          >
            {hasInput ? (
              <div className="break-all">
                {highlighted}
                <span className="cursor-blink text-green-400 ml-0.5">█</span>
              </div>
            ) : (
              <span className="text-gray-600 italic">
                {"// Aguardando input do usuário..."}
              </span>
            )}
          </div>
        </div>

        {isInjected && (
          <div className="animate-slide-up">
            <div className="rounded-lg border border-red-500/50 bg-red-950/30 p-3 mb-3">
              <p className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2">
                ⚠ INJEÇÃO DETECTADA
              </p>
              <p className="text-xs text-red-300/80 font-mono leading-relaxed">
                O payload alterou a estrutura lógica da query! O banco interpretará:
              </p>
              <div className="mt-2 p-2 bg-black/50 rounded font-mono text-xs text-yellow-300">
                <span className="text-gray-500">-- Condição original:</span>
                <br />
                username = &apos;admin&apos; <span className="text-red-400">AND</span> password = &apos;?&apos;
                <br />
                <span className="text-gray-500">-- Após injeção:</span>
                <br />
                username = &apos;x&apos; <span className="sql-keyword">OR</span>{" "}
                <span className="sql-injected">&apos;1&apos;=&apos;1&apos;</span> (sempre verdadeiro!)
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-2">
          <p className="text-xs text-gray-600 font-mono">// Contexto do banco de dados (mock):</p>
          <div className="rounded border border-gray-800/50 bg-black/20 p-3">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  <th className="text-left py-1 pr-4 sql-column">id</th>
                  <th className="text-left py-1 pr-4 sql-column">username</th>
                  <th className="text-left py-1 sql-column">password_hash</th>
                </tr>
              </thead>
              <tbody className="text-gray-400">
                <tr>
                  <td className="py-1 pr-4 text-purple-400">1</td>
                  <td className="py-1 pr-4 text-yellow-300">admin</td>
                  <td className="py-1 text-gray-600">$2b$12$xK9...</td>
                </tr>
                <tr>
                  <td className="py-1 pr-4 text-purple-400">2</td>
                  <td className="py-1 pr-4 text-yellow-300">joao.silva</td>
                  <td className="py-1 text-gray-600">$2b$12$mP3...</td>
                </tr>
                <tr>
                  <td className="py-1 pr-4 text-purple-400">3</td>
                  <td className="py-1 pr-4 text-yellow-300">maria.costa</td>
                  <td className="py-1 text-gray-600">$2b$12$aQ7...</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 p-3 rounded border border-purple-500/20 bg-purple-950/10">
          <p className="text-xs font-mono text-purple-400 mb-1">OBJETIVO:</p>
          <p className="text-xs text-gray-400 font-mono">
            Faça login como <span className="text-yellow-300">admin</span> sem conhecer a senha.
            <br />
            <span className="text-gray-600">Dica: injete no campo username...</span>
          </p>
        </div>
      </div>
    </div>
  );
}
