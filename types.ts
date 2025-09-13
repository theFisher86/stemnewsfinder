
export enum ArticleCategory {
  GRANT = 'Grant',
  NEW_PROGRAM = 'New Program',
  FUNDING = 'Funding',
  AWARD = 'Award',
  OTHER = 'Other'
}

export interface NewsArticle {
  districtName: string;
  title: string;
  url: string;
  sourceName: string;
  publicationDate: string;
  summary: string;
  relevanceScore: number;
  category: ArticleCategory;
  contacts?: { name: string; title: string; }[];
}

export enum MessageRole {
    USER = 'user',
    MODEL = 'model',
}

export interface MessagePart {
    text: string;
}

export interface ChatMessage {
    role: MessageRole;
    parts: MessagePart[];
}

export interface Source {
    uri: string;
    title: string;
}
