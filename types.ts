export interface PracticalStep {
  id: number;
  title: string;
  description: string;
  visualPrompt: string; // Used to generate the image
  isInteractive: boolean;
  question?: string;
  expectedAnswer?: string; // Hidden from user, used for AI context
}

export interface PracticalPlan {
  title: string;
  objective: string;
  field: string;
  ppe: string[];
  tools: string[];
  steps: PracticalStep[];
}

export interface UserAnswer {
  stepId: number;
  question: string;
  userResponse: string;
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  learningTip: string;
}

export interface UserProfile {
  email: string;
  name: string;
  educationLevel: string;
  difficultyPreference: string;
  totalSessions: number;
  averageScore: number;
  strengths: string[];
  weaknesses: string[];
  lastTopic?: string;
}

export interface SessionAnalysis {
  performanceLevel: string; // Excellent, Good, Fair, Needs Improvement
  summary: string;
  keyLearningPoints: string[];
  suggestedNextTopic: string;
  updatedStrengths: string[];
  updatedWeaknesses: string[];
}

export enum AppState {
  LOGIN,
  SIGNUP,
  ONBOARDING,
  HOME,
  LOADING_PLAN,
  PRACTICAL_SESSION,
  ANALYZING_SESSION,
  REVIEW
}

export interface ImageCache {
  [key: string]: string; // URL or Base64
}
