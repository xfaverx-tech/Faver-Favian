
export enum View {
  CHAT = 'chat',
  LIVE = 'live',
  IDEAS = 'ideas',
  DOCS = 'docs'
}

export interface Idea {
  id: string;
  title: string;
  content: string;
  timestamp: number;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: string[];
}
