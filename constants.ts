
import { MatchType, RelationshipType, Category, QuizTheme } from './types';

export const THEME_CONFIGS: Record<QuizTheme, { bg: string, card: string, primary: string, accent: string, text: string }> = {
  [QuizTheme.PINK_ROMANCE]: {
    bg: 'linear-gradient(135deg, #fff5f7 0%, #fee2e2 100%)',
    card: 'bg-white/90',
    primary: 'bg-pink-600',
    accent: 'text-pink-600',
    text: 'text-slate-900'
  },
  [QuizTheme.MIDNIGHT_CRUSH]: {
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
    card: 'bg-slate-900/80',
    primary: 'bg-fuchsia-600',
    accent: 'text-fuchsia-400',
    text: 'text-white'
  },
  [QuizTheme.SUNSET_GLOW]: {
    bg: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 50%, #fee2e2 100%)',
    card: 'bg-white/85',
    primary: 'bg-orange-500',
    accent: 'text-orange-600',
    text: 'text-slate-900'
  },
  [QuizTheme.FRESH_BOND]: {
    bg: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    card: 'bg-white/90',
    primary: 'bg-emerald-600',
    accent: 'text-emerald-600',
    text: 'text-slate-900'
  }
};

export const MATCH_TYPES: MatchType[] = [
  {
    label: "Absolute Soulmates 💞",
    emoji: "💝",
    description: "You're written in the stars! Your connection is deep, rare, and truly magical.",
    minScore: 86
  },
  {
    label: "Connected Spirits 🤝",
    emoji: "✨",
    description: "You're definitely vibing! There's a strong spark here and you pay attention.",
    minScore: 61
  },
  {
    label: "Sweet Friends 🙂",
    emoji: "🌸",
    description: "You've got the foundation, but there's a whole world left to discover.",
    minScore: 31
  },
  {
    label: "Mystery Match 🫣",
    emoji: "🧊",
    description: "A beautiful blank slate! Perfect excuse to spend more time together.",
    minScore: 0
  }
];

export const DEFAULT_QUESTIONS = [
  {
    text: "What is my absolute favorite way to spend a Sunday?",
    options: ["Cozy movie marathon", "Adventuring outdoors", "Sleeping in late", "Brunch with friends"],
    category: Category.ABOUT_ME
  },
  {
    text: "If we could teleport anywhere right now, where would I choose?",
    options: ["A quiet cabin", "A bustling city", "A tropical beach", "Snowy mountain"],
    category: Category.DREAMS
  }
];

export const RELATIONSHIP_OPTIONS = Object.values(RelationshipType);
export const CATEGORY_OPTIONS = Object.values(Category);
export const THEME_OPTIONS = Object.values(QuizTheme);
