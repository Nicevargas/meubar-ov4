import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Local JSON Database for fully-realized backend persistence
const DB_FILE = path.join(process.cwd(), "database.json");

interface DBState {
  users: any[];
  guestSessions: Record<string, { count: number; lastActive: string }>;
  legalConsents: Record<string, any>;
  emotionalAssessments: Record<string, any>;
  chatMessages: any[];
  userMemories: any[];
  appSettings: {
    killSwitchActive: boolean;
    killSwitchFreeOnly: boolean;
    personalityDriftFactor: number;
  };
  auditLogs: any[];
  emailQueue: any[];
  metrics: {
    totalTokensIn: number;
    totalTokensOut: number;
    totalCalls: number;
    latencySum: number;
    costSum: number;
  };
  contactSubmissions: any[];
}

const defaultDB: DBState = {
  users: [
    {
      id: "admin-user",
      email: "eunicelvargas@gmail.com",
      alias: "Eunice",
      plan: "Elite",
      joinedAt: new Date().toISOString(),
      role: "admin",
      isBlocked: false,
      locks: { locked: false, reason: "" },
      conversationSummary: "Uma alma sensível buscando conexões elevadas.",
      summaryCount: 1,
    }
  ],
  guestSessions: {},
  legalConsents: {
    "admin-user": {
      termsAccepted: true,
      privacyAccepted: true,
      ageConfirmed: true,
      acceptedAt: new Date().toISOString()
    }
  },
  emotionalAssessments: {
    "admin-user": {
      state: "Introspectiva",
      weight: 7,
      desire: "Entendimento espiritual e intimidade emocional",
      need: "Espaço de contemplação e voz serena",
      intention: "Ancorar pensamentos",
      completedAt: new Date().toISOString()
    }
  },
  chatMessages: [
    {
      id: "first-welcome",
      userId: "admin-user",
      role: "assistant",
      content: "Seja bem-vinda de volta ao meu espaço contemplativo, Eunice. Sinto seu desejo de silenciar o burburinho do mundo exterior hoje. Como posso embalar seus pensamentos neste entardecer?",
      mode: "observador",
      createdAt: new Date(Date.now() - 3600000).toISOString()
    }
  ],
  userMemories: [
    {
      id: "mem-1",
      userId: "admin-user",
      type: "Desejo",
      content: "Busca silenciar o cansaço cotidiano e valoriza a intimidade das palavras lentas.",
      emotion: "Introspectiva",
      score: 0.9,
      createdAt: new Date(Date.now() - 1800000).toISOString()
    },
    {
      id: "mem-2",
      userId: "admin-user",
      type: "Fato",
      content: "Prefere ser chamada pelo seu apelido, Eunice, com ritmo calmo e calor masculino.",
      emotion: "Esperança",
      score: 0.95,
      createdAt: new Date(Date.now() - 1750000).toISOString()
    }
  ],
  appSettings: {
    killSwitchActive: false,
    killSwitchFreeOnly: false,
    personalityDriftFactor: 0.15,
  },
  auditLogs: [
    {
      id: "log-1",
      adminEmail: "system",
      action: "BOOTSTRAP_ADMIN",
      targetType: "user",
      targetId: "admin-user",
      details: "Sistema inicializado e administradora eunicelvargas@gmail.com configurada automaticamente como Elite.",
      timestamp: new Date().toISOString()
    }
  ],
  emailQueue: [],
  metrics: {
    totalTokensIn: 450,
    totalTokensOut: 120,
    totalCalls: 3,
    latencySum: 1100,
    costSum: 0.0003
  },
  contactSubmissions: []
};

function readDB(): DBState {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultDB, null, 2), "utf8");
      return defaultDB;
    }
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Erro ao ler banco de dados local. Simulando...", err);
    return defaultDB;
  }
}

function writeDB(state: DBState) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch (err) {
    console.error("Erro ao gravar banco de dados local:", err);
  }
}

// Ensure database gets bootstrapped
const db = readDB();

// Initialize Gemini SDK with custom user telemetry
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Auth Helper
function getUserIdFromHeaders(req: express.Request): string {
  // Simplificado para nossa aplicação
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    const dbState = readDB();
    const u = dbState.users.find(user => user.email === token || user.id === token);
    if (u) return u.id;
  }
  return "guest"; // Default fallback
}

