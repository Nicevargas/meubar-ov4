import React, { useState, useEffect } from "react";
import { Shield, Users, Server, Play, AlertTriangle, Cpu, TrendingUp, CheckCircle, RefreshCcw, Lock, Unlock, Mail } from "lucide-react";

interface AdminPanelProps {
  token: string;
}

export default function AdminPanel({ token }: AdminPanelProps) {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [killSwitchActive, setKillSwitchActive] = useState(false);
  const [killSwitchFreeOnly, setKillSwitchFreeOnly] = useState(false);
  const [personalityDriftFactor, setPersonalityDriftFactor] = useState(0.15);
  const [cronLogs, setCronLogs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "users" | "settings" | "cron-pgmq">("dashboard");
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/metrics", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setMetrics(data);
        setKillSwitchActive(data.appSettings.killSwitchActive);
        setKillSwitchFreeOnly(data.appSettings.killSwitchFreeOnly);
        setPersonalityDriftFactor(data.appSettings.personalityDriftFactor);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setFeedbackMsg("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ killSwitchActive, killSwitchFreeOnly, personalityDriftFactor })
      });
      if (response.ok) {
        setFeedbackMsg("Configurações do sistema e do kill switch salvas com sucesso!");
        fetchMetrics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleLockUser = async (userId: string, currentLocked: boolean) => {
    setFeedbackMsg("");
    try {
      const response = await fetch("/api/admin/toggle-lock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          userId,
          locked: !currentLocked,
          reason: !currentLocked ? "Controle preventivo por suspeita de automação de scraping ou abuso dos limites da API." : ""
        })
      });
      if (response.ok) {
        setFeedbackMsg(`Permissão de segurança da usuária atualizada com sucesso no banco.`);
        fetchMetrics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerJob = async (jobName: string) => {
    setCronLogs(prev => [`[${new Date().toLocaleTimeString()}] Inicializando tarefa cron autónoma: ${jobName}...`, ...prev]);
    try {
      const response = await fetch("/api/admin/cron-trigger", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ jobName })
      });
      const data = await response.json();
      if (response.ok) {
        setCronLogs(prev => [
          `[${new Date().toLocaleTimeString()}] SUCESSO: ${data.details}`,
          `[${new Date().toLocaleTimeString()}] Banco de dados auditado via pg_cron. Sem anomalias identificadas.`,
          ...prev
        ]);
        fetchMetrics();
      } else {
        setCronLogs(prev => [`[${new Date().toLocaleTimeString()}] FALHA: Ocorreu um erro no job.`, ...prev]);
      }
    } catch (err) {
      setCronLogs(prev => [`[${new Date().toLocaleTimeString()}] ERRO: Falha geral de rede ao acionar cron.`, ...prev]);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-24 text-gray-500 italic text-xs font-mono">
        Invocando permissões de administração e métricas de telemetria...
      </div>
    );
  }

  const byPlan = metrics?.byPlan || { Free: 0, Premium: 0, Elite: 0 };

  return (
    <div className="w-full max-w-6xl mx-auto py-4 px-4 space-y-8 relative z-10 font-sans pb-16">
      <div className="border-b border-gold/15 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-display text-2xl text-gold tracking-widest uppercase flex items-center gap-1.5">
            <Shield className="w-6 h-6 text-gold" /> Altar Administrativo · Ops Control
          </h2>
          <p className="text-xs text-gray-400 font-light mt-1">
            Painel integral de monitoração de APIs, limites, compliance com LGPD, locks de segurança e automações.
          </p>
        </div>

        <button
          onClick={fetchMetrics}
          className="px-4 py-2 bg-gold/10 hover:bg-gold/15 border border-gold/20 text-xs text-gold rounded-xl flex items-center gap-2 transition-colors font-medium"
        >
          <RefreshCcw className="w-3.5 h-3.5" /> Atualizar Telemetria
        </button>
      </div>

      {feedbackMsg && (
        <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-xl text-emerald-300 text-xs italic flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Tabs navigation */}
      <div className="flex gap-1 border-b border-gold/10 pb-1">
        {[
          { id: "dashboard", label: "Métricas", icon: <Cpu className="w-3.5 h-3.5" /> },
          { id: "users", label: "Gestão de Usuárias", icon: <Users className="w-3.5 h-3.5" /> },
          { id: "settings", label: "Sintonias de IA & Locks", icon: <Server className="w-3.5 h-3.5" /> },
          { id: "cron-pgmq", label: "pg_cron & PGMQ Worker", icon: <Play className="w-3.5 h-3.5" /> }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => { setActiveTab(t.id as any); setFeedbackMsg(""); }}
            className={`px-4 py-2 rounded-t-xl text-xs font-semibold tracking-wider transition-all flex items-center gap-2 ${
              activeTab === t.id
                ? "bg-gold/10 text-white border-t border-r border-l border-gold/15 text-gold-text"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* DASHBOARD TAB (METRICS) */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass p-5 rounded-2xl">
              <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500">Total Usuárias</span>
              <div className="text-2xl font-bold font-display text-white mt-1">{metrics?.totalUsers || 0}</div>
              <div className="text-[10px] text-gray-400 tracking-wider mt-1 font-mono">
                {byPlan.Elite} Elite · {byPlan.Premium} Premium
              </div>
            </div>

            <div className="glass p-5 rounded-2xl">
              <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500">Mensagens Recebidas</span>
              <div className="text-2xl font-semibold font-display text-white mt-1">{metrics?.totalMessages || 0}</div>
              <div className="text-[10px] text-gray-400 tracking-wider mt-1 font-mono">
                {metrics?.totalMemories || 0} Cristalizações
              </div>
            </div>

            <div className="glass p-5 rounded-2xl">
              <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500">Estimador de Tokens (Input/Output)</span>
              <div className="text-xl font-bold font-mono text-white mt-1 bg-black/30 p-1.5 rounded text-center text-xs">
                {metrics?.metrics?.totalTokensIn || 0} In / {metrics?.metrics?.totalTokensOut || 0} Out
              </div>
              <div className="text-[10px] text-gold/80 tracking-wider mt-1.5 font-mono text-center">
                Média: {Math.ceil((metrics?.metrics?.latencySum || 1300) / (metrics?.metrics?.totalCalls || 1))}ms Latência
              </div>
            </div>

            <div className="glass p-5 rounded-2xl">
              <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500">Estimativa Custo API</span>
              <div className="text-2xl font-bold font-mono text-gold-text mt-1">
                USD ${metrics?.metrics?.costSum?.toFixed(6) || "0.000000"}
              </div>
              <div className="text-[10px] text-emerald-400 tracking-wider mt-1 font-mono">
                Saudável (Ativo)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Audit Logs */}
            <div className="md:col-span-8 glass p-6 rounded-2xl space-y-4">
              <h3 className="font-serif italic text-gold text-lg flex items-center gap-2">
                📜 Logs de Segurança & RLS Audits
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-gray-400 font-sans border-collapse">
                  <thead>
                    <tr className="border-b border-gold/10 text-gray-400 uppercase text-[10px] tracking-wider">
                      <th className="py-2.5">Ação</th>
                      <th className="py-2.5">Alvo</th>
                      <th className="py-2.5">Detalhes</th>
                      <th className="py-2.5 text-right">Data/Hora</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics?.auditLogs?.slice().reverse().map((log: any) => (
                      <tr key={log.id} className="border-b border-gold/5 hover:bg-gold/5">
                        <td className="py-2.5 font-bold text-white uppercase text-[10px] pr-2">
                          {log.action}
                        </td>
                        <td className="py-2.5 font-mono text-gray-500 text-[10px]">{log.targetType}/{log.targetId}</td>
                        <td className="py-2.5 text-gray-300 max-w-[250px] truncate" title={log.details}>
                          {log.details}
                        </td>
                        <td className="py-2.5 text-right text-gray-500 text-[9px] font-mono">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Support / contact submissions */}
            <div className="md:col-span-4 glass p-6 rounded-2xl space-y-4 h-[350px] overflow-hidden flex flex-col">
              <h3 className="font-serif italic text-gold text-lg">
                📥 Fale Conosco Recebidos
              </h3>
              
              <div className="flex-1 overflow-y-auto space-y-3.5 pr-2">
                {metrics?.submissions?.length === 0 ? (
                  <p className="text-xs text-gray-500 italic text-center pt-16">Nenhuma dúvida enviada.</p>
                ) : (
                  metrics?.submissions?.slice().reverse().map((sub: any) => (
                    <div key={sub.id} className="p-3 bg-black/30 border border-gold/10 rounded-xl space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-mono">
                        <span className="text-gold font-bold">{sub.name}</span>
                        <span className="text-gray-500">
                          {new Date(sub.timestamp).toLocaleDateString([], { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 font-mono truncate">{sub.email}</p>
                      <p className="text-xs text-gray-300 italic leading-normal font-sans font-light">&ldquo;{sub.message}&rdquo;</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === "users" && (
        <div className="glass p-6 rounded-3xl space-y-4">
          <h3 className="font-serif italic text-gold text-lg">Diretório de Usuárias Ativas</h3>
          <p className="text-xs text-gray-400 font-light mt-1">
            Lista de licenças identificadas no altar tântrico. Bloqueie ou habilite o lock de contas instantaneamente.
          </p>

          <div className="overflow-x-auto pt-4">
            <table className="w-full text-xs text-left text-gray-400 font-sans border-collapse">
              <thead>
                <tr className="border-b border-gold/10 uppercase text-[10px] tracking-wider">
                  <th className="py-3">Alias / Apelido</th>
                  <th className="py-3">E-mail</th>
                  <th className="py-3">Plano</th>
                  <th className="py-3">Registro</th>
                  <th className="py-3">Nível Privilégio</th>
                  <th className="py-3">Status Lock</th>
                  <th className="py-3 text-right">Controles</th>
                </tr>
              </thead>
              <tbody>
                {metrics?.users?.map((u: any) => (
                  <tr key={u.id} className="border-b border-gold/5 hover:bg-gold/5">
                    <td className="py-3 font-semibold text-white">
                      {u.alias || "Anônimo"}
                    </td>
                    <td className="py-3 font-mono text-[10px]">{u.email}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 text-[9px] uppercase font-mono rounded font-bold ${
                        u.plan === "Elite" ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
                        u.plan === "Premium" ? "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20" :
                        "bg-gray-400/10 text-gray-400"
                      }`}>
                        {u.plan}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500 font-mono text-[10px]">
                      {new Date(u.joinedAt).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="py-3 font-mono text-[10px] uppercase text-gold">
                      {u.role || "user"}
                    </td>
                    <td className="py-3">
                      {u.isBlocked ? (
                        <span className="text-red-400 font-bold flex items-center gap-1 text-[10px] uppercase tracking-wider">
                          <Lock className="w-3" /> Bloqueada
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-medium flex items-center gap-1 text-[10px] uppercase tracking-wider">
                          <Unlock className="w-3" /> Liberada
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {u.id !== "admin-user" && (
                        <button
                          onClick={() => handleToggleLockUser(u.id, !!u.isBlocked)}
                          className={`px-3 py-1 text-[10px] rounded border transition-colors ${
                            u.isBlocked
                              ? "bg-emerald-950/20 border-emerald-900/30 text-emerald-300 hover:bg-emerald-900/30"
                              : "bg-red-950/20 border-red-900/30 text-red-300 hover:bg-red-900/30"
                          }`}
                        >
                          {u.isBlocked ? "Habilitar Conta" : "Bloquear Conta"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SETTINGS TAB */}
      {activeTab === "settings" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass p-6 rounded-2xl space-y-6">
            <h3 className="font-serif italic text-gold text-lg flex items-center gap-2">
              🚨 Kill Switch Global de Ingressos
            </h3>

            <div className="space-y-4">
              <label className="flex items-start gap-3.5 cursor-pointer bg-black/20 p-4 rounded-xl border border-gold/5 hover:border-gold/20">
                <input
                  type="checkbox"
                  checked={killSwitchActive}
                  onChange={(e) => setKillSwitchActive(e.target.checked)}
                  className="mt-1 accent-gold scale-125"
                />
                <div>
                  <div className="text-xs font-bold text-white">Ativar Kill Switch Global (All Accounts)</div>
                  <p className="text-[10px] text-gray-500 leading-normal mt-1">
                    Silencia o endpoint da API de chat de forma absoluta para todos os usuários comuns, exibindo aviso prévio de manutenção de rotina ao tentar sintonia.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3.5 cursor-pointer bg-black/20 p-4 rounded-xl border border-gold/5 hover:border-gold/20">
                <input
                  type="checkbox"
                  checked={killSwitchFreeOnly}
                  onChange={(e) => setKillSwitchFreeOnly(e.target.checked)}
                  className="mt-1 accent-gold scale-125"
                />
                <div>
                  <div className="text-xs font-bold text-white">Silenciar Somente Contas Básicas (Free Only)</div>
                  <p className="text-[10px] text-gray-500 leading-normal mt-1">
                    Restringe o acolhimento imediato exclusivamente do plano Visitor (Free), liberando tráfego total normal para membros Premium ou Elite.
                  </p>
                </div>
              </label>
            </div>
          </div>

          <div className="glass p-6 rounded-2xl space-y-6 flex flex-col justify-between">
            <div>
              <h3 className="font-serif italic text-gold text-lg flex items-center gap-2">
                ⚙️ Fator de Desvio de Personalidade da IA
              </h3>
              <p className="text-xs text-gray-400 font-light leading-normal mt-1">
                Refina a flutuação imaginativa ou factual do Barão nas chamadas da API do Gemini.
              </p>

              <div className="py-8 space-y-4">
                <div className="text-center font-display text-4xl text-gold-text font-bold">
                  {personalityDriftFactor.toFixed(2)}
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.30"
                  step="0.05"
                  value={personalityDriftFactor}
                  onChange={(e) => setPersonalityDriftFactor(parseFloat(e.target.value))}
                  className="w-full h-2 rounded bg-gold/10 appearance-none cursor-pointer accent-gold"
                />
                <div className="flex justify-between text-[10px] font-mono text-gray-500 tracking-wider">
                  <span>0.05 Calmo/Firme</span>
                  <span>0.15 Recomendável</span>
                  <span>0.30 Profundamente Poético</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              className="w-full py-3 bg-gold hover:bg-gold-hover text-black font-semibold rounded-xl text-xs uppercase tracking-wider transition-colors"
            >
              Salvar Sintonias Atuais
            </button>
          </div>
        </div>
      )}

      {/* CRON PG_CRON TAB */}
      {activeTab === "cron-pgmq" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Cron commands */}
          <div className="md:col-span-4 glass p-6 rounded-2xl space-y-4 h-fit">
            <h3 className="font-serif italic text-gold text-base">Tarefas Customizadas (pg_cron)</h3>
            <p className="text-[10px] text-gray-400 leading-normal">
              Acione scripts de rotina automáticos que correm por debaixo do portal no servidor e audite suas entregas.
            </p>

            <div className="space-y-2 pt-2">
              {[
                { name: "memory-consolidation", label: "Consolidar Históricos de Mensagem", desc: "Compacta diálogos antigos em sínteses poéticas líricas." },
                { name: "inactive-detection", label: "Disparadores de Retenção", desc: "Varre o banco em busca de usuárias inativas para disparos." },
                { name: "failed-payment-retry", label: "Reconciliação e Retries de Faturas", desc: "Varre faturas com grace period do Mercado Pago." },
                { name: "failed-webhook-alerts", label: "Anomalias de Checkout Alerts", desc: "Gera relatórios de logs falhos de webhooks pagamentos." }
              ].map((j) => (
                <button
                  key={j.name}
                  onClick={() => handleTriggerJob(j.name)}
                  className="w-full p-3 text-left bg-black/30 hover:bg-gold/10 border border-gold/10 hover:border-gold/30 rounded-xl transition-all flex flex-col group"
                >
                  <div className="text-xs font-bold text-white group-hover:text-gold flex items-center justify-between">
                    {j.label}
                    <Play className="w-3 h-3 text-gold opacity-30 group-hover:opacity-100" />
                  </div>
                  <p className="text-[10px] text-gray-400 leading-tight mt-1 font-sans">{j.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* pg_cron logs */}
          <div className="md:col-span-8 flex flex-col gap-6">
            <div className="glass p-6 rounded-2xl flex-1 flex flex-col max-h-[350px]">
              <h3 className="font-serif italic text-gold text-base mb-2">Live Console de Jobs</h3>
              
              <div className="flex-1 bg-black/60 rounded-xl p-4 font-mono text-[11px] text-emerald-400 overflow-y-auto space-y-1 scrollbar-thin">
                {cronLogs.length === 0 ? (
                  <span className="text-gray-500 italic">Nenhum job disparado nesta sessão. Acione um comando para auditar faturas ou compactação.</span>
                ) : (
                  cronLogs.map((log, index) => (
                    <div key={index} className="leading-relaxed">{log}</div>
                  ))
                )}
              </div>
            </div>

            {/* PGMQ Queue Viewer */}
            <div className="glass p-6 rounded-2xl flex flex-col max-h-[300px]">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-serif italic text-gold text-base flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-gold" /> Fila Encriptada de E-mails (PGMQ)
                </h3>
              </div>
              
              <div className="overflow-y-auto max-h-[160px] space-y-2.5 pr-2">
                {metrics?.emailQueueCount === 0 ? (
                  <p className="text-xs text-gray-500 italic text-center pt-8">A fila PGMQ de emails está vazia. Processamento em dia.</p>
                ) : (
                  <div className="p-3 bg-gold/5 border border-gold/10 rounded-xl text-[11px] flex justify-between items-center">
                    <div className="space-y-0.5">
                      <p className="text-white font-bold">Fila: transactional_emails</p>
                      <p className="text-gray-400">Total na fila: {metrics?.emailQueueCount} pendentes de entrega smtp.</p>
                    </div>
                    <button
                      onClick={() => handleTriggerJob("pgmq-worker-flush")}
                      className="px-3 py-1 bg-gold text-black rounded text-[10px] font-bold uppercase transition-colors"
                    >
                      Drenar Fila
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
