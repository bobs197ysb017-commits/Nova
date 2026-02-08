export enum AppMode {
  FAST = 'FAST',
  SMART_SEARCH = 'SMART_SEARCH',
  DEEP_THINK = 'DEEP_THINK',
  LOCAL_GUIDE = 'LOCAL_GUIDE',
  IMAGE_GEN = 'IMAGE_GEN',
}

export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
}

export interface User {
  id: string;
  email: string;
  name: string;
  password: string; // Stored locally for demo purposes
}

export interface AppSettings {
  language: 'en' | 'ar' | 'fr' | 'de';
  theme: 'dark' | 'light';
  locationMode: 'auto' | 'manual';
  manualLocation?: string;
  accentColor: 'default' | 'sunset' | 'forest' | 'ocean';
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  messages: ChatMessage[];
  timestamp: number;
}

export interface Attachment {
  type: 'image' | 'video' | 'audio';
  mimeType: string;
  data: string; // Base64
  url?: string; // For display
  name?: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    source?: string;
  };
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  attachments?: Attachment[];
  timestamp: number;
  isThinking?: boolean;
  groundingChunks?: GroundingChunk[];
  imageGenerated?: string; // Base64 of generated image
  error?: boolean;
}

export interface ModelConfig {
  temperature?: number;
  topK?: number;
  topP?: number;
  maxOutputTokens?: number;
  thinkingBudget?: number;
}