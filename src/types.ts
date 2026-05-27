export enum PresenceMode {
  OBSERVADOR = "observador",
  GUARDIAO = "guardiao",
  GURU = "guru",
  INTELECTUAL = "intelectual",
  ROMANTICO = "romantico",
  PROVOCADOR = "provocador",
  ESSENCIAL = "essencial"
}

export interface User {
  id: string;
  email: string;
  alias?: string;
  plan: "Free" | "Premium" | "Elite";
  joinedAt: string;
  locked?: boolean;
  lockReason?: string;
  conversationSummary?: string;
  summaryCount?: number;
  isBlocked?: boolean;
}

export interface LegalConsent {
  termsAccepted: boolean;
  privacyAccepted: boolean;
  ageConfirmed: boolean;
  acceptedAt: string;
}

export interface EmotionalAssessment {
  state: string;
  weight: number; // 1-10
  desire: string;
  need: string;
  intention: string;
  completedAt: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  mode: string;
  createdAt: string;
}

export interface UserMemory {
  id: string;
  userId: string;
  type: string;
  content: string;
  emotion: string;
  score: number;
  createdAt: string;
}

export interface ActivePlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  limits: {
    dailyLimit: number;
    description: string;
  };
  features: string[];
}

export interface AdminAuditLog {
  id: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  timestamp: string;
}

export interface AIUsageEvent {
  id: string;
  userId: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  costUsd: number;
  status: string;
  createdAt: string;
}

export interface AppSettings {
  killSwitchActive: boolean;
  killSwitchFreeOnly: boolean;
  personalityDriftFactor: number;
}
