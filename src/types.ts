export interface Team {
  id: number;
  name: string;
  score: number;
  behavior: number;
  color: 'blue' | 'red' | 'green' | 'yellow';
}

export interface Question {
  id: string;
  subject: string;
  category: string;
  text: string;
  options?: string[]; // Multiple choice options, optional for open-ended
  correctAnswer: string;
  difficulty: 'Fácil' | 'Médio' | 'Difícil';
  points: number;
  custom?: boolean;
  imageUrl?: string;
}

export interface PassLog {
  id: string;
  timestamp: string;
  text: string;
  type: 'score_up' | 'score_down' | 'behavior' | 'pass' | 'repass' | 'wrong' | 'correct' | 'forfeit' | 'reset';
}

export interface GameState {
  teams: Team[];
  currentQuestionId: string | null;
  usedQuestionIds: string[];
  passHistory: PassLog[];
  timerDuration: number;
  timerRemaining: number;
  timerRunning: boolean;
  customQuestions: Question[];
  currentTurnTeamId: number | null; // Which team has the question currently
  passCount: number; // 0 = original, 1 = passed, 2 = repassed
  deletedQuestionIds?: string[];
  maxRounds?: number | null; // Null means unlimited
  currentRound?: number;
}
