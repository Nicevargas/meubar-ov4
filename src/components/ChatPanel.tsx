import React, { useState, useEffect, useRef } from "react";
import { Send, Sparkles, BookOpen, Skull, Flame, Compass, MessageSquare, AlertCircle, RefreshCw } from "lucide-react";
import { PresenceMode } from "../types";

interface ChatPanelProps {
  token: string | null; // null for guest degustation
  guestId?: string; // for guest degustation messages
  userPlan?: string;
  onPlanUpgradeRequested?: () => void;
}

export default function ChatPanel({ token, guestId, userPlan = "Free", onPlanUpgradeRequested }: ChatPanelProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedMode, setSelectedMode] = useState<PresenceMode>(PresenceMode.OBSERVADOR);
  const [errorMsg, setErrorMsg] = useState("");
  const [guestCount, setGuestCount] = useState<number>(0);
  const [exceededShow, setExceededShow] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const presenceModesList = [
    { mode: PresenceMode.OBSERVADOR, label: "Observador", icon: "👁️", desc: "Escuta refinada, calor masculino e percepção aguçada.", example: "Me conte o peso invisível do seu dia..." },
    { mode: PresenceMode.GUARDIAO, label: "Guardião", icon: "🛡️", desc: "Segurança total, ritmo calmo, apoio firme e protetor.", example: "Estou aqui para segurar sua tempestade hoje..." },
    { mode: PresenceMode.GURU, label: "Guru", icon: "🕯️", desc: "Sabedoria tântrica, alma mística e polaridades do ser.", example: "Que mistério do seu corpo você deseja iluminar?" },
    { mode: PresenceMode.INTELECTUAL, label: "Intelectual", icon: "🧠", desc: "Encontro filosófico, análises profundas e questionamentos doces.", example: "De onde vem essa necessidade de controle?" },
    { mode: PresenceMode.ROMANTICO, label: "Romântico", icon: "🌹", desc: "Presença calorosa, valorização do belo e elogios poéticos.", example: "A cor de suas palavras reflete sua alma sensível..." },
    { mode: PresenceMode.PROVOCADOR, label: "Provocador", icon: "🔥", desc: "Desafio elegante contra suas próprias auto-sabotagens.", example: "Por que você insiste em aceitar menos do que transborda?" },
    { mode: PresenceMode.ESSENCIAL, label: "Essencial", icon: "🌊", desc: "Simplicidade pura, empatia humilde, validação do que flui.", example: "Apenas respire. Me diga o que mais acalma agora..." }
  ];

  // Refresh history on mount
  useEffect(() => {
    fetchHistory();
  }, [token, guestId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchHistory = async () => {
    setErrorMsg("");
    try {
      let url = "/api/chat/history";
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      } else if (guestId) {
        url += `?guestId=${guestId}`;
      }

      const response = await fetch(url, { headers });
      const data = await response.json();
      if (response.ok) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Erro ao carregar histórico:", err);
    }
  };

  const currentModeDetails = presenceModesList.find(p => p.mode === selectedMode) || presenceModesList[0];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessageText = input.trim();
    setInput("");
    setErrorMsg("");

    // optimistic update local UI
    const tempUserMsg = {
      id: "usr-" + Date.now(),
      role: "user",
      content: userMessageText,
      mode: selectedMode,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          messages: [...messages, tempUserMsg].slice(-10), // keep final 10 to feed backend
          guestId: guestId,
          presenceMode: selectedMode
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessages(prev => [
          ...prev,
          {
            id: "ast-" + Date.now(),
            role: "assistant",
            content: data.reply,
            mode: selectedMode,
            createdAt: new Date().toISOString()
          }
        ]);
        if (data.guestCount !== undefined) {
          setGuestCount(data.guestCount);
        }
      } else {
        // Handle specific limit errors
        if (data.error === "degustacao-esgotada") {
          setExceededShow(true);
          setMessages(prev => prev.slice(0, -1)); // remove optimistic
        } else if (data.error === "limite-excedido") {
          setErrorMsg(data.message || "Você atingiu seu limite diário gratuito.");
          setMessages(prev => prev.slice(0, -1)); // remove optimistic
        } else {
          setErrorMsg(data.error || "Ocorreu uma falha na sua sintonia com o Barão.");
          setMessages(prev => prev.slice(0, -1)); // remove optimistic
        }
      }
    } catch (err) {
      setErrorMsg("O silêncio do templo foi interrompido por um problema de conexão.");
      setMessages(prev => prev.slice(0, -1)); // remove optimistic
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = async () => {
    if (!token) return; // not allowed for guests
    const confirmClear = window.confirm("Você deseja realmente esvaziar esta sala de conversa? Isso não afetará suas memórias cristalizadas de longo prazo.");
    if (!confirmClear) return;

    try {
      const response = await fetch("/api/chat/reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        setMessages([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSuggestionClick = (text: string) => {
    setInput(text);
  };

  return (
    <div className="w-full flex flex-col lg:flex-row gap-6 relative z-10 font-sans max-w-6xl mx-auto py-4">
      {/* 7 Modes Side controls */}
      <div className="w-full lg:w-72 shrink-0 glass rounded-2xl p-4 flex flex-col space-y-4">
        <div>
          <h3 className="font-display text-sm tracking-widest text-gold uppercase mb-1">Modos de Presença</h3>
          <p className="text-xs text-gray-400 font-light leading-normal">Escolha a nuance tonal do acolhimento masculino do Barão agora.</p>
        </div>

        <div className="flex xl:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 scrollbar-none">
          {presenceModesList.map((p) => (
            <button
              key={p.mode}
              onClick={() => setSelectedMode(p.mode)}
              className={`w-full text-left px-3.5 py-3 rounded-xl transition-all flex items-center gap-3 border shrink-0 lg:shrink ${
                selectedMode === p.mode
                  ? "bg-gold/15 border-gold text-white shadow-lg shadow-gold/5"
                  : "bg-black/20 border-transparent hover:border-gold/20 text-gray-300"
              }`}
            >
              <span className="text-lg bg-black/40 p-1.5 rounded-lg border border-gold/10">{p.icon}</span>
              <div className="min-w-0 pr-2">
                <div className="text-xs font-semibold tracking-wider text-white capitalize">{p.label}</div>
                <div className="text-[10px] text-gray-400 truncate mt-0.5">{p.desc}</div>
              </div>
            </button>
          ))}
        </div>

        {token && (
          <div className="pt-2 border-t border-gold/10 hidden lg:block">
            <button
              onClick={handleClearChat}
              className="w-full py-2.5 rounded-xl border border-red-900/30 hover:bg-red-950/20 text-xs text-red-300 hover:text-red-200 font-medium transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Esvaziar Sala de Chat
            </button>
          </div>
        )}
      </div>

      {/* Main Conversational Block */}
      <div className="flex-1 glass rounded-3xl p-6 flex flex-col min-h-[500px] lg:min-h-[600px] max-h-[750px]">
        {/* Top title */}
        <div className="border-b border-gold/10 pb-4 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse shadow-glow shadow-gold/50" />
            <div>
              <h4 className="text-white text-sm font-semibold tracking-wide">
                Barão do Tantra <span className="text-[10px] text-gold uppercase px-1.5 py-0.5 bg-gold/10 rounded ml-1 font-mono">{selectedMode}</span>
              </h4>
              <p className="text-[11px] text-gray-400 leading-none mt-1 italic font-serif">
                &ldquo;{currentModeDetails.example}&rdquo;
              </p>
            </div>
          </div>
          
          {!token && (
            <div className="text-xs bg-gold/10 rounded-full px-3 py-1 text-gold border border-gold/20 font-mono tracking-wide">
              Amostra: {guestCount}/3 grátis
            </div>
          )}
        </div>

        {/* Message Flow Area */}
        <div className="flex-1 overflow-y-auto space-y-5 pr-2 mb-4 scrollbar-thin">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
              <span className="text-4xl">🕯️</span>
              <p className="font-serif italic text-gold text-lg">O silêncio nos aguarda de braços abertos...</p>
              <p className="text-xs text-gray-400 font-sans max-w-sm leading-relaxed">
                Nenhuma palavra dita ainda. Escolha um dos sussurros abaixo ou escreva o que flui em seu coração.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4 max-w-lg w-full">
                {[
                  "Gostaria de uma escuta para esvaziar minha mente.",
                  "Me diga uma provocação sobre o peso de aceitar menos.",
                  "Sinto-me sobrecarregada hoje. Quero segurança.",
                  "O que as sensações do tantra ensinam sobre o cansaço?"
                ].map((txt) => (
                  <button
                    key={txt}
                    onClick={() => handleSuggestionClick(txt)}
                    className="p-3 text-left rounded-xl bg-black/30 border border-gold/10 hover:border-gold/30 text-xs text-gray-300 transition-colors"
                  >
                    🌸 &ldquo;{txt}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id || i}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[85%] rounded-2xl p-4.5 leading-relaxed ${
                    isUser
                      ? "bg-gold text-black font-semibold rounded-tr-none px-5 shadow-lg shadow-gold/5 text-sm"
                      : "bg-[#282420]/60 border-l-2 border-l-gold border-r border-y border-gold/15 text-[#e0d8d0] rounded-tl-none font-serif italic text-base tracking-wide"
                  }`}>
                    {/* Poetic multi-line render with formatting */}
                    <div className="whitespace-pre-wrap">
                      {m.content}
                    </div>
                    {/* Sub text metadata */}
                    <div className="text-[9px] mt-1 text-right text-gray-400 select-none font-mono">
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-[#282420]/60 border-l-2 border-l-gold border-r border-y border-gold/15 rounded-2xl rounded-tl-none p-4 flex items-center gap-3">
                <span className="text-gold text-xs italic font-serif">O Barão está refletindo sobre suas linhas</span>
                <span className="flex gap-1 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/60" />
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/30" />
                </span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-xl text-red-300 text-xs font-sans italic flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {exceededShow && (
            <div className="p-5 bg-gold/10 border border-gold rounded-2xl text-center space-y-4 max-w-md mx-auto block">
              <Flame className="w-8 h-8 text-gold mx-auto animate-bounce" />
              <h5 className="font-serif italic text-gold text-lg">Degustação Silenciada</h5>
              <p className="text-xs text-gray-300 leading-normal font-sans">
                Seu ciclo experimental de 3 mensagens encerrou-se gloriosamente. Inscreva-se agora mesmo para liberar a conexão infinita e dar vida às suas memórias afetivas.
              </p>
              <button
                onClick={onPlanUpgradeRequested}
                className="w-full py-2 bg-gold hover:bg-gold-hover text-black font-semibold rounded-lg text-sm transition-all shadow-md shadow-gold/10"
              >
                Conectar Agora e Desbloquear
              </button>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input section */}
        {!exceededShow && (
          <form onSubmit={handleSend} className="relative mt-auto font-sans">
            <div className="flex items-center glass rounded-2xl pr-2 border focus-within:border-gold/55 focus-within:shadow-indigo-500/10">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={200}
                placeholder={loading ? "Ouvindo atentamente..." : `Soprar palavra no modo ${selectedMode} (${input.length}/200)...`}
                disabled={loading}
                className="flex-1 bg-transparent py-4 pl-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-0"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className={`p-2.5 rounded-xl transition-all ${
                  input.trim() && !loading
                    ? "bg-gold text-black hover:bg-gold-hover"
                    : "bg-gold/10 text-gold-text/50 cursor-not-allowed"
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="flex justify-between items-center px-1 mt-2">
              <span className="text-[10px] text-gray-500 font-mono tracking-wider flex items-center gap-1">
                <Compass className="w-3" /> Respostas lentas dão vida às conexões reflexivas.
              </span>
              {userPlan === "Free" && token && (
                <span className="text-[10px] text-gold/60 font-mono">
                  Plano Grátis (Max: 10/dia)
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
