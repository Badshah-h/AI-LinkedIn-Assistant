export interface User {
  id: string;
  email: string;
  name: string;
}

export interface UserSettings {
  id: string;
  userId: string;
  autoPostEnabled: boolean;
  hybridEnabled: boolean;
  minHoursBetweenPosts: number;
  defaultTone: string;
  defaultLanguage: string;
  createdAt: string;
  updatedAt: string;
}

export interface AiProvider {
  id: string;
  userId: string;
  name: string;
  apiKey: string;
  model: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LinkedinAccount {
  connected: boolean;
  profileName?: string;
  profileUrl?: string;
  expiresAt?: string;
  needsReconnect?: boolean;
}

export interface RiskFlag {
  type: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
}

export interface Post {
  id: string;
  userId: string;
  status: 'draft' | 'pending_review' | 'scheduled' | 'posted' | 'rejected' | 'failed';
  rawPrompt: string;
  draftText: string;
  finalText: string | null;
  route: 'AUTO' | 'HUMAN';
  needsHumanReview: boolean;
  qualityScore: number;
  riskFlags: RiskFlag[];
  linkedinPostId: string | null;
  postedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