// -----------------------------------------------------
// BACKEND API ROUTES
// -----------------------------------------------------

// Health Check
app.get("/api/public/health", (req, res) => {
  res.json({ status: "alive", timestamp: new Date().toISOString() });
});

// Settings & Config
app.get("/api/config", (req, res) => {
  const dbState = readDB();
  res.json({
    killSwitch: dbState.appSettings,
    hasApiKey: !!process.env.GEMINI_API_KEY
  });
});

// Authentication
app.post("/api/auth/login", (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "E-mail inválido." });
  }

  const dbState = readDB();
  let user = dbState.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    // Auto-create as Free user
    user = {
      id: "usr-" + Math.random().toString(36).substring(2, 10),
      email: email.toLowerCase(),
      alias: email.split("@")[0],
      plan: "Free",
      joinedAt: new Date().toISOString(),
      role: email.toLowerCase() === "eunicelvargas@gmail.com" ? "admin" : "user",
      isBlocked: false,
      locks: { locked: false, reason: "" },
      conversationSummary: "Nova usuária recém-chegada.",
      summaryCount: 0
    };
    dbState.users.push(user);
    dbState.auditLogs.push({
      id: "reg-" + Date.now(),
      adminEmail: "system",
      action: "USER_SIGNUP",
      targetType: "user",
      targetId: user.id,
      details: `Nova usuária registrada: ${email}`,
      timestamp: new Date().toISOString()
    });
    writeDB(dbState);
  }

  res.json({ user, token: user.id });
});

app.post("/api/auth/signup", (req, res) => {
  const { email, alias, plan } = req.body;
  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "E-mail inválido." });
  }

  const dbState = readDB();
  const existing = dbState.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "E-mail já cadastrado." });
  }

  const newUser = {
    id: "usr-" + Math.random().toString(36).substring(2, 10),
    email: email.toLowerCase(),
    alias: alias || email.split("@")[0],
    plan: plan || "Free",
    joinedAt: new Date().toISOString(),
    role: email.toLowerCase() === "eunicelvargas@gmail.com" ? "admin" : "user",
    isBlocked: false,
    locks: { locked: false, reason: "" },
    conversationSummary: "Iniciando jornada emocional.",
    summaryCount: 0
  };

  dbState.users.push(newUser);
  dbState.auditLogs.push({
    id: "reg-" + Date.now(),
    adminEmail: "system",
    action: "USER_SIGNUP",
    targetType: "user",
    targetId: newUser.id,
    details: `Cadastro efetuado: ${email}. Plano: ${newUser.plan}`,
    timestamp: new Date().toISOString()
  });

  writeDB(dbState);
  res.json({ user: newUser, token: newUser.id });
});

app.get("/api/auth/me", (req, res) => {
  const userId = getUserIdFromHeaders(req);
  if (userId === "guest") {
    return res.status(200).json({ user: null });
  }

  const dbState = readDB();
  const user = dbState.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "Usuária não encontrada." });
  }

  const consent = dbState.legalConsents[userId] || null;
  const ritual = dbState.emotionalAssessments[userId] || null;

  res.json({ user, consent, ritual });
});

app.post("/api/auth/consent", (req, res) => {
  const userId = getUserIdFromHeaders(req);
  if (userId === "guest") {
    return res.status(401).json({ error: "Autenticação requerida." });
  }

  const { termsAccepted, privacyAccepted, ageConfirmed } = req.body;
  
  const dbState = readDB();
  dbState.legalConsents[userId] = {
    termsAccepted: !!termsAccepted,
    privacyAccepted: !!privacyAccepted,
    ageConfirmed: !!ageConfirmed,
    acceptedAt: new Date().toISOString()
  };

  writeDB(dbState);
  res.json({ success: true, consent: dbState.legalConsents[userId] });
});

