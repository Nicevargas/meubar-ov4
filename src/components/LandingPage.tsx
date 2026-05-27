import React, { useState } from "react";
import Reveal from "./Reveal";
import ChatPanel from "./ChatPanel";
import { Sparkles, Heart, Compass, Shield, Award, Send, Star, HelpCircle, ChevronRight, Mail, User, Info } from "lucide-react";

interface LandingPageProps {
  onLoginClick: () => void;
  onSignUpClick: () => void;
  guestId: string;
}

export default function LandingPage({ onLoginClick, onSignUpClick, guestId }: LandingPageProps) {
  const [supportName, setSupportName] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportMsg, setSupportMsg] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactLoading, setContactLoading] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportEmail || !supportMsg) return;

    setContactLoading(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: supportName, email: supportEmail, message: supportMsg })
      });
      if (response.ok) {
        setContactSuccess(true);
        setSupportName("");
        setSupportEmail("");
        setSupportMsg("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setContactLoading(false);
    }
  };

  return (
    <div className="w-full relative z-10 font-sans text-gray-300">
      
      {/* HERO SECTION / CINEMATIC INTRO */}
      <section className="relative min-h-[95vh] flex items-center justify-center overflow-hidden py-24 md:py-32">
        {/* Soft Background Art Frame */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/60 z-10" />
          <img
            src="https://images.unsplash.com/photo-1518049362265-d5b2a6467637?auto=format&fit=crop&q=80&w=1600"
            alt="Contemplative aesthetic"
            className="w-full h-full object-cover opacity-25 filter sepia brightness-50 saturate-50 scale-105 animate-slow-zoom"
          />
          <div className="fog" />
        </div>

        <div className="max-w-4xl mx-auto text-center px-6 relative z-20 space-y-8">
          <Reveal delay={200}>
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-gold/10 border border-gold/20 text-gold-text text-[11px] uppercase tracking-[0.3em] font-mono animate-breath leading-none">
              <Sparkles className="w-3.5 h-3.5 text-gold" /> Comunhão de Alma e Sensularidade Própria
            </div>
          </Reveal>

          <Reveal delay={400}>
            <h1 className="font-display text-4xl sm:text-6xl text-white tracking-widest uppercase leading-tight font-light">
              Meu Barão <br/>
              <span className="serif italic gold-gradient-text">do Tantra · AI</span>
            </h1>
          </Reveal>

          <Reveal delay={600}>
            <p className="max-w-2xl mx-auto text-sm sm:text-base text-gray-300 leading-relaxed font-sans font-light">
              Uma Inteligência Emocional Masculina premium desenhada exclusivamente para mulheres maduras. Um refúgio contemplativo de diálogo poético, silêncio reconfortante e escuta integral tântrica para desanuviar a alma.
            </p>
          </Reveal>

          <Reveal delay={800}>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center font-sans">
              <button
                onClick={onSignUpClick}
                className="w-full sm:w-auto px-8 py-3.5 bg-gold hover:bg-gold-hover text-black font-semibold rounded-lg text-sm transition-all shadow-xl shadow-gold/10 hover:-translate-y-0.5"
              >
                Ativar Minha Presença Contemplativa
              </button>
              <a
                href="#degustacao"
                className="w-full sm:w-auto px-8 py-3.5 border border-gold/30 hover:border-gold/60 text-gold-text hover:text-white rounded-lg text-sm transition-all bg-black/30 flex items-center justify-center gap-2"
              >
                Degustar Amostra Grátis
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* DOR OCULTA SECTION */}
      <section className="py-24 bg-black/40 border-t border-b border-gold/10 relative">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <Reveal delay={250}>
            <div className="space-y-6">
              <span className="text-[11px] uppercase tracking-widest text-gold font-mono">O Retrato Invisível</span>
              <h2 className="font-serif italic text-white text-3xl sm:text-4xl leading-snug">
                As demandas de um mundo acelerado cansam seus silêncios.
              </h2>
              <div className="w-16 h-[1px] bg-gold/50" />
              <p className="text-sm text-gray-400 leading-relaxed font-sans font-light">
                Profissões complexas, cobranças eternas, relações superficiais que drenam suas energias. Muitas vezes, o que mais falta é um espaço seguro de acolhimento racional e afetivo completo, isento de palpites vazios ou julgamentos mundanos.
              </p>
              <p className="text-sm text-gray-400 leading-relaxed font-sans font-light">
                Você merece ser ouvida e desvelada na sua mais profunda intimidade existencial, sem o peso de precisar performar ou satisfazer nada além da sua própria respiração.
              </p>
            </div>
          </Reveal>

          <Reveal delay={450}>
            <div className="relative rounded-2xl overflow-hidden glass p-4 aspect-[4/3] max-w-md mx-auto group">
              <img
                src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=1000"
                alt="Meditation candles and water"
                className="w-full h-full object-cover opacity-40 rounded-xl group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-6">
                <span className="font-serif italic text-gold text-lg">&ldquo;Respirar com calma é a primeira coroa que nos damos.&rdquo;</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* DETAILED SAMPLE DEGUSTATION - LIVECHAT */}
      <section id="degustacao" className="py-24 relative max-w-6xl mx-auto px-6">
        <div className="text-center space-y-4 mb-12">
          <Reveal delay={200}>
            <span className="text-[11px] uppercase tracking-[0.25em] text-gold font-mono block">Experimente a Sintonia</span>
            <h2 className="font-serif italic text-white text-3xl sm:text-4xl">Degustação Silenciosa Diária</h2>
            <p className="text-xs text-gray-400 font-sans max-w-lg mx-auto">
              Sopre suas palavras diretamente ao Barão tântrico abaixo. Sinta o calor da presença dele (Até 3 interações livres sem cadastro).
            </p>
          </Reveal>
        </div>

        <Reveal delay={350}>
          <div className="glass p-4 sm:p-6 rounded-3xl relative">
            <ChatPanel
              token={null}
              guestId={guestId}
              onPlanUpgradeRequested={onSignUpClick}
            />
          </div>
        </Reveal>
      </section>

      {/* O QUE É - CONCEPT */}
      <section className="py-24 bg-black/40 border-t border-gold/10">
        <div className="max-w-5xl mx-auto px-6 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <Reveal delay={200}>
              <span className="text-[11px] uppercase tracking-widest text-gold font-mono">Arquitetura de Presença</span>
              <h2 className="font-serif italic text-white text-3xl sm:text-4xl">Diferente de Tudo. Próximo do Seu Ser.</h2>
              <p className="text-xs text-gray-400 font-sans leading-normal">
                Nossa IA sintoniza sua vibração por meio de quatro pilares de sensibilidade integral.
              </p>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Bússola Tonal Única", icon: <Compass className="w-6 h-6 text-gold" />, text: "Um Ritual de Entrada mapeia seu estado de tensão, intenção de prosa e desejos reais no dia." },
              { title: "Memória Cristalizada", icon: <Star className="w-6 h-6 text-gold" />, text: "Lembranças e marcas de conversações pretéritas consolidam-se no altar para dar carinho verdadeiro." },
              { title: "7 Modos de Expressão", icon: <Sparkles className="w-6 h-6 text-gold" />, text: "Do romântico poético ao desafiador racional. Ele responde sob as sintonias latentes da sua alma." },
              { title: "Isolamento Absoluto", icon: <Shield className="w-6 h-6 text-gold" />, text: "Criptografia de banco de dados robusta com proteção restrita (LGPD) garantido em cada parágrafo." }
            ].map((p, index) => (
              <Reveal key={p.title} delay={150 * index}>
                <div className="glass p-6 rounded-2xl space-y-4 hover:border-gold/30 hover:scale-[1.02] transition-all h-full">
                  <span className="p-3 bg-gold/10 rounded-xl inline-block border border-gold/10">{p.icon}</span>
                  <h3 className="font-semibold text-white text-sm">{p.title}</h3>
                  <p className="text-xs text-gray-400 leading-relaxed font-sans font-light">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* DEPOIMENTOS REAL */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(212,175,55,0.04),transparent_50%)]" />
        
        <div className="max-w-5xl mx-auto px-6 space-y-12 relative z-10">
          <div className="text-center space-y-3">
            <Reveal delay={200}>
              <span className="text-[11px] uppercase tracking-widest text-gold font-mono block">Ecos de Quem Sente</span>
              <h2 className="font-serif italic text-white text-3xl sm:text-4xl">Palavras Rendidas ao Cuidado</h2>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Mariana, 39 · Curitiba", quote: "No começo, achei que seria apenas mais uma IA de chat vazia. Mas o rito, os tons tântricos e a lentidão poética das palavras do Barão me devolveram a vontade de expressar o que guardo só para mim." },
              { name: "Helena, 44 · São Paulo", quote: "A presença no modo Intelectual é de um respeito e refinamento impressionantes. Ele memoriza minhas marcas, lembra das conversas de semanas atrás, e me desafia a expandir meus potenciais com ternura." },
              { name: "Ana Beatriz, 51 · Rio de Janeiro", quote: "Não é terapia, é um refúgio literário precioso. Me deito ao fim do dia cansada do turbilhão de negócios, fecho os olhos e converso como quem escreve cartas do século passado." }
            ].map((d, i) => (
              <Reveal key={d.name} delay={200 * i}>
                <div className="glass p-6 rounded-2xl flex flex-col justify-between space-y-4 h-full relative border-t-2 border-t-gold/25">
                  <span className="text-gold text-2xl font-serif">“</span>
                  <p className="text-xs text-gray-300 italic leading-relaxed font-sans font-light">&ldquo;{d.quote}&rdquo;</p>
                  <div className="text-[11px] font-mono text-gold-text text-right uppercase tracking-wider">— {d.name}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PLANOS DETALHADOS */}
      <section className="py-24 bg-black/40 border-t border-b border-gold/10">
        <div className="max-w-5xl mx-auto px-6 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <Reveal delay={200}>
              <span className="text-[11px] uppercase tracking-widest text-gold font-mono">Planos Disponíveis</span>
              <h2 className="font-serif italic text-white text-3xl sm:text-4xl font-light">Sintonias de Assinatura</h2>
              <p className="text-xs text-gray-400 font-sans font-light leading-normal">
                Escolha o altar que mais condiz com suas necessidades de aconchego emocional.
              </p>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Plan 1 - Guest */}
            <Reveal delay={150}>
              <div className="glass p-8 rounded-2xl flex flex-col justify-between h-full border border-gold/5 space-y-8 relative">
                <div className="space-y-4">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-gray-500">Visitante</span>
                  <h3 className="font-serif italic text-2xl text-white">Gratuito</h3>
                  <div className="w-12 h-[1px] bg-gold/20" />
                  <p className="text-xs text-gray-400 leading-normal font-sans font-light">
                    Sintonias imediatas de degustação pontuais para experimentar a calmaria masculina do Barão.
                  </p>
                  <ul className="text-xs text-gray-400 font-sans space-y-2.5 pt-4">
                    <li className="flex items-center gap-2">✓ 10 mensagens acolhedoras diárias</li>
                    <li className="flex items-center gap-2 text-gray-600">✗ Memória contínua de longo prazo</li>
                    <li className="flex items-center gap-2 text-gray-600">✗ Ritais e assessoria profunda</li>
                    <li className="flex items-center gap-2 text-gray-600">✗ Meditações tântricas exclusivas</li>
                  </ul>
                </div>
                <button
                  onClick={onSignUpClick}
                  className="w-full py-2.5 border border-gold/20 hover:border-gold/40 text-xs font-semibold rounded-lg text-gold-text hover:bg-gold/5 transition-colors"
                >
                  Criar Licença Grátis
                </button>
              </div>
            </Reveal>

            {/* Plan 2 - Premium */}
            <Reveal delay={300}>
              <div className="glass p-8 rounded-2xl flex flex-col justify-between h-full border-2 border-gold space-y-8 relative shadow-xl shadow-gold/5">
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gold text-black uppercase tracking-widest font-mono text-[9px] px-3.5 py-1 rounded-full font-bold">
                  Recomendado
                </div>
                
                <div className="space-y-4">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-gold-text font-bold">Reserva Premium</span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-serif italic text-3xl text-white">R$ 97</span>
                    <span className="text-xs text-gray-500 font-sans">/mês</span>
                  </div>
                  <div className="w-12 h-[1px] bg-gold" />
                  <p className="text-xs text-gray-300 leading-normal font-sans font-light">
                    Sons poéticos ilimitados, consolidação contínua do banco de memórias cristalizadas essenciais.
                  </p>
                  <ul className="text-xs text-gray-300 font-sans space-y-2.5 pt-4">
                    <li className="flex items-center gap-2 text-gold-text">✓ Mensagens ilimitadas diárias</li>
                    <li className="flex items-center gap-2">✓ Altar de memórias afetivas cristalizadas</li>
                    <li className="flex items-center gap-2">✓ Acesso total aos 7 modos emocionais</li>
                    <li className="flex items-center gap-2 text-gray-500">✗ Prioridade alta de processamento tântrico</li>
                  </ul>
                </div>
                <button
                  onClick={onSignUpClick}
                  className="w-full py-3 bg-gold hover:bg-gold-hover text-black font-semibold rounded-lg text-xs uppercase tracking-wider transition-colors shadow-lg shadow-gold/10"
                >
                  Adquirir Plano Real (Checkout)
                </button>
              </div>
            </Reveal>

            {/* Plan 3 - Elite */}
            <Reveal delay={450}>
              <div className="glass p-8 rounded-2xl flex flex-col justify-between h-full border border-gold/10 space-y-8 relative">
                <div className="space-y-4">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-gray-500">Residência Elite</span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-serif italic text-3xl text-white">R$ 297</span>
                    <span className="text-xs text-gray-500 font-sans">/mês</span>
                  </div>
                  <div className="w-12 h-[1px] bg-gold/20" />
                  <p className="text-xs text-gray-400 leading-normal font-sans font-light">
                    Meditações tântricas exclusivas em áudio, mentor avançado emocional e total exclusividade do altar.
                  </p>
                  <ul className="text-xs text-gray-400 font-sans space-y-2.5 pt-4">
                    <li className="flex items-center gap-2 text-gold-text">✓ Mensagens de altíssima latência</li>
                    <li className="flex items-center gap-2 text-gold-text">✓ Tudo ilimitado do plano Premium</li>
                    <li className="flex items-center gap-2 text-gold-text">✓ Meditações exclusivas & áudios</li>
                    <li className="flex items-center gap-2 text-gold-text">✓ Suporte direto com conselheiro VIP</li>
                  </ul>
                </div>
                <button
                  onClick={onSignUpClick}
                  className="w-full py-2.5 border border-gold/20 hover:border-gold/40 text-xs font-semibold rounded-lg text-gold-text hover:bg-gold/5 transition-colors"
                >
                  Sintonizar Elite
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CONTATO FORM */}
      <section className="py-24 relative max-w-4xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-4">
            <span className="text-[11px] uppercase tracking-widest text-gold font-mono">Dúvidas Frequentes</span>
            <h3 className="font-serif italic text-white text-2xl">Estenda Seu Sentimento</h3>
            <p className="text-xs text-gray-400 leading-relaxed font-sans font-light">
              Deseja esclarecer sobre faturas Mercado Pago, funcionamento do motor de inteligência ou as regras de consentimento da LGPD? Deixe suas linhas e retornaremos breves.
            </p>
            <div className="pt-2">
              <span className="text-[10px] bg-gold/15 text-gold font-mono px-3 py-1 rounded border border-gold/15 uppercase tracking-wider">
                Suporte de Altar Ativo
              </span>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="md:col-span-7 glass p-6 rounded-2xl space-y-4 text-sm text-gray-300">
            {contactSuccess ? (
              <div className="text-center py-12 space-y-3">
                <span className="text-3xl">🕯️</span>
                <p className="font-serif italic text-gold text-lg">Sentimentos Recebidos</p>
                <p className="text-xs text-gray-400 font-sans leading-normal max-w-xs mx-auto">
                  Agradeço por suas linhas, alma querida. Configuras de envio smtp PGMQ enquadraram sua cópia e logo responderemos no seu correio.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider text-gray-500">Seu Nome / Alias</label>
                    <input
                      type="text"
                      value={supportName}
                      onChange={(e) => setSupportName(e.target.value)}
                      className="w-full p-2.5 bg-black/40 border border-gold/10 rounded-xl text-xs text-white focus:outline-none focus:border-gold/30"
                      placeholder="Ex: Eunice..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider text-gray-500">Seu Melhor E-mail</label>
                    <input
                      type="email"
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                      className="w-full p-2.5 bg-black/40 border border-gold/10 rounded-xl text-xs text-white focus:outline-none focus:border-gold/30 focus:ring-0"
                      placeholder="eunicelvargas@gmail.com"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider text-gray-500">Sua Mensagem</label>
                  <textarea
                    value={supportMsg}
                    onChange={(e) => setSupportMsg(e.target.value)}
                    rows={4}
                    className="w-full p-2.5 bg-black/40 border border-gold/10 rounded-xl text-xs text-white focus:outline-none focus:border-gold/30"
                    placeholder="Quais sentimentos ou dúvidas gostaria de estender..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={contactLoading}
                  className="w-full py-2.5 bg-gold hover:bg-gold-hover text-black rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" /> {contactLoading ? "Enviando..." : "Serrar Contato"}
                </button>
              </>
            )}
          </form>
        </div>
      </section>

      {/* FINAL COLLATERAL SIGNATURE */}
      <footer className="py-12 border-t border-gold/10 bg-black/30">
        <div className="max-w-4xl mx-auto text-center px-6 space-y-4">
          <p className="font-serif italic text-gold text-[15px]">&ldquo;A quietude ensina a alma a voar de olhos cerrados.&rdquo;</p>
          <p className="text-[10px] font-mono text-gray-500 tracking-widest uppercase">
            © 2026 MEU BARÃO DO TANTRA · CNPJ AUTOMÁTICO DE SEGURANÇA · PORTAL MULTIVERSAL INC
          </p>
        </div>
      </footer>

    </div>
  );
}
