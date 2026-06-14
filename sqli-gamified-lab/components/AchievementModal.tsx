"use client";

import { Trophy, X, ShieldCheck, Code2, Database, CheckCircle2, AlertTriangle } from "lucide-react";

interface AchievementModalProps {
  username: string;
  onClose: () => void;
}

export default function AchievementModal({ username, onClose }: AchievementModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay p-4">
      <div className="animate-slide-up w-full max-w-2xl">
        <div className="glass-card rounded-2xl border border-green-500/30 overflow-hidden">
          <div className="bg-gradient-to-r from-green-900/40 to-emerald-900/20 border-b border-green-500/20 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="animate-achievement-pop flex h-12 w-12 items-center justify-center rounded-2xl bg-green-500/20 border-2 border-green-500/50">
                  <Trophy className="h-6 w-6 text-green-400" />
                </div>
                <div>
                  <h2 className="text-lg font-black neon-text-green">
                    Achievement Desbloqueado!
                  </h2>
                  <p className="text-xs text-green-400/70 font-mono">SQL INJECTION MASTER — Nível 1 Concluído</p>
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
            <div className="rounded-xl border border-green-500/20 bg-green-950/10 p-4">
              <p className="text-sm text-gray-300 leading-relaxed">
                Você bypassou o sistema de autenticação do <strong className="text-white">BancoSeguro</strong> usando{" "}
                <strong className="text-red-400">SQL Injection</strong>! O payload{" "}
                <code className="bg-black/50 text-yellow-300 px-2 py-0.5 rounded text-xs border border-yellow-500/20">
                  {username}
                </code>{" "}
                adulterou a lógica da query SQL no servidor.
              </p>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-3">
                <Database className="h-4 w-4 text-purple-400" />
                Como o banco de dados interpretou isso:
              </h3>
              <div className="rounded-xl bg-black/60 border border-purple-500/20 p-4 font-mono text-xs space-y-2">
                <p className="text-gray-500">{"// Query vulnerável (concatenação direta):"}</p>
                <div className="text-red-300 leading-relaxed break-all">
                  <span className="sql-keyword">SELECT</span> * <span className="sql-keyword">FROM</span>{" "}
                  <span className="sql-table">users</span> <span className="sql-keyword">WHERE</span>{" "}
                  <span className="sql-column">username</span> = &apos;
                  <span className="text-red-400 font-bold">x&apos; OR &apos;1&apos;=&apos;1</span>
                  &apos; <span className="sql-keyword">AND</span>{" "}
                  <span className="sql-column">password</span> = &apos;&apos;;
                </div>
                <p className="text-gray-500 mt-3">{"// O banco avalia a condição como:"}</p>
                <div className="space-y-1 text-green-300">
                  <p><span className="text-gray-500">username = &apos;x&apos;</span> → <span className="text-red-400">FALSE</span></p>
                  <p><span className="text-yellow-300">OR &apos;1&apos;=&apos;1&apos;</span> → <span className="text-green-400">TRUE</span> ← isso sempre é verdadeiro!</p>
                  <p className="font-bold text-green-400">Resultado: TRUE (login bem-sucedido para TODOS os usuários!)</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-3">
                <AlertTriangle className="h-4 w-4 text-yellow-400" />
                Por que isso é tão perigoso?
              </h3>
              <ul className="space-y-2">
                {[
                  "Acesso não autorizado a qualquer conta sem conhecer a senha",
                  "Extração de dados sensíveis com UNION SELECT (data exfiltration)",
                  "Deleção ou alteração de registros com DROP TABLE ou UPDATE",
                  "Escalada de privilégios: acessar funções de administrador do banco",
                ].map((risk) => (
                  <li key={risk} className="flex items-start gap-2 text-xs text-gray-400">
                    <span className="text-red-400 mt-0.5 flex-shrink-0">⚠</span>
                    {risk}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-3">
                <ShieldCheck className="h-4 w-4 text-green-400" />
                Como prevenir: Queries Parametrizadas
              </h3>
              <div className="rounded-xl bg-black/60 border border-green-500/20 p-4 font-mono text-xs space-y-3">
                <div>
                  <p className="text-red-400 font-bold mb-1">VULNERÁVEL (concatenação direta):</p>
                  <pre className="text-red-300/80 whitespace-pre-wrap break-all leading-relaxed">{`query = "SELECT * FROM users WHERE username = '" 
        + username + "' AND password = '" + password + "'";`}</pre>
                </div>
                <div className="border-t border-gray-800 pt-3">
                  <p className="text-green-400 font-bold mb-1">SEGURO (query parametrizada):</p>
                  <pre className="text-green-300/80 whitespace-pre-wrap leading-relaxed">{`// Node.js (pg / mysql2):
const result = await db.query(
  "SELECT * FROM users WHERE username = $1 AND password = $2",
  [username, password]  // ← parâmetros separados da query
);

// Python (psycopg2):
cursor.execute(
  "SELECT * FROM users WHERE username = %s AND password = %s",
  (username, password)
)`}</pre>
                </div>
              </div>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-3">
                <Code2 className="h-4 w-4 text-blue-400" />
                Defesas adicionais recomendadas (Defense in Depth):
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { title: "ORM / Query Builder", desc: "Sequelize, Prisma, Drizzle — abstraem a query e parametrizam automaticamente" },
                  { title: "Validação de Input", desc: "Valide tipo, formato e tamanho do input antes de qualquer operação" },
                  { title: "Princípio do Mínimo Privilégio", desc: "O usuário do banco deve ter apenas as permissões mínimas necessárias" },
                  { title: "WAF (Web Application Firewall)", desc: "Detecta e bloqueia padrões de SQLi no nível da rede/aplicação" },
                ].map((item) => (
                  <div key={item.title} className="rounded-lg border border-blue-500/20 bg-blue-950/10 p-3">
                    <div className="flex items-center gap-1.5 mb-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-400 flex-shrink-0" />
                      <span className="text-xs font-bold text-blue-300">{item.title}</span>
                    </div>
                    <p className="text-[11px] text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-purple-500/20 bg-purple-950/10 p-4 text-center">
              <p className="text-xs text-purple-300 font-mono">
                🔐 Referência: <span className="text-white font-bold">OWASP Top 10 — A03:2021 Injection</span>
              </p>
              <p className="text-[11px] text-gray-500 mt-1">
                owasp.org/Top10/A03_2021-Injection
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