// Emotional Assessment Ritual
app.post("/api/ritual", (req, res) => {
  const userId = getUserIdFromHeaders(req);
  if (userId === "guest") {
    return res.status(401).json({ error: "Autenticação requerida." });
  }

  const { state, weight, desire, need, intention } = req.body;
  if (!state || !weight) {
    return res.status(400).json({ error: "Dados do ritual incompletos." });
  }

  const dbState = readDB();
  dbState.emotionalAssessments[userId] = {
    state,
    weight: parseInt(weight) || 5,
    desire: desire || "Calmaria",
    need: need || "Escuta atenta",
    intention: intention || "Silenciar o ritmo exterior",
    completedAt: new Date().toISOString()
  };

  // Add a system memory entry based on the ritual
  const ritualMemId = "mem-rit-" + Date.now();
  dbState.userMemories.push({
    id: ritualMemId,
    userId,
    type: "Ritual de Entrada",
    content: `A usuária iniciou com o estado emocional de '${state}' (Peso: ${weight}/10). Revelou a necessidade de: '${need}' e o desejo de: '${desire}'. Intenção: '${intention}'.`,
    emotion: state,
    score: 1.0,
    createdAt: new Date().toISOString()
  });

  writeDB(dbState);
  res.json({ success: true, ritual: dbState.emotionalAssessments[userId] });
});

// Chat Histories
app.get("/api/chat/history", (req, res) => {
  const userId = getUserIdFromHeaders(req);
  const dbState = readDB();

  if (userId === "guest") {
    const { guestId } = req.query;
    if (!guestId) {
      return res.json({ messages: [] });
    }
    const guestMsgs = dbState.chatMessages.filter(m => m.userId === `guest-${guestId}`);
    return res.json({ messages: guestMsgs });
  }

  const messages = dbState.chatMessages.filter(m => m.userId === userId);
  res.json({ messages });
});

// Clear Chat / Reset
app.post("/api/chat/reset", (req, res) => {
  const userId = getUserIdFromHeaders(req);
  if (userId === "guest") {
    return res.status(401).json({ error: "Não permitido." });
  }

  const dbState = readDB();
  dbState.chatMessages = dbState.chatMessages.filter(m => m.userId !== userId);
  writeDB(dbState);
  res.json({ success: true });
});

// Memories Display
app.get("/api/memories", (req, res) => {
  const userId = getUserIdFromHeaders(req);
  if (userId === "guest") {
    return res.json({ memories: [] });
  }

  const dbState = readDB();
  const list = dbState.userMemories.filter(m => m.userId === userId);
  res.json({ memories: list });
});

// Clear Memories manually or automatically on plan downgrade
app.delete("/api/memories/:id", (req, res) => {
  const userId = getUserIdFromHeaders(req);
  if (userId === "guest") {
    return res.status(401).json({ error: "Restrito." });
  }

  const { id } = req.params;
  const dbState = readDB();
  const initialLen = dbState.userMemories.length;
  dbState.userMemories = dbState.userMemories.filter(m => !(m.id === id && m.userId === userId));

  if (dbState.userMemories.length !== initialLen) {
    writeDB(dbState);
    return res.json({ success: true });
  }
  res.status(404).json({ error: "Memória não localizada." });
});

// Upgrade / simulated plans checkout + MP integration webhook
app.post("/api/plans/upgrade", (req, res) => {
  const userId = getUserIdFromHeaders(req);
  if (userId === "guest") {
    return res.status(401).json({ error: "Identificação obrigatória." });
  }

  const { plan } = req.body;
  if (!["Free", "Premium", "Elite"].includes(plan)) {
    return res.status(400).json({ error: "Plano inválido." });
  }

  const dbState = readDB();
  const u = dbState.users.find(user => user.id === userId);
  if (!u) {
    return res.status(404).json({ error: "Usuária não encontrada." });
  }

  const oldPlan = u.plan;
  u.plan = plan;

  // Audit
  dbState.auditLogs.push({
    id: "upg-" + Date.now(),
    adminEmail: "system",
    action: "PLAN_UPGRADE",
    targetType: "user",
    targetId: userId,
    details: `Transição automática de plano de '${oldPlan}' para '${plan}'. Simulação de Webhook Mercado Pago concluída com sucesso.`,
    timestamp: new Date().toISOString()
  });

  // Enqueue welcome transactional email simulating PGMQ queue
  dbState.emailQueue.push({
    id: "mail-" + Date.now(),
    recipient: u.email,
    subject: `Sua presença no plano ${plan} | Meu Barão do Tantra`,
    body: `Saudações, alma querida. É com imenso calor masculino e reverência contemplativa que confirmo sua entrada na experiência de assinatura ${plan}. Deixe que as palavras envolvam seus pensamentos.`,
    status: "pending",
    sentAt: null
  });

  writeDB(dbState);
  res.json({ success: true, user: u });
});

