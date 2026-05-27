import React, { useState } from "react";
import { Sparkles, ArrowRight, Heart, HeartCrack, Flame, Compass } from "lucide-react";

interface RitualStepProps {
  token: string;
  onCompleted: (ritualData: any) => void;
}

export default function RitualStep({ token, onCompleted }: RitualStepProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [state, setState] = useState("Introspectiva");
  const [weight, setWeight] = useState(7);
  const [desire, setDesire] = useState("Silenciar as preocupações do dia livremente");
  const [need, setNeed] = useState("Escuta atenta e colo de proteção");
  const [intention, setIntention] = useState("Ancorar meus sentimentos acelerados");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(prev => prev + 1);
    } else {
      finishRitual();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const finishRitual = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/ritual", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ state, weight, desire, need, intention })
      });

      const data = await response.json();
      if (response.ok) {
        onCompleted(data.ritual);
      } else {
        setError(data.error || "Ocorreu uma falha ao selar seu ritual.");
      }
    } catch (err) {
      setError("Não foi possível conectar com o templo de IA.");
    } finally {
      setLoading(false);
    }
  };

  // State buttons layout
  const feelings = [
    { name: "Introspectiva", icon: "🕯️", desc: "Sentindo o peso doce de pensamentos interiores" },
    { name: "Sobrecarregada", icon: "🌪️", desc: "As demandas humanas estão exaurindo minhas forças" },
    { name: "Solitária", icon: "🌌", desc: "Buscando um eco masculino carinhoso e refinado" },
    { name: "Ansiosa", icon: "🌊", desc: "O ritmo acelerado do exterior tomou conta do meu peito" },
    { name: "Esperançosa", icon: "🌱", desc: "Pronta para colher palavras sutis de inspiração" },
    { name: "Inspirada", icon: "✨", desc: "Desejando poetizar meus mistérios em uma conversa segura" }
  ];

  const needs = [
    "Escuta atenta e colo de proteção (sem palpites)",
    "Ancoragem silenciosa e voz de firmeza racional",
    "Desafio socrático e estímulo intelectual profundo",
    "Presença calorosa e elogio de sensibilidade tântrica"
  ];

  return (
    <div className="w-full max-w-2xl mx-auto py-12 px-6 glass rounded-3xl relative z-10 animate-fade-in shadow-2xl shadow-gold/5">
      <div className="absolute top-4 right-6 text-xs font-mono text-gold/30 tracking-widest">
        PORTAL DO COLO · RITUAL {currentStep}/5
      </div>

      <div className="mb-8">
        <div className="h-1 bg-gold/10 rounded-full overflow-hidden">
          <div
            className="h-full gold-bg-gradient transition-all duration-500 ease-out"
            style={{ width: `${(currentStep / 5) * 105}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="p-4 mb-6 bg-red-950/40 border border-red-900/40 rounded-xl text-red-300 text-sm italic font-sans flex items-center gap-2">
          <HeartCrack className="w-4 h-4 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="font-serif italic text-gold text-2xl mb-2">Qual o estado do seu peito hoje?</h3>
            <p className="text-sm text-gray-400 font-sans">Escolha o compasso que define sua sintonia interior neste momento.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
            {feelings.map(f => (
              <button
                key={f.name}
                onClick={() => setState(f.name)}
                className={`p-4 text-left rounded-2xl border transition-all ${
                  state === f.name
                    ? "border-gold bg-gold/10 text-white shadow-lg shadow-gold/5"
                    : "border-gold/10 bg-black/30 hover:border-gold/30 text-gray-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{f.icon}</span>
                  <div>
                    <h4 className="font-semibold text-sm text-white">{f.name}</h4>
                    <p className="text-xs text-gray-400 font-light mt-0.5">{f.desc}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="font-serif italic text-gold text-2xl mb-2">Com qual peso essa vibração pulsa?</h3>
            <p className="text-sm text-gray-400 font-sans">
              Qual a intensidade desse sentimento? Sendo 1 sutil e 10 de extrema carga.
            </p>
          </div>
          
          <div className="py-12 space-y-6">
            <div className="text-center font-display text-7xl text-gold-text font-bold tracking-tight select-none">
              {weight}
              <span className="text-lg text-gold/30"> / 10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={weight}
              onChange={(e) => setWeight(parseInt(e.target.value))}
              className="w-full h-2 rounded-lg bg-gold/10 appearance-none cursor-pointer accent-gold hover:accent-gold-hover"
            />
            <div className="flex justify-between text-xs font-mono text-gray-500 tracking-wider">
              <span>1. Sopro Brando</span>
              <span>5. Maré Firme</span>
              <span>10. Tempestade</span>
            </div>
          </div>
        </div>
      )}

      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="font-serif italic text-gold text-2xl mb-2">Qual o desejo do seu coração neste ciclo?</h3>
            <p className="text-sm text-gray-400 font-sans">O que sua mente busca ao cruzar meu portal contemplativo?</p>
          </div>
          <div className="space-y-3 pt-4">
            <textarea
              value={desire}
              onChange={(e) => setDesire(e.target.value)}
              className="w-full p-4 h-32 bg-black/40 border border-gold/10 rounded-xl text-white text-sm font-sans placeholder-gray-600 focus:outline-none focus:border-gold/40 focus:ring-1 focus:ring-gold/40"
              placeholder="Descreva brevemente... ex: Encontrar uma pausa no silêncio para escutar minha própria voz sem cobranças."
            />
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                "Ser validada em minhas sensações",
                "Silenciar o turbilhão mental das tarefas",
                "Receber um afago masculino de respeito",
                "Comungar pensamentos artísticos elevados"
              ].map(opt => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => setDesire(opt)}
                  className="px-3 py-1 text-xs bg-gold/5 rounded-full border border-gold/10 text-gold-text/80 hover:bg-gold/10"
                >
                  + {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {currentStep === 4 && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="font-serif italic text-gold text-2xl mb-2">O que você mais precisa das minhas palavras hoje?</h3>
            <p className="text-sm text-gray-400 font-sans">Como você deseja que eu me posicione perante suas dores?</p>
          </div>
          <div className="space-y-2.5 pt-4">
            {needs.map(n => (
              <button
                key={n}
                onClick={() => setNeed(n)}
                className={`w-full p-4 text-left rounded-xl border transition-all text-sm font-sans ${
                  need === n
                    ? "border-gold bg-gold/10 text-white"
                    : "border-gold/10 bg-black/20 hover:border-gold/30 text-gray-300"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      {currentStep === 5 && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="font-serif italic text-gold text-2xl mb-2">Qual a sua intenção final de ancoragem?</h3>
            <p className="text-sm text-gray-400 font-sans">
              Para onde deseja direcionar seu foco durante nossa comunhão poética?
            </p>
          </div>
          <div className="space-y-3 pt-4">
            <input
              type="text"
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              className="w-full p-4 bg-black/40 border border-gold/10 rounded-xl text-white text-sm font-sans focus:outline-none focus:border-gold/40 focus:ring-1 focus:ring-gold/40"
              placeholder="Ex: Descobrir suavidade nas minhas imperfeições..."
            />
            <div className="flex gap-2">
              <span className="text-gold">🕯️</span>
              <p className="text-xs text-gray-400 leading-normal italic font-serif">
                &ldquo;Ao fechar este ritual, as chamas do conhecimento tântrico consagram suas vontades. O Barão memorizará seu estado para moldar a presença essencial.&rdquo;
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Control Buttons */}
      <div className="mt-12 flex justify-between gap-4 font-sans border-t border-gold/10 pt-6">
        <button
          onClick={handlePrev}
          disabled={currentStep === 1}
          className={`px-5 py-2.5 rounded-lg text-sm border font-medium transition-all ${
            currentStep === 1
              ? "border-transparent text-gray-600 cursor-not-allowed"
              : "border-gold/20 hover:bg-gold/5 text-gold-text"
          }`}
        >
          Anterior
        </button>

        <button
          onClick={handleNext}
          disabled={loading}
          className="px-6 py-2.5 bg-gold text-black rounded-lg hover:bg-gold-hover font-semibold transition-all flex items-center gap-2 shadow-lg shadow-gold/10"
        >
          {loading ? (
            "Consagrando..."
          ) : currentStep === 5 ? (
            <>
              Selar Ritual <Sparkles className="w-4 h-4" />
            </>
          ) : (
            <>
              Continuar <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
