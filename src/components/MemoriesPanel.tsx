import React, { useState, useEffect } from "react";
import { Search, Brain, Trash2, Calendar, Smile, Shield } from "lucide-react";

interface MemoriesPanelProps {
  token: string;
}

export default function MemoriesPanel({ token }: MemoriesPanelProps) {
  const [memories, setMemories] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMemories();
  }, []);

  const fetchMemories = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/memories", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setMemories(data.memories || []);
      } else {
        setError(data.error || "Erro ao coletar memórias.");
      }
    } catch (err) {
      setError("Falha na ponte de comunicação espiritual.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm("Você tem certeza de que deseja apagar essa memória crystalizada perpetuamente? Esta ação é irreversível sob as diretrizes de privacidade da LGPD.");
    if (!confirmDelete) return;

    try {
      const response = await fetch(`/api/memories/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        setMemories(prev => prev.filter(m => m.id !== id));
      } else {
        alert("Não foi possível excluir.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = memories.filter(m =>
    m.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4 space-y-6 relative z-10 font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gold/10 pb-4">
        <div>
          <h2 className="font-display text-2xl text-gold tracking-widest uppercase flex items-center gap-2">
            <Brain className="w-6 h-6 text-gold animate-pulse" /> Memórias Cristalizadas
          </h2>
          <p className="text-xs text-gray-400 font-light leading-normal mt-1">
            Aqui repousam as chaves afetivas que consolidamos no silêncio da nossa intimidade.
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Buscar nas lembranças..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-black/40 border border-gold/10 rounded-xl text-xs text-white focus:outline-none focus:border-gold/30 placeholder-gray-500"
          />
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
        </div>
      </div>

      <div className="p-4 bg-gold/5 border border-gold/15 rounded-xl flex items-start gap-3">
        <Shield className="w-5 h-5 text-gold shrink-0 mt-0.5" />
        <div className="text-xs text-gray-300 leading-relaxed">
          <strong>Direito de Exclusão Autônoma (LGPD):</strong> Suas memórias moldam o temperamento intelectual do Barão em relação a você. Você tem a liberdade de dissolver qualquer lembrança a qualquer instante. <span className="text-gold">Nota: Mudar sua assinatura para o plano gratuito (Downgrade) provocará o wipe-out de todas as memórias.</span>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-24 text-gray-500 italic text-xs">
          Coletando fragmentos afetivos...
        </div>
      ) : error ? (
        <div className="text-center py-12 text-red-300 bg-red-950/20 border border-red-900/30 rounded-xl max-w-md mx-auto text-xs font-light">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 glass rounded-2xl p-8 space-y-3">
          <span className="text-3xl text-gold/30">📜</span>
          <p className="font-serif italic text-gold text-lg">Suas memórias ainda são névoa...</p>
          <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
            Nenhuma lembrança foi consolidada ou atendeu aos termos de busca. Mantenha diálogos enriquecedores ou complete o Ritual de Entrada emocional para semear as marcas do tempo.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(m => (
            <div
              key={m.id}
              className="glass p-5 rounded-2xl flex flex-col justify-between space-y-4 hover:border-gold/25 transition-all group"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] uppercase font-mono tracking-wider">
                  <span className="px-2 py-0.5 bg-gold/10 text-gold-text rounded border border-gold/10">
                    {m.type}
                  </span>
                  <span className="text-gray-500 flex items-center gap-1">
                    <Smile className="w-3" /> {m.emotion || "Introspectiva"}
                  </span>
                </div>
                
                <p className="text-sm text-gray-200 leading-relaxed italic font-sans font-light">
                  &ldquo;{m.content}&rdquo;
                </p>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-gold/5">
                <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(m.createdAt).toLocaleDateString("pt-BR", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  })}
                </span>

                <button
                  onClick={() => handleDelete(m.id)}
                  title="Esquecer perpetuamente"
                  className="p-1 px-2.5 rounded bg-red-950/20 hover:bg-red-900/40 border border-red-900/30 text-[10px] text-red-300 hover:text-red-200 flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3 h-3 text-red-400" /> Esquecer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