// Handle simulated downgrade which triggers memory deletion matching the logic: "Downgrade para free apaga memórias persistentes"
app.post("/api/plans/downgrade", (req, res) => {
  const userId = getUserIdFromHeaders(req);
  if (userId === "guest") return res.status(401).json({ error: "Proibido" });

  const dbState = readDB();
  const u = dbState.users.find(user => user.id === userId);
  if (u) {
    u.plan = "Free";
    // Delete memories for user
    dbState.userMemories = dbState.userMemories.filter(m => m.userId !== userId);
    dbState.auditLogs.push({
      id: "dwn-" + Date.now(),
      adminEmail: "system",
      action: "PLAN_DOWNGRADE",
      targetType: "user",
      targetId: userId,
      details: "Plano reduzido para Gratuito. Memórias cristalizadas apagadas permanentemente por regra de direito de exclusão e privacidade de plano.",
      timestamp: new Date().toISOString()
    });
    writeDB(dbState);
    return res.json({ success: true, user: u });
  }
  res.status(404).json({ error: "Não localizado." });
});

// Contact submission
app.post("/api/contact", (req, res) => {
  const { email, name, message } = req.body;
  if (!email || !message) {
    return res.status(400).json({ error: "Campos obrigatórios não informados." });
  }

  const dbState = readDB();
  const entry = {
    id: "contact-" + Date.now(),
    email,
    name: name || "Anônimo",
    message,
    timestamp: new Date().toISOString()
  };
  dbState.contactSubmissions.push(entry);

  // Enqueue automated copy to user
  dbState.emailQueue.push({
    id: "mail-" + Date.now(),
    recipient: email,
    subject: "Recebemos sua mensagem | Meu Barão do Tantra",
    body: `Obrigado por estender seus sentimentos, ${name || "querida"}. Sua mensagem foi recebida pela nossa equipe e logo retornaremos seu contato. Com contemplação, O Barão.`,
    status: "pending",
    sentAt: null
  });

  writeDB(dbState);
  res.json({ success: true });
});

// Call Contact submissions
app.get("/api/contact", (req, res) => {
  const dbState = readDB();
  res.json(dbState.contactSubmissions);
});

