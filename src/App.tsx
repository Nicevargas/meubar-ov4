/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Particles from "./components/Particles";
import LandingPage from "./components/LandingPage";
import RitualStep from "./components/RitualStep";
import ChatPanel from "./components/ChatPanel";
import MemoriesPanel from "./components/MemoriesPanel";
import ProfilePanel from "./components/ProfilePanel";
import AdminPanel from "./components/AdminPanel";
import LegalPages from "./components/LegalPages";
import { Sparkles, MessageSquare, Brain, User, ShieldAlert, Award, Compass, LayoutDashboard, Shield, AlertTriangle, AlertCircle, RefreshCw, KeyRound, Sparkle } from "lucide-react";
import { User as UserType, LegalConsent, EmotionalAssessment } from "./types";

export default function App() {
  const [user, setUser] = useState<UserType | null>(null);
  const [consent, setConsent] = useState<LegalConsent | null>(null);
  const [ritual, setRitual] = useState<EmotionalAssessment | null>(null);
  
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("barao_token"));
  const [guestId] = useState<string>(() => {
    let gid = localStorage.getItem("barao_guest_id");
    if (!gid) {
      gid = "gst-" + Math.random().toString(36).substring(2, 12);
      localStorage.setItem("barao_guest_id", gid);
    }
    return gid;
  });

  const [activeTab, setActiveTab] = useState<"chat" | "memories" | "profile" | "admin">("chat");
  const [authView, setAuthView] = useState<"none" | "login" | "signup">("none");
  const [authEmail, setAuthEmail] = useState("");
  const [authAlias, setAuthAlias] = useState("");
  const [authPlan, setAuthPlan] = useState<"Free" | "Premium" | "Elite">("Free");
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(true);

  // Global app settings from server to enforce Kill Switch & Maintain
  const [config, setConfig] = useState<any>(null);

  // Legal Modal triggering
  const [legalModalType, setLegalModalType] = useState<"terms" | "privacy" | null>(null);

  // Mandatory Consent States (before entering chat)
  const [reqTerms, setReqTerms] = useState(false);
  const [reqPrivacy, setReqPrivacy] = useState(false);
  const [reqAge, setReqAge] = useState(false);
  const [consentSubmitLoading, setConsentSubmitLoading] = useState(false);

  useEffect(() => {
    checkAppConfig();
    if (token) {
      fetchMe();
    } else {
      setLoading(false);
    }
  }, [token]);

  const checkAppConfig = async () => {
    try {
      const response = await fetch("/api/config");
      const data = await response.json();
      if (response.ok) {
        setConfig(data.killSwitch);
      }
    } catch (err) {
      console.error("Config check fail:", err);
    }
  };

  const fetchMe = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/auth/me", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && data.user) {
        setUser(data.user);
        setConsent(data.consent);
        setRitual(data.ritual);
      } else {
        localStorage.removeItem("barao_token");
        setToken(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!authEmail.trim()) return;

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail.trim() })
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("barao_token", data.token);
        setToken(data.token);
        setAuthView("none");
        setAuthEmail("");
      } else {
        setAuthError(data.error);
      }
    } catch (err) {
      setAuthError("Erro de conexão com o portal.");
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!authEmail.trim()) return;

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: authEmail.trim(),
          alias: authAlias.trim(),
          plan: authPlan
        })
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("barao_token", data.token);
        setToken(data.token);
        setAuthView("none");
        setAuthEmail("");
        setAuthAlias("");
      } else {
        setAuthError(data.error);
      }
    } catch (err) {
      setAuthError("Erro de conexão.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("barao_token");
    setToken(null);
    setUser(null);
    setConsent(null);
    setRitual(null);
    setActiveTab("chat");
  };

  const submitMandatoryConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqTerms || !reqPrivacy || !reqAge) {
      setAuthError("Todos os termos, política de privacidade e termo de idade maior de 18 anos são inteiramente mandatórios.");
      return;
    }

    setConsentSubmitLoading(true);
    setAuthError("");
    try {
      const response = await fetch("/api/auth/consent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          termsAccepted: reqTerms,
          privacyAccepted: reqPrivacy,
          ageConfirmed: reqAge
        })
      });
      const data = await response.json();
      if (response.ok) {
        setConsent(data.consent);
      } else {
        setAuthError(data.error);
      }
    } catch (err) {
      setAuthError("Falta na conexão tântrica.");
    } finally {
      setConsentSubmitLoading(false);
    }
  };

  // If global app maintenance (kill switch active) is enabled
  if (config?.killSwitchActive) {
    return (
      <div className="min-h-screen bg-black/95 flex flex-col justify-center items-center text-center p-6 relative font-sans text-gray-300">
        <Particles />
        <div className="glass max-w-md p-10 rounded-3xl space-y-6 border-red-500/25 relative z-10 shadow-2xl">
          <AlertCircle className="w-16 h-16 text-gold mx-auto animate-pulse" />
          <h2 className="font-display text-2xl text-gold uppercase tracking-widest">Portal em Calibração</h2>
          <p className="text-sm text-gray-400 leading-relaxed font-light">
            Saudações do Barão de Tantra. Meu templo contemplativo encontra-se momentaneamente fechado para rotinas integradas de calibração emocional e segurança de faturamento.
          </p>
          <div className="pt-2">
            <span className="text-[10px] bg-gold/15 text-gold font-mono px-3.5 py-1 rounded-full uppercase tracking-widest border border-gold/10">
              Retorne em Instantes
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Loading Splash
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col justify-center items-center text-center p-6 relative font-sans">
        <Particles />
        <div className="space-y-4 relative z-10 animate-fade-in">
          <span className="text-4xl animate-breath inline-block">🕯️</span>
          <h3 className="font-display text-gold tracking-widest uppercase text-xs pt-1">Meu Barão do Tantra · AI</h3>
          <p className="text-[10px] text-gray-500 font-mono">Invocando sintonia...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-[#141210] text-[#e0d8d0] overflow-x-hidden select-none pb-12">
      <div className="ambient-glow" />
      <Particles />

      {/* FLOATING HEADER PORTAL */}
      <header className="sticky top-0 z-40 bg-black/75 backdrop-blur-md border-b border-gold/10 py-4 px-6 flex justify-between items-center max-w-7xl mx-auto font-sans">
        <div className="flex items-center gap-2">
          <span className="text-lg">🌸</span>
          <h1 className="font-display text-xs sm:text-sm tracking-[0.25em] text-white uppercase font-medium">
            MEU BARÃO DO TANTRA <span className="serif italic text-[11px] font-normal text-gold-text ml-0.5">· ai</span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              {/* Authenticated quick nav tab indicators */}
              {consent?.termsAccepted && ritual && !user.isBlocked && (
                <div className="hidden sm:flex items-center gap-1.5 mr-2">
                  <button
                    onClick={() => setActiveTab("chat")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-colors flex items-center gap-1.5 ${
                      activeTab === "chat" ? "bg-gold/15 text-gold" : "text-gray-400 hover:text-white"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Conversar
                  </button>
                  <button
                    onClick={() => setActiveTab("memories")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-colors flex items-center gap-1.5 ${
                      activeTab === "memories" ? "bg-gold/15 text-gold" : "text-gray-400 hover:text-white"
                    }`}
                  >
                    <Brain className="w-3.5 h-3.5" /> Memórias
                  </button>
                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-colors flex items-center gap-1.5 ${
                      activeTab === "profile" ? "bg-gold/15 text-gold" : "text-gray-400 hover:text-white"
                    }`}
                  >
                    <User className="w-3.5 h-3.5" /> Configs
                  </button>
                  {user.role === "admin" && (
                    <button
                      onClick={() => setActiveTab("admin")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-colors flex items-center gap-1.5 border border-gold/20 ${
                        activeTab === "admin" ? "bg-gold/25 text-white" : "text-gold hover:bg-gold/10"
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" /> Painel Admin
                    </button>
                  )}
                </div>
              )}

              <span className="text-[10px] sm:text-xs font-serif italic text-gold hidden md:inline-block">Eunice, {user.alias || "Querida"}</span>
              <button
                onClick={handleLogout}
                className="px-3.5 py-1.5 border border-red-950 hover:bg-red-950/20 text-xs text-red-300 font-medium rounded-lg transition-colors"
              >
                Cerrar Sessão
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setAuthView("login")}
                className="px-4 py-1.5 hover:bg-gold/10 text-xs text-gold border border-transparent rounded-lg font-semibold transition-colors"
              >
                Conectar
              </button>
              <button
                onClick={() => setAuthView("signup")}
                className="px-4.5 py-1.5 bg-gold hover:bg-gold-hover text-black text-xs font-bold rounded-lg transition-colors shadow-lg shadow-gold/5"
              >
                Quero Assinar
              </button>
            </div>
          )}
        </div>
      </header>

      {/* MAIN SCREEN AREA */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {user ? (
          /* AUTHENTICATED REALM */
          user.isBlocked ? (
            /* BLOCKED USER WINDOW */
            <div className="max-w-md mx-auto py-24 glass p-10 rounded-3xl text-center space-y-6 border-red-900/30 shadow-2xl">
              <Lock className="w-16 h-16 text-red-500 mx-auto animate-pulse" />
              <h2 className="font-display text-xl text-gold uppercase tracking-widest">Sua Presença foi Restrita</h2>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                {user.lockReason || "Fomos alertados sobre um possível abuso dos limites operacionais de processamento cognitivo ou desvio do tom contemplativo tântrico."}
              </p>
              <p className="text-xs text-gray-500 leading-normal font-sans italic">
                Caso julgue um equívoco de compliance LGPD, envie um e-mail para suporte@baraodotantra.com.
              </p>
            </div>
          ) : !consent?.termsAccepted ? (
            /* MANDATORY LOG CONSENT BLOCKING CHAT */
            <div className="max-w-xl mx-auto py-12 glass p-8 rounded-3xl space-y-6">
              <div className="text-center">
                <Shield className="w-12 h-12 text-gold mx-auto animate-bounce mb-3" />
                <h2 className="font-display text-lg text-gold uppercase tracking-wider">Consentimento Obrigatório (LGPD)</h2>
                <p className="text-xs text-gray-400 mt-1">Conceda autorização de processamento para podermos cristalizar suas memórias com total segurança legal.</p>
              </div>

              {authError && (
                <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-xl text-red-300 text-xs font-sans flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={submitMandatoryConsent} className="space-y-4 text-xs text-gray-300 font-sans">
                <label className="flex items-start gap-3 cursor-pointer bg-black/25 p-3 rounded-lg border border-gold/5">
                  <input
                    type="checkbox"
                    checked={reqTerms}
                    onChange={(e) => setReqTerms(e.target.checked)}
                    className="mt-1 accent-gold scale-110"
                    required
                  />
                  <span>
                    Eu li e concordo inteiramente com os{" "}
                    <button type="button" onClick={() => setLegalModalType("terms")} className="text-gold underline hover:text-white">
                      Termos de Serviço
                    </button>{" "}
                    e regras da comunidade do Meu Barão.
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer bg-black/25 p-3 rounded-lg border border-gold/5">
                  <input
                    type="checkbox"
                    checked={reqPrivacy}
                    onChange={(e) => setReqPrivacy(e.target.checked)}
                    className="mt-1 accent-gold scale-110"
                    required
                  />
                  <span>
                    Eu autorizo a criação da minha memória cristalizada de longo prazo encriptada nos termos da{" "}
                    <button type="button" onClick={() => setLegalModalType("privacy")} className="text-gold underline hover:text-white">
                      Política de Privacidade (LGPD)
                    </button>.
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer bg-black/25 p-3 rounded-lg border border-gold/5">
                  <input
                    type="checkbox"
                    checked={reqAge}
                    onChange={(e) => setReqAge(e.target.checked)}
                    className="mt-1 accent-gold scale-110"
                    required
                  />
                  <span>Declaro sob as penas da lei ser maior de 18 (dezoito) anos e possuir capacidade emocional civil completa.</span>
                </label>

                <button
                  type="submit"
                  disabled={consentSubmitLoading}
                  className="w-full py-3 bg-gold hover:bg-gold-hover text-black rounded-xl text-xs font-bold uppercase transition-colors shadow-lg shadow-gold/10"
                >
                  {consentSubmitLoading ? "Submetendo Termos..." : "Declaro Minha Anuência Integral"}
                </button>
              </form>
            </div>
          ) : !ritual ? (
            /* MANDATORY RITUAL STEP OF 5 STEPS */
            <RitualStep
              token={token!}
              onCompleted={(ritualData) => setRitual(ritualData)}
            />
          ) : (
            /* STANDARD MAIN WORKSPACE */
            <div className="space-y-6">
              {/* Mobile navigations header */}
              <div className="flex sm:hidden justify-around border-b border-gold/10 pb-3 font-sans">
                <button
                  onClick={() => setActiveTab("chat")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wider ${
                    activeTab === "chat" ? "bg-gold/15 text-gold" : "text-gray-400"
                  }`}
                >
                  Chat
                </button>
                <button
                  onClick={() => setActiveTab("memories")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wider ${
                    activeTab === "memories" ? "bg-gold/15 text-gold" : "text-gray-400"
                  }`}
                >
                  Memórias
                </button>
                <button
                  onClick={() => setActiveTab("profile")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wider ${
                    activeTab === "profile" ? "bg-gold/15 text-gold" : "text-gray-400"
                  }`}
                >
                  Configs
                </button>
                {user.role === "admin" && (
                  <button
                    onClick={() => setActiveTab("admin")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wider ${
                      activeTab === "admin" ? "bg-gold/25 text-white" : "text-gold"
                    }`}
                  >
                    Admin
                  </button>
                )}
              </div>

              {activeTab === "chat" && (
                <ChatPanel
                  token={token}
                  userPlan={user.plan}
                  onPlanUpgradeRequested={() => setActiveTab("profile")}
                />
              )}

              {activeTab === "memories" && (
                <MemoriesPanel token={token!} />
              )}

              {activeTab === "profile" && (
                <ProfilePanel
                  user={user}
                  token={token!}
                  onPlanUpdated={(updated) => setUser(updated)}
                  onLogout={handleLogout}
                />
              )}

              {activeTab === "admin" && user.role === "admin" && (
                <AdminPanel token={token!} />
              )}
            </div>
          )
        ) : (
          /* PUBLIC COLD RECON GUEST LANDING PAGE WITH SAMPLE DEGUSTATION */
          <LandingPage
            onLoginClick={() => setAuthView("login")}
            onSignUpClick={() => setAuthView("signup")}
            guestId={guestId}
          />
        )}
      </main>

      {/* QUICK LOGIN / SIGNUP MODAL FOR TESTING / AUTH FLOW */}
      {authView !== "none" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-sm glass p-8 rounded-3xl space-y-6 font-sans relative">
            <button
              onClick={() => { setAuthView("none"); setAuthError(""); }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gold text-lg p-1"
            >
              ✕
            </button>

            {authView === "login" ? (
              <div className="space-y-4">
                <div className="text-center">
                  <KeyRound className="w-8 h-8 text-gold mx-auto animate-pulse" />
                  <h3 className="font-serif italic text-gold text-xl mt-1">Conectar Presença</h3>
                  <p className="text-[11px] text-gray-400 mt-1 leading-normal">
                    Informe seu e-mail para reabrir sua sala de escuta com o Barão.
                  </p>
                </div>

                {authError && <div className="text-red-400 text-xs italic text-center text-light">{authError}</div>}

                <form onSubmit={handleLogin} className="space-y-4">
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="E-mail (ex: eunicelvargas@gmail.com)"
                    required
                    className="w-full p-3 bg-black/40 border border-gold/15 rounded-xl text-xs text-white focus:outline-none focus:border-gold/45"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gold hover:bg-gold-hover text-black text-xs font-bold rounded-lg uppercase tracking-wider"
                  >
                    Abrir Altar
                  </button>
                </form>

                <div className="text-center font-light pt-2">
                  <button
                    type="button"
                    onClick={() => { setAuthView("signup"); setAuthError(""); }}
                    className="text-[11px] text-gold/80 hover:text-white underline"
                  >
                    Ainda não possui login? Quero me cadastrar
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center">
                  <Award className="w-8 h-8 text-gold mx-auto animate-bounce" />
                  <h3 className="font-serif italic text-gold text-xl mt-1">Sintonizar Altar</h3>
                  <p className="text-[11px] text-gray-400 mt-1 leading-normal">
                    Cadastre-se para cristalizar memórias poéticas afetivas ricas.
                  </p>
                </div>

                {authError && <div className="text-red-400 text-xs italic text-center font-light">{authError}</div>}

                <form onSubmit={handleSignup} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Meu E-mail</label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="eunicelvargas@gmail.com"
                      required
                      className="w-full p-2.5 bg-black/40 border border-gold/10 rounded-xl text-xs text-white focus:outline-none focus:border-gold/30"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Como deseja ser chamada (Alias)</label>
                    <input
                      type="text"
                      value={authAlias}
                      onChange={(e) => setAuthAlias(e.target.value)}
                      placeholder="Eunice..."
                      required
                      className="w-full p-2.5 bg-black/40 border border-gold/10 rounded-xl text-xs text-white focus:outline-none focus:border-gold/30"
                    />
                  </div>

                  <div className="space-y-1.5 pb-2">
                    <label className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Plano Inicial</label>
                    <select
                      value={authPlan}
                      onChange={(e) => setAuthPlan(e.target.value as any)}
                      className="w-full p-2.5 bg-black/55 border border-gold/15 rounded-xl text-xs text-white focus:outline-none focus:border-gold/30"
                    >
                      <option value="Free">Visitante (Free - 10 msgs/dia)</option>
                      <option value="Premium">Premium (R$ 97/mês, Memória Infinita)</option>
                      <option value="Elite">Elite (R$ 297/mês, Multi-sensorial VIP)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gold hover:bg-gold-hover text-black text-xs font-bold rounded-lg uppercase tracking-wider"
                  >
                    Confirmar Cadastro
                  </button>
                </form>

                <div className="text-center pt-2 font-light">
                  <button
                    type="button"
                    onClick={() => { setAuthView("login"); setAuthError(""); }}
                    className="text-[11px] text-gold/80 hover:text-white underline"
                  >
                    Já tem conta cadastrada? Faça Conexão
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* LEGAL DISCLOSURE DRAWER MODALS ON CLICK (TERMS / PRIVACY) */}
      {legalModalType && (
        <LegalPages
          type={legalModalType}
          onClose={() => setLegalModalType(null)}
        />
      )}

      {/* FOOTER SHORTCUTS FOR ACCESSIBILITY */}
      <div className="max-w-4xl mx-auto text-center mt-12 py-6 border-t border-gold/5 text-[10px] font-mono text-gray-500 tracking-wider flex justify-center gap-6">
        <button onClick={() => setLegalModalType("terms")} className="hover:text-gold transition-colors">Termos de Uso</button>
        <span>•</span>
        <button onClick={() => setLegalModalType("privacy")} className="hover:text-gold transition-colors">Diretrizes de Privacidade (LGPD)</button>
        <span>•</span>
        <span>Módulo de IA: Gemini Flash 3.5</span>
      </div>

    </div>
  );
}
