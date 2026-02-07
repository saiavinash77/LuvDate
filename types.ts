
export enum Category {
  ABOUT_ME = 'About Me',
  LOVE = 'Love & Relationship',
  FUN = 'Fun & Random',
  DREAMS = 'Dreams & Future'
}

export enum RelationshipType {
  FRIEND = 'Friend',
  CRUSH = 'Crush',
  PARTNER = 'Partner',
  FAMILY = 'Family'
}

export enum QuizTheme {
  PINK_ROMANCE = 'Pink Romance',
  MIDNIGHT_CRUSH = 'Midnight Crush',
  SUNSET_GLOW = 'Sunset Glow',
  FRESH_BOND = 'Fresh Bond'
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  category: Category;
}

export interface Quiz {
  id: string;
  adminKey: string;
  creatorName: string;
  relationshipType: RelationshipType;
  theme: QuizTheme;
  questions: Question[];
  createdAt: number;
}

export interface Attempt {
  id: string;
  quizId: string;
  playerName: string;
  score: number;
  percentage: number;
  timestamp: number;
  answers: number[];
}

export interface MatchType {
  label: string;
  emoji: string;
  description: string;
  minScore: number;
}