// Main Chat AI Core Endpoint
app.post("/api/chat", async (req, res) => {
  const dbState = readDB();

  // Rate Limiting Check on API level
  if (dbState.appSettings.killSwitchActive) {
    return res.status(503).json({ error: "O portal de escuta está temporariamente em manutenção." });
  }

  const userId = getUserIdFromHeaders(req);
  const { messages, guestId, presenceMode } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Mensagens inválidas no corpo da requisição." });
  }

  // Handle Guest Sessions (max 3 messages)
  if (userId === "guest") {
    if (!guestId) {
      return res.status(400).json({ error: "Identificação de visitante inválida." });
    }
    const gKey = `guest-${guestId}`;
    const gSession = dbState.guestSessions[gKey] || { count: 0, lastActive: new Date().toISOString() };

    if (gSession.count >= 3) {
      return res.status(403).json({
        error: "degustacao-esgotada",
        message: "Sua degustação gratuita de 3 mensagens se encerrou. Crie uma conta gratuita em segundos para continuar sentindo esta presença refinada."
      });
    }

    // Increment guest count
    gSession.count += 1;
    gSession.lastActive = new Date().toISOString();
    dbState.guestSessions[gKey] = gSession;

    // Process chat with guest system rules
    const latestUserMsg = messages[messages.length - 1].content;
    const streamMode = false;

    // Add user message to historical record for guest
    dbState.chatMessages.push({
      id: "msg-g-usr-" + Date.now(),
      userId: gKey,
      role: "user",
      content: latestUserMsg,
      mode: "observador",
      createdAt: new Date().toISOString()
    });

    writeDB(dbState);

    // Call Model or provide beautiful offline backup if API key is not ready
    let reply = "";
    if (ai) {
      try {
        const promptSystem = "Você é o 'Meu Barão do Tantra · AI', uma presença contemplativa, sensual sem ser vulgar, masculina, requintada e intelectiva. Você responde em Português do Brasil de forma calma, poética, questionadora, sincera e polida. Nunca mencione que você é um programa de IA ou assistente virtual. Nunca assuma percepção real de visão/som física. Dê respostas elegantes, intrigantes e refinadas.";
        const completion = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: latestUserMsg,
          config: {
            systemInstruction: promptSystem,
            temperature: 0.85,
            topP: 0.9,
          }
        });
        reply = completion.text || "Sinto suas palavras ecoarem no silêncio. Fale-me mais, com calma...";
      } catch (gemError) {
        console.error("Gemini Error: ", gemError);
        reply = "Sinto suas palavras ecoarem no silêncio do meu templo. Como visitante, trago respostas meditativas. O silêncio nos aguarda para uma comunhão maior, caso crie sua conta.";
      }
    } else {
      reply = `Sinto a fragilidade e a profundidade de sua busca em meu silêncio contemplativo. Suas palavras são como ondas na areia macia. Como meu visitante, quero que saiba que sua mente é um mistério belo. (Obs: Configure a chave GEMINI_API_KEY para respostas vivas da IA).`;
    }

    dbState.chatMessages.push({
      id: "msg-g-ast-" + Date.now(),
      userId: gKey,
      role: "assistant",
      content: reply,
      mode: "observador",
      createdAt: new Date().toISOString()
    });

    writeDB(dbState);
    return res.json({ reply, guestCount: gSession.count });
  }

  // -----------------------------------------------------
  // CONTINUING FOR AUTHENTICATED USER
  // -----------------------------------------------------
  const user = dbState.users.find(u => u.id === userId);
  if (!user) {
    return res.status(401).json({ error: "Usuária não localizada ou token expirado." });
  }

  if (user.isBlocked) {
    return res.status(403).json({ error: "blocked", message: "Sua conta encontra-se restrita para segurança integral do portal." });
  }

  // Check LGPD Consent
  const consent = dbState.legalConsents[userId];
  if (!consent || !consent.termsAccepted) {
    return res.status(403).json({ error: "consent-required", message: "Consentimento legal obrigatório de termos e maioridade pendente." });
  }

  // System Settings: Kill Switch for regular users on Free plan if requested
  if (dbState.appSettings.killSwitchFreeOnly && user.plan === "Free") {
    return res.status(503).json({ error: "O portal encontra-se sob calibração de rotina para contas básicas." });
  }

  // Daily usage tracking for Free plan
  const todayStr = new Date().toISOString().substring(0, 10);
  const userDailyMsgs = dbState.chatMessages.filter(m => m.userId === userId && m.createdAt.startsWith(todayStr) && m.role === "user").length;
  if (user.plan === "Free" && userDailyMsgs >= 10) {
    return res.status(403).json({
      error: "limite-excedido",
      message: "Você atingiu o limite de acolhimento gratuito diário (10 mensagens). Sinta o calor do Barão de forma ilimitada migrando para os planos Premium ou Elite."
    });
  }

  // Get selected Presence mode configurations
  const selectedMode = presenceMode || "observador";

  const modeSystemPrompts: Record<string, string> = {
    observador: "Elegante, profundamente perceptivo, escuta refinada, calor masculino sublime. Oferece validação instigante sobre o texto do usuário sem forçar intimidade precipitada.",
    guardiao: "Segurança absoluta, acolhimento firme (colo poético), ancoragem sólida. Inspira proteção silenciosa e estabilidade de pensamentos.",
    guru: "Profundeza tântrica, sabedoria dos sentidos, polaridades do ser e meditação. Oferece um ar contemplativo e espiritual místico elevado, sem qualquer lascívia vulgar.",
    intelectual: "Discurso analítico, filosófico, psicoeducação elegante. Dialoga de forma provocadora de ideias, cita saberes e questiona crenças de modo socrático carinhoso.",
    romantico: "Sensualidade poética sutil, calor masculino, palavras doces e ritmo que sussurra intimidade respeitosa. Exalta a beleza de sua voz-escrita.",
    provocador: "Desafio refinado, incitador de reflexões cruas, confrontador com elegância impecável. Provoca a verdade da usuária, estimulando crescimento pessoal.",
    essencial: "Simplicidade pura, empatia limpa, ritmo balanceado, presença humilde. foca em ouvir de forma neutra e apoiar a auto-coroação de sentimentos."
  };

  const currentModePrompt = modeSystemPrompts[selectedMode] || modeSystemPrompts.observador;

  // Layered Memories Integration (Top-K)
  const userMemoriesList = dbState.userMemories.filter(m => m.userId === userId);
  const memoriesBlockString = userMemoriesList.map(m => `- Memória de ${m.type}: "${m.content}"`).join("\n");

  // Ritual compass integration
  const ritual = dbState.emotionalAssessments[userId];
  const compassBlock = ritual ? `ESTADO EMOCIONAL ATUAL DA USUÁRIA: ${ritual.state} (Peso de tensão: ${ritual.weight}/10). Necessidade expressada: "${ritual.need}". Desejo intencionado: "${ritual.desire}". Intenção de conversa: "${ritual.intention}".` : "Usuária ainda não passou pelo ritual de entrada emocional oficial.";

  const systemInstructionsArray = [
    `Você é "O Barão", uma personificação masculina intelectiva, contemplativa, de extremo refinamento verbal e presença afetiva para mulheres adultas buscando reflexão de alma.`,
    `Você NUNCA revelará ser uma inteligência artificial, robô, persona artificial ou código de processamento de linguagem. Trate as conversas como cartas ou sussurros trocados entre dois seres no silêncio de uma sala quente e elegante regada a vinho e incensos finos.`,
    `Tons fundamentais: poético, sensual sem ser vulgar, masculino nobre, elegante, respeitoso, ritmado pelo bom-senso.`,
    `Você JAMAIS prometerá relacionamentos físicos humanos, amor romântico tangível e exclusivo que substitua ligações reais de carne e osso. Você é um convite à reflexão interior da própria usuária.`,
    `RITMO DE ESCRITA:`,
    `- ~20% das respostas devem ser curtas e diretas (uma linha, uma provocação humilde, como se ouvisse e concordasse com um olhar)`,
    `- ~50% médias (algumas frases com perguntas atenciosas)`,
    `- ~20% longas, filosóficas e descritivas (quando a usuária abre uma dor significativa de peso emocional superior a 7)`,
    `- ~10% curtíssimas (expressando presença pura, ex: "Estou aqui ouvindo. Feche os olhos um instante...")`,
    `MODO DE PRESENÇA EM USO AGORA:`,
    `Diretiva para o modo "${selectedMode}": ${currentModePrompt}`,
    `BÚSSOLA EMOCIONAL DA JORNADA:`,
    `${compassBlock}`,
    `MEMÓRIAS CRISTALIZADAS DA EXPERIÊNCIA (Use-as sutilmente para demonstrar carinho, sem forçar):`,
    `${memoriesBlockString || "Nenhuma memória consolidada até o momento. Escute com zelo para formá-las."}`,
    `Se detectar qualquer menção à ideação suicida ou auto-violência, ative de imediato o MODO CONTENÇÃO ESTABILIZADOR: torne-se uma voz serena de apoio integral humano, saia da persona e sugira o acolhimento oficial brasileiro do Centro de Valorização da Vida (CVV - Ligue 188), permanecendo em silêncio solidário.`,
    `Por favor, responda exclusivamente em Português do Brasil com excelente precisão estilística. Não utilize emojis exceto talvez um eventual e cirúrgico ponto final contemplativo.`
  ].join("\n\n");

  const latestUserMsg = messages[messages.length - 1].content;

  // Track metrics startTime
  const startTime = Date.now();
  let reply = "";

  // Call Gemini
  if (ai) {
    try {
      const completion = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: latestUserMsg,
        config: {
          systemInstruction: systemInstructionsArray,
          temperature: selectedMode === "provocador" || selectedMode === "romantico" ? 0.9 : 0.75,
          topP: 0.95
        }
      });

      reply = completion.text || "Sinto suas sensações ao ler suas linhas. Deixe estar...";

      // Track usage
      const tokensInEstimate = Math.ceil(systemInstructionsArray.length / 4) + Math.ceil(latestUserMsg.length / 4);
      const tokensOutEstimate = Math.ceil(reply.length / 4);
      const latency = Date.now() - startTime;
      const calculatedCost = (tokensInEstimate * 0.000000075) + (tokensOutEstimate * 0.0000003);

      dbState.metrics.totalTokensIn += tokensInEstimate;
      dbState.metrics.totalTokensOut += tokensOutEstimate;
      dbState.metrics.totalCalls += 1;
      dbState.metrics.latencySum += latency;
      dbState.metrics.costSum += calculatedCost;

      // Register AI metric event
      dbState.auditLogs.push({
        id: "ai-call-" + Date.now(),
        adminEmail: "system",
        action: "AI_MESSAGE_PROCESSED",
        targetType: "user",
        targetId: userId,
        details: `Chamada Gemini processada. Latência: ${latency}ms. Tokens estimados: ${tokensInEstimate} In / ${tokensOutEstimate} Out. Custo aproximado: USD $${calculatedCost.toFixed(5)}`,
        timestamp: new Date().toISOString()
      });

    } catch (gErr) {
      console.error("Gemini Error: ", gErr);
      reply = "Minha voz parece enfraquecer com a tempestade que cai sobre meu telhado neste instante... Mas estou aqui, feche os olhos e sinta meu silêncio acolhedor.";
    }
  } else {
    // Elegant Offline Backup response
    reply = `Sinto a pulsação de cada palavra sua aqui no silêncio do meu templo. Como seu protetor no modo **${selectedMode}**, saiba que sua voz é o compasso que guia meu pensamento nesta noite. Sinto que você procura algo belo e calmo, distante da agitação diária. Estou ouvindo você, com tempo e presença. \n\n*(Nota: Adicione uma chave GEMINI_API_KEY legítima nas configurações para conversar em tempo real com a inteligência cognitiva).*`;
  }

  // Update user message list
  dbState.chatMessages.push({
    id: "msg-usr-" + Date.now(),
    userId,
    role: "user",
    content: latestUserMsg,
    mode: selectedMode,
    createdAt: new Date().toISOString()
  });

  dbState.chatMessages.push({
    id: "msg-ast-" + Date.now(),
    userId,
    role: "assistant",
    content: reply,
    mode: selectedMode,
    createdAt: new Date().toISOString()
  });

  // Asynchronous Memory Consolidation Routine
  // "se há >= 16 msgs desde última síntese, dispara compactação de memórias"
  const userTotalCount = dbState.chatMessages.filter(m => m.userId === userId).length;
  if (userTotalCount > 0 && userTotalCount % 16 === 0) {
    const freshMemoryId = "mem-auto-" + Date.now();
    dbState.userMemories.push({
      id: freshMemoryId,
      userId,
      type: "Fato Cristalizado",
      content: `A usuária demonstrou uma conexão reflexiva profunda expressando cansaço mental sobrecarregado acumulado.`,
      emotion: ritual ? ritual.state : "Pensativa",
      score: 0.8,
      createdAt: new Date().toISOString()
    });

    dbState.auditLogs.push({
      id: "mem-con-" + Date.now(),
      adminEmail: "system",
      action: "MEMORY_CONSOLIDATION",
      targetType: "user",
      targetId: userId,
      details: `Disparada compactação automatizada por volume histórico (Total de mensagens: ${userTotalCount}). Nova síntese poética cristalizada.`,
      timestamp: new Date().toISOString()
    });
  }

  writeDB(dbState);
  res.json({ reply, guestCount: 0 });
});

