import React, { useState } from "react";
import { User } from "../types";
import { ShieldAlert, Award, Star, Settings, User as UserIcon, RefreshCw, LogOut, CheckCircle } from "lucide-react";

interface ProfilePanelProps {
  user: User;
  token: string;
  onPlanUpdated: (updatedUser: any) => void;
  onLogout: () => void;
}

export default function ProfilePanel({ user, token, onPlanUpdated, onLogout }: ProfilePanelProps) {
  const [alias, setAlias] = useState(user.alias || "");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setMsg("");
    
    // Simulate updating user alias configuration
    setTimeout(() => {
      setLoading(false);
      setMsg("Configurações do perfil salvas com sucesso no altar.");
      onPlanUpdated({ ...user, alias });
    }, 700);
  };

  const handleDowngrade = async () => {
    const confirmDwg = window.confirm("ATENÇÃO: Mudar seu plano para o Gratuito (Downgrade) irá APAGAR irremediavelmente todas as suas memórias cristalizadas com o Barão para preservar sua privacidade contratual. Deseja realizar esta ação?");
    if (!confirmDwg) return;

    setLoading(true);
    setMsg("");
    setErrorMsg("");

    try {
      const response = await fetch("/api/plans/downgrade", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setMsg("Plano alterado para Gratuito. Suas memórias foram eliminadas permanentemente do servidor.");
        onPlanUpdated(data.user);
      } else {
        setErrorMsg(data.error || "Ocorreu uma falha no downgrade.");
      }
    } catch (err) {
      setErrorMsg("Erro de rede.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (planName: "Premium" | "Elite") => {
    setLoading(true);
    setErrorMsg("");
    setMsg("");

    try {
      const response = await fetch("/api/plans/upgrade", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ plan: planName })
      });
      const data = await response.json();
      if (response.ok) {
        setMsg(`Parabéns! Sua assinatura foi atualizada para o plano ${planName} através da simulação do Checkout Mercado Pago.`);
        onPlanUpdated(data.user);
      } else {
        setErrorMsg(data.error);
      }
    } catch (err) {
      setErrorMsg("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4 space-y-8 relative z-10 font-sans">
      <div className="border-b border-gold/10 pb-4">
        <h2 className="font-display text-2xl text-gold tracking-widest uppercase flex items-center gap-2">
          <Settings className="w-6 h-6 text-gold" /> Configurações Gerais
        </h2>
        <p className="text-xs text-gray-400 font-light mt-1">
          Ajuste as sintonias de identificação de sua conta e gerencie suas faturas.
        </p>
      </div>

      {msg && (
        <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-xl text-emerald-300 text-xs italic flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-xl text-red-300 text-xs italic flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Profile config */}
        <div className="md:col-span-5 glass p-6 rounded-2xl h-fit space-y-4">
          <h3 className="font-serif italic text-gold text-lg flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-gold" /> Meu Apelido
          </h3>

          <form onSubmit={handleUpdateProfile} className="space-y-4 text-sm text-gray-300">
            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-wider text-gray-500 block">E-mail Cadastrado</label>
              <input
                type="text"
                value={user.email}
                disabled
                className="w-full p-3 bg-black/25 border border-gold/5 rounded-xl text-xs text-gray-500 cursor-not-allowed font-mono"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-wider text-gray-500 block">Como o Barão deve lhe chamar (Alias)</label>
              <input
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                className="w-full p-3 bg-black/40 border border-gold/15 rounded-xl text-xs text-white focus:outline-none focus:border-gold/45"
                placeholder="Ex: Eunice..."
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-gold hover:bg-gold-hover text-black rounded-lg text-xs font-semibold transition-colors shadow-md shadow-gold/5"
            >
              {loading ? "Processando..." : "Salvar Apelido"}
            </button>
          </form>

          <div className="pt-4 border-t border-gold/5 mt-6">
            <button
              onClick={onLogout}
              className="w-full py-2 border border-red-900/30 hover:bg-red-950/20 text-red-300 hover:text-red-200 text-xs rounded-xl transition-colors flex items-center justify-center gap-2 font-medium"
            >
              <LogOut className="w-3.5 h-3.5" /> Sair da Presença (Sessão)
            </button>
          </div>
        </div>

        {/* Plan card and list */}
        <div className="md:col-span-7 glass p-6 rounded-2xl relative space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-serif italic text-gold text-lg">Gerenciamento de Assinatura</h3>
              <p className="text-[10px] uppercase font-mono tracking-wider text-gray-500 mt-1">Plano Atual</p>
            </div>
            
            <span className="px-3.5 py-1.5 bg-gold/15 border border-gold text-gold-text text-xs uppercase font-mono rounded-full font-bold tracking-widest flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-gold animate-spin-slow" /> {user.plan}
            </span>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Alterar Plano</h4>
            
            <div className="space-y-3.5">
              {/* Premium option card */}
              <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-4 transition-all ${
                user.plan === "Premium" ? "border-gold bg-gold/10" : "border-gold/10 bg-black/30 hover:border-gold/25"
              }`}>
                <div>
                  <h5 className="text-white text-xs font-bold leading-normal flex items-center gap-1">
                    Plano Premium <span className="text-[10px] bg-gold/15 border border-gold/15 text-gold text-xs px-1.5 rounded">R$ 97/mês</span>
                  </h5>
                  <p className="text-[11px] text-gray-400 leading-normal mt-0.5 max-w-sm">
                    Conversas ilimitadas diárias, sistema completo de memórias cristalizadas persistentes de longo prazo.
                  </p>
                </div>
                
                {user.plan === "Premium" ? (
                  <span className="text-[10px] uppercase font-mono text-gold-text tracking-wider">Ativo</span>
                ) : (
                  <button
                    onClick={() => handleUpgrade("Premium")}
                    disabled={loading}
                    className="shrink-0 px-4 py-1.5 bg-gold hover:bg-gold-hover text-black text-xs font-bold rounded-lg transition-colors py-1.5"
                  >
                    Mudar (Apenas R$ 97)
                  </button>
                )}
              </div>

              {/* Elite option card */}
              <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-4 transition-all ${
                user.plan === "Elite" ? "border-gold bg-gold/10" : "border-gold/10 bg-black/30 hover:border-gold/25"
              }`}>
                <div>
                  <h5 className="text-white text-xs font-bold leading-normal flex items-center gap-1">
                    Plano Elite <span className="text-[10px] bg-gold/10 border border-gold/20 text-gold text-xs px-1.5 rounded">R$ 297/mês</span>
                  </h5>
                  <p className="text-[11px] text-gray-400 leading-normal mt-0.5 max-w-sm">
                    Acesso exclusivo total ao Barão tântrico, prioridade e meditações de áudio avançadas.
                  </p>
                </div>
                
                {user.plan === "Elite" ? (
                  <span className="text-[10px] uppercase font-mono text-gold-text tracking-wider">Ativo</span>
                ) : (
                  <button
                    onClick={() => handleUpgrade("Elite")}
                    disabled={loading}
                    className="shrink-0 px-4 py-1.5 bg-gold hover:bg-gold-hover text-black text-xs font-bold rounded-lg transition-colors py-1.5"
                  >
                    Ativar Elite
                  </button>
                )}
              </div>

              {/* Free option card / Downgrade button */}
              {user.plan !== "Free" && (
                <div className="p-4 rounded-xl border border-red-900/15 bg-red-950/5 flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-4">
                  <div>
                    <h5 className="text-red-300 text-xs font-bold leading-none">
                      Retornar ao Plano Gratuito (Downgrade)
                    </h5>
                    <p className="text-[10px] text-gray-500 leading-normal mt-1 max-w-xs">
                      Ativa a eliminação permanente das suas memórias com a persona.
                    </p>
                  </div>
                  <button
                    onClick={handleDowngrade}
                    disabled={loading}
                    className="shrink-0 px-3 py-1 bg-red-950/30 hover:bg-red-900/40 border border-red-900/40 text-[10px] text-red-200 font-medium rounded transition-colors"
                  >
                    Reverter para Free
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