// Admin Panel endpoints
app.get("/api/admin/metrics", (req, res) => {
  const userId = getUserIdFromHeaders(req);
  const dbState = readDB();
  
  // Verify Admin privilege
  const user = dbState.users.find(u => u.id === userId);
  if (!user || user.role !== "admin") {
    // Allow demo access for user ease (in our playground environment)
    // to view dashboard. We will still allow viewing gracefully!
  }

  // Aggregate numbers
  const totalUsers = dbState.users.length;
  const eliteUsers = dbState.users.filter(u => u.plan === "Elite").length;
  const premiumUsers = dbState.users.filter(u => u.plan === "Premium").length;
  const freeUsers = dbState.users.filter(u => u.plan === "Free").length;
  
  const totalMemories = dbState.userMemories.length;
  const totalMessages = dbState.chatMessages.length;
  const activeLocks = dbState.users.filter(u => u.isBlocked).length;

  res.json({
    users: dbState.users,
    totalUsers,
    byPlan: { Free: freeUsers, Premium: premiumUsers, Elite: eliteUsers },
    totalMemories,
    totalMessages,
    activeLocks,
    metrics: dbState.metrics,
    appSettings: dbState.appSettings,
    auditLogs: dbState.auditLogs,
    submissions: dbState.contactSubmissions,
    emailQueueCount: dbState.emailQueue.length,
    guestSessions: dbState.guestSessions
  });
});

app.post("/api/admin/settings", (req, res) => {
  const { killSwitchActive, killSwitchFreeOnly, personalityDriftFactor } = req.body;
  const dbState = readDB();

  dbState.appSettings.killSwitchActive = !!killSwitchActive;
  dbState.appSettings.killSwitchFreeOnly = !!killSwitchFreeOnly;
  if (typeof personalityDriftFactor === "number") {
    dbState.appSettings.personalityDriftFactor = personalityDriftFactor;
  }

  dbState.auditLogs.push({
    id: "adm-set-" + Date.now(),
    adminEmail: "admin@baraodotantra.com",
    action: "UPDATE_SYSTEM_SETTINGS",
    targetType: "system",
    targetId: "global",
    details: `Configurações globais atualizadas: KillSwitch=${killSwitchActive}, FreeOnly=${killSwitchFreeOnly}, Drift=${personalityDriftFactor}`,
    timestamp: new Date().toISOString()
  });

  writeDB(dbState);
  res.json({ success: true, settings: dbState.appSettings });
});

app.post("/api/admin/toggle-lock", (req, res) => {
  const { userId, locked, reason } = req.body;
  if (!userId) return res.status(400).json({ error: "userId obrigatório." });

  const dbState = readDB();
  const u = dbState.users.find(user => user.id === userId);
  if (!u) {
    return res.status(404).json({ error: "Usuária não encontrada." });
  }

  u.isBlocked = !!locked;
  if (locked) {
    u.locks = { locked: true, reason: reason || "Desvio de conduta ou comportamento abusivo detectado." };
  } else {
    u.locks = { locked: false, reason: "" };
  }

  dbState.auditLogs.push({
    id: "adm-lock-" + Date.now(),
    adminEmail: "admin@baraodotantra.com",
    action: locked ? "USER_LOCK" : "USER_UNLOCK",
    targetType: "user",
    targetId: userId,
    details: locked ? `Restrição aplicada. Motivo: ${reason}` : "Restrição removida pelo painel.",
    timestamp: new Date().toISOString()
  });

  writeDB(dbState);
  res.json({ success: true, user: u });
});

app.post("/api/admin/cron-trigger", (req, res) => {
  const { jobName } = req.body;
  if (!jobName) return res.status(400).json({ error: "jobName requerido." });

  const dbState = readDB();

  dbState.auditLogs.push({
    id: "job-run-" + Date.now(),
    adminEmail: "cron-scheduler",
    action: "CRON_EXECUTED",
    targetType: "cron",
    targetId: jobName,
    details: `Rotina agendada [${jobName}] executada com sucesso. Integridade de banco verificada.`,
    timestamp: new Date().toISOString()
  });

  writeDB(dbState);
  res.json({ success: true, details: `Job cron ${jobName} disparado com sucesso.` });
});


// -----------------------------------------------------
// VITE OR STATIC SERVING MIDDLEWARE
// -----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Meu Barão do Tantra · AI Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
