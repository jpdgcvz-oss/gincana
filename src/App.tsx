import React, { useState, useEffect } from 'react';
import { Award, RotateCcw, ShieldCheck, Play, HelpCircle, Trophy, Sparkles, RefreshCw, Star, Trash2, ChevronDown, ChevronUp, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types & Data
import { GameState, Team, Question, PassLog } from './types';
import { DEFAULT_QUESTIONS } from './questionsData';

// Components
import ScoreCard from './components/ScoreCard';
import Timer from './components/Timer';
import PassRepassPanel from './components/PassRepassPanel';
import PassHistoryLog from './components/PassHistoryLog';
import QuestionManager from './components/QuestionManager';
import ConfirmModal from './components/ConfirmModal';

const LOCAL_STORAGE_KEY = 'gincana_master_game_state_v1';

export default function App() {
  // --- STATE ---
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.teams && parsed.teams.length === 4) {
          // Keep timer paused on restore to avoid sudden count downs
          return {
            ...parsed,
            timerRunning: false,
            maxRounds: parsed.maxRounds !== undefined ? parsed.maxRounds : null,
            currentRound: parsed.currentRound !== undefined ? parsed.currentRound : 1,
          };
        }
      } catch (e) {
        console.error('Erro ao restaurar estado do Local Storage:', e);
      }
    }

    // Default initial game state
    return {
      teams: [
        { id: 1, name: 'Equipe Azul', score: 0, behavior: 0, color: 'blue' },
        { id: 2, name: 'Equipe Vermelha', score: 0, behavior: 0, color: 'red' },
        { id: 3, name: 'Equipe Verde', score: 0, behavior: 0, color: 'green' },
        { id: 4, name: 'Equipe Amarela', score: 0, behavior: 0, color: 'yellow' },
      ],
      currentQuestionId: null,
      usedQuestionIds: [],
      passHistory: [
        {
          id: 'init_log',
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          text: '🎮 Jogo iniciado! Configure os nomes das equipes e selecione uma pergunta.',
          type: 'reset',
        },
      ],
      timerDuration: 40,
      timerRemaining: 40,
      timerRunning: false,
      customQuestions: [],
      currentTurnTeamId: null,
      passCount: 0,
      maxRounds: null,
      currentRound: 1,
    };
  });

  const [lastSaved, setLastSaved] = useState<string>('');
  const [saveFlash, setSaveFlash] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // States for random question category selection (Pergunta Rápida)
  const [selectedSubjectsForRandom, setSelectedSubjectsForRandom] = useState<string[]>([]);
  const [selectedCategoriesForRandom, setSelectedCategoriesForRandom] = useState<string[]>([]);
  const [showRandomCategoriesDropdown, setShowRandomCategoriesDropdown] = useState(false);
  const [expandedSubjectsForRandom, setExpandedSubjectsForRandom] = useState<string[]>([]);

  // Combine default preset questions with user custom questions, excluding deleted ones and those in 'teste' category/subject
  const allQuestions = [...DEFAULT_QUESTIONS, ...gameState.customQuestions].filter(
    (q) => 
      !(gameState.deletedQuestionIds || []).includes(q.id) &&
      q.category?.toLowerCase().trim() !== 'teste' &&
      q.subject?.toLowerCase().trim() !== 'teste'
  );
  const activeQuestion = allQuestions.find((q) => q.id === gameState.currentQuestionId) || null;

  // List of all unique categories in the system
  const allUniqueCategories = Array.from(
    new Set(allQuestions.map((q) => q.category).filter(Boolean))
  );

  // List of all unique subjects in the system
  const allUniqueSubjects = React.useMemo(() => {
    return Array.from(new Set(allQuestions.map((q) => q.subject || 'Ciências')));
  }, [allQuestions]);

  // Group categories by subject for structured rendering
  const categoriesBySubject = React.useMemo(() => {
    const map: Record<string, string[]> = {};
    allQuestions.forEach((q) => {
      const sub = q.subject || 'Ciências';
      const cat = q.category;
      if (cat) {
        if (!map[sub]) {
          map[sub] = [];
        }
        if (!map[sub].includes(cat)) {
          map[sub].push(cat);
        }
      }
    });
    return map;
  }, [allQuestions]);

  // --- AUTOMATIC LOCAL STORAGE SAVE ---
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(gameState));
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLastSaved(now);

    // Subtle flash animation on save
    setSaveFlash(true);
    const timeout = setTimeout(() => setSaveFlash(false), 800);
    return () => clearTimeout(timeout);
  }, [
    gameState.teams,
    gameState.currentQuestionId,
    gameState.usedQuestionIds,
    gameState.passHistory,
    gameState.timerDuration,
    gameState.timerRemaining,
    gameState.timerRunning,
    gameState.customQuestions,
    gameState.currentTurnTeamId,
    gameState.passCount,
    gameState.deletedQuestionIds,
    gameState.maxRounds,
    gameState.currentRound,
  ]);

  // --- TIMER BACKGROUND TICK ENGINE ---
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (gameState.timerRunning && gameState.timerRemaining > 0) {
      interval = setInterval(() => {
        setGameState((prev) => {
          const nextRemaining = prev.timerRemaining - 1;
          const nextRunning = nextRemaining > 0;
          let nextHistory = prev.passHistory;

          // If time expires
          if (nextRemaining === 0) {
            const activeTeam = prev.teams.find((t) => t.id === prev.currentTurnTeamId);
            const teamName = activeTeam ? activeTeam.name : 'Equipe';

            const newLog: PassLog = {
              id: `log_${Date.now()}`,
              timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              text: `⏰ O tempo esgotou para a pergunta da equipe ${teamName}!`,
              type: 'wrong',
            };

            nextHistory = [newLog, ...prev.passHistory];
          }

          return {
            ...prev,
            timerRemaining: nextRemaining,
            timerRunning: nextRunning,
            passHistory: nextHistory,
          };
        });
      }, 1000);
    } else if (gameState.timerRemaining === 0 && gameState.timerRunning) {
      setGameState((prev) => ({ ...prev, timerRunning: false }));
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState.timerRunning, gameState.timerRemaining]);

  // --- HANDLERS ---

  // Timer callbacks
  const handleStartTimer = () => {
    if (gameState.timerRemaining > 0) {
      setGameState((prev) => ({ ...prev, timerRunning: true }));
    }
  };

  const handlePauseTimer = () => {
    setGameState((prev) => ({ ...prev, timerRunning: false }));
  };

  const handleResetTimer = (newDuration?: number) => {
    setGameState((prev) => {
      const duration = newDuration !== undefined ? newDuration : prev.timerDuration;
      return {
        ...prev,
        timerDuration: duration,
        timerRemaining: duration,
        timerRunning: false,
      };
    });
  };

  const handleTimerTick = () => {
    // Ticking is handled directly by the background useEffect interval to guarantee perfect state sync
  };

  // Team score adjustments
  const handleUpdateScore = (teamId: number, change: number) => {
    setGameState((prev) => {
      const updatedTeams = prev.teams.map((t) => {
        if (t.id === teamId) {
          const nextScore = Math.max(0, t.score + change);
          return { ...t, score: nextScore };
        }
        return t;
      });

      const team = prev.teams.find((t) => t.id === teamId);
      const teamName = team ? team.name : `Equipe ${teamId}`;
      const symbol = change > 0 ? '📈' : '📉';

      const newLog: PassLog = {
        id: `log_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: `${symbol} Pontuação da equipe ${teamName} alterada: ${change > 0 ? '+' : ''}${change} pontos. (Total: ${Math.max(0, (team?.score || 0) + change)} pts)`,
        type: change > 0 ? 'score_up' : 'score_down',
      };

      return {
        ...prev,
        teams: updatedTeams,
        passHistory: [newLog, ...prev.passHistory],
      };
    });
  };

  // Team behavior adjustments
  const handleUpdateBehavior = (teamId: number, change: number) => {
    setGameState((prev) => {
      const updatedTeams = prev.teams.map((t) => {
        if (t.id === teamId) {
          return { ...t, behavior: t.behavior + change };
        }
        return t;
      });

      const team = prev.teams.find((t) => t.id === teamId);
      const teamName = team ? team.name : `Equipe ${teamId}`;
      const starSymbol = change > 0 ? '⭐' : '⚠️';
      const actionText = change > 0 ? 'bonificado por bom comportamento' : 'penalizado por comportamento inadequado';

      const newLog: PassLog = {
        id: `log_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: `${starSymbol} ${teamName} foi ${actionText}. (${change > 0 ? '+' : ''}${change} estrela, total: ${(team?.behavior || 0) + change})`,
        type: 'behavior',
      };

      return {
        ...prev,
        teams: updatedTeams,
        passHistory: [newLog, ...prev.passHistory],
      };
    });
  };

  // Team renames
  const handleRenameTeam = (teamId: number, newName: string) => {
    setGameState((prev) => {
      const oldTeam = prev.teams.find((t) => t.id === teamId);
      const oldName = oldTeam ? oldTeam.name : `Equipe ${teamId}`;

      const updatedTeams = prev.teams.map((t) => {
        if (t.id === teamId) {
          return { ...t, name: newName };
        }
        return t;
      });

      const newLog: PassLog = {
        id: `log_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: `🏷️ Equipe "${oldName}" renomeada para "${newName}".`,
        type: 'score_up',
      };

      return {
        ...prev,
        teams: updatedTeams,
        passHistory: [newLog, ...prev.passHistory],
      };
    });
  };

  // Turn settings
  const handleSelectTurnTeam = (teamId: number) => {
    setGameState((prev) => ({
      ...prev,
      currentTurnTeamId: teamId,
      timerRunning: true, // Start timer automatically when team is chosen
    }));
  };

  // Select question to play
  const handleSelectQuestion = (question: Question) => {
    setGameState((prev) => {
      const isAlreadyUsed = prev.usedQuestionIds.includes(question.id);

      const newLog: PassLog = {
        id: `log_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: `❓ Pergunta de ${question.subject || 'Ciências'} (${question.category}) [${question.difficulty} - ${question.points} pts] selecionada. ${
          isAlreadyUsed ? '⚠️ (Esta pergunta já foi usada anteriormente)' : ''
        }`,
        type: 'reset',
      };

      return {
        ...prev,
        currentQuestionId: question.id,
        currentTurnTeamId: null, // Reset active team turn until chosen
        passCount: 0, // Reset pass tier
        timerRemaining: prev.timerDuration, // Reload timer
        timerRunning: true, // Start timer automatically as soon as question is selected
        passHistory: [newLog, ...prev.passHistory],
      };
    });
  };

  // Dismiss question
  const handleClearQuestion = () => {
    setGameState((prev) => ({
      ...prev,
      currentQuestionId: null,
      currentTurnTeamId: null,
      passCount: 0,
      timerRunning: false,
    }));
  };

  // Add custom question
  const handleAddCustomQuestion = (newQ: Omit<Question, 'id'>) => {
    setGameState((prev) => {
      const customId = `custom_${Date.now()}`;
      const createdQuestion: Question = {
        ...newQ,
        id: customId,
      };

      const newLog: PassLog = {
        id: `log_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: `💡 Nova pergunta customizada criada: "${createdQuestion.text.substring(0, 30)}..." na matéria de ${createdQuestion.subject || 'Ciências'} - ${createdQuestion.category}.`,
        type: 'score_up',
      };

      return {
        ...prev,
        customQuestions: [...prev.customQuestions, createdQuestion],
        passHistory: [newLog, ...prev.passHistory],
      };
    });
  };

  // Remove question
  const handleRemoveQuestion = (id: string) => {
    setGameState((prev) => {
      const currentDeleted = prev.deletedQuestionIds || [];
      const updatedDeleted = [...currentDeleted, id];
      
      // If the question being deleted is the currently active question, clear it too!
      const isCurrent = prev.currentQuestionId === id;
      const nextCurrentQuestionId = isCurrent ? null : prev.currentQuestionId;
      const nextCurrentTurnTeamId = isCurrent ? null : prev.currentTurnTeamId;
      const nextPassCount = isCurrent ? 0 : prev.passCount;
      const nextTimerRunning = isCurrent ? false : prev.timerRunning;

      return {
        ...prev,
        deletedQuestionIds: updatedDeleted,
        currentQuestionId: nextCurrentQuestionId,
        currentTurnTeamId: nextCurrentTurnTeamId,
        passCount: nextPassCount,
        timerRunning: nextTimerRunning,
      };
    });
  };

  // Referee actions (Correct, Wrong, Pass, Repass, Forfeit)
  const handleRefereeAction = (
    type: 'correct' | 'wrong' | 'pass' | 'repass' | 'forfeit',
    targetTeamId?: number
  ) => {
    if (!activeQuestion || !gameState.currentTurnTeamId) return;

    const currentTeam = gameState.teams.find((t) => t.id === gameState.currentTurnTeamId);
    const teamName = currentTeam ? currentTeam.name : 'Equipe';

    setGameState((prev) => {
      let nextTeams = [...prev.teams];
      let nextUsedQuestionIds = [...prev.usedQuestionIds];
      let nextCurrentQuestionId = prev.currentQuestionId;
      let nextCurrentTurnTeamId = prev.currentTurnTeamId;
      let nextPassCount = prev.passCount;
      let nextTimerRunning = false;
      let nextTimerRemaining = prev.timerDuration;
      let newLogText = '';
      let logType: PassLog['type'] = 'correct';

      const questionPoints = activeQuestion.points;

      if (type === 'correct') {
        const extraPoints = prev.timerRemaining < 15 ? 5 : 0;
        const totalPointsAwarded = questionPoints + extraPoints;

        // Correct answer! Earn full points (plus optional extra points for low time)
        nextTeams = prev.teams.map((t) => {
          if (t.id === prev.currentTurnTeamId) {
            return { ...t, score: t.score + totalPointsAwarded };
          }
          return t;
        });

        if (extraPoints > 0) {
          newLogText = `🎉 ${teamName} acertou a resposta de ${activeQuestion.subject || 'Ciências'} (${activeQuestion.category}) com tempo apertado (${prev.timerRemaining}s)! Ganhou +${questionPoints} pontos + 5 pontos extras (Tempo < 15s).`;
        } else {
          newLogText = `🎉 ${teamName} acertou a resposta de ${activeQuestion.subject || 'Ciências'} (${activeQuestion.category})! Ganhou +${questionPoints} pontos.`;
        }
        logType = 'correct';

        // Lock question as used
        if (prev.currentQuestionId && !nextUsedQuestionIds.includes(prev.currentQuestionId)) {
          nextUsedQuestionIds.push(prev.currentQuestionId);
        }

        // Reset question board
        nextCurrentQuestionId = null;
        nextCurrentTurnTeamId = null;
        nextPassCount = 0;
      } else if (type === 'wrong') {
        // Wrong answer! 0 points (and lock question)
        newLogText = `❌ ${teamName} errou a resposta de ${activeQuestion.subject || 'Ciências'} (${activeQuestion.category})! (0 pontos)`;
        logType = 'wrong';

        if (prev.currentQuestionId && !nextUsedQuestionIds.includes(prev.currentQuestionId)) {
          nextUsedQuestionIds.push(prev.currentQuestionId);
        }

        // Reset question board
        nextCurrentQuestionId = null;
        nextCurrentTurnTeamId = null;
        nextPassCount = 0;
      } else if (type === 'pass' && targetTeamId) {
        // Pass question
        const targetTeam = prev.teams.find((t) => t.id === targetTeamId);
        const targetName = targetTeam ? targetTeam.name : `Equipe ${targetTeamId}`;

        nextCurrentTurnTeamId = targetTeamId;
        nextPassCount = 1;
        nextTimerRunning = true; // start automatically
        nextTimerRemaining = prev.timerDuration; // reload full timer

        newLogText = `↪️ ${teamName} PASSOU a pergunta para ${targetName}.`;
        logType = 'pass';
      } else if (type === 'repass' && targetTeamId) {
        // Repass question
        const targetTeam = prev.teams.find((t) => t.id === targetTeamId);
        const targetName = targetTeam ? targetTeam.name : `Equipe ${targetTeamId}`;

        nextCurrentTurnTeamId = targetTeamId;
        nextPassCount = 2;
        nextTimerRunning = true; // start automatically
        nextTimerRemaining = prev.timerDuration;

        newLogText = `🔁 ${teamName} REPASSOU a pergunta para ${targetName}.`;
        logType = 'repass';
      } else if (type === 'forfeit') {
        // Failed repass (Pagar Mico / Forfeit)
        // Subtract half of the points as penalty
        const penalty = Math.floor(questionPoints / 2);
        nextTeams = prev.teams.map((t) => {
          if (t.id === prev.currentTurnTeamId) {
            return { ...t, score: Math.max(0, t.score - penalty) };
          }
          return t;
        });

        newLogText = `🤡 ${teamName} errou na pergunta repassada e vai pagar o mico! Perdeu -${penalty} pontos.`;
        logType = 'forfeit';

        if (prev.currentQuestionId && !nextUsedQuestionIds.includes(prev.currentQuestionId)) {
          nextUsedQuestionIds.push(prev.currentQuestionId);
        }

        // Reset question board
        nextCurrentQuestionId = null;
        nextCurrentTurnTeamId = null;
        nextPassCount = 0;
      }

      const newLog: PassLog = {
        id: `log_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: newLogText,
        type: logType,
      };

      const wasFinalized = prev.currentQuestionId !== null && nextCurrentQuestionId === null;
      const nextCurrentRound = wasFinalized ? (prev.currentRound || 1) + 1 : (prev.currentRound || 1);

      return {
        ...prev,
        teams: nextTeams,
        usedQuestionIds: nextUsedQuestionIds,
        currentQuestionId: nextCurrentQuestionId,
        currentTurnTeamId: nextCurrentTurnTeamId,
        passCount: nextPassCount,
        timerRunning: nextTimerRunning,
        timerRemaining: nextTimerRemaining,
        passHistory: [newLog, ...prev.passHistory],
        currentRound: nextCurrentRound,
      };
    });
  };

  // Launch a random unused question
  const handleRandomQuestion = () => {
    let unused = allQuestions.filter((q) => !gameState.usedQuestionIds.includes(q.id));
    
    // Filter by selected subjects if any are specified
    if (selectedSubjectsForRandom.length > 0) {
      unused = unused.filter((q) => selectedSubjectsForRandom.includes(q.subject || 'Ciências'));
    }

    // Filter by selected categories if any are specified
    if (selectedCategoriesForRandom.length > 0) {
      unused = unused.filter((q) => selectedCategoriesForRandom.includes(q.category));
    }

    if (unused.length === 0) {
      if (selectedSubjectsForRandom.length > 0 || selectedCategoriesForRandom.length > 0) {
        alert('Não há mais questões não utilizadas com os filtros selecionados (Matéria/Categoria) para o sorteio rápido!');
      } else {
        alert('Parabéns! Todas as questões do banco já foram utilizadas. Você pode cadastrar novas questões customizadas!');
      }
      return;
    }

    // --- GARANTIR ALEATORIEDADE E ALTA PROBABILIDADE PARA DESAFIOS ---
    // Separa as questões de "Desafio" para dar uma probabilidade significativamente maior de sorteio (40% de chance se houver alguma não utilizada)
    const desafioUnused = unused.filter((q) => q.subject === 'Desafio');
    const otherUnused = unused.filter((q) => q.subject !== 'Desafio');

    let selectedQuestion;
    if (desafioUnused.length > 0 && otherUnused.length > 0) {
      if (Math.random() < 0.40) { // 40% de chance para Desafio
        const randomIndex = Math.floor(Math.random() * desafioUnused.length);
        selectedQuestion = desafioUnused[randomIndex];
      } else { // 60% para as outras
        const randomIndex = Math.floor(Math.random() * otherUnused.length);
        selectedQuestion = otherUnused[randomIndex];
      }
    } else {
      // Se apenas houver em um dos grupos, escolhe diretamente do que sobrou
      const randomIndex = Math.floor(Math.random() * unused.length);
      selectedQuestion = unused[randomIndex];
    }

    handleSelectQuestion(selectedQuestion);
  };

  // Reset entire match
  const handleResetGame = () => {
    setGameState((prev) => ({
      teams: [
        { id: 1, name: 'Equipe Azul', score: 0, behavior: 0, color: 'blue' },
        { id: 2, name: 'Equipe Vermelha', score: 0, behavior: 0, color: 'red' },
        { id: 3, name: 'Equipe Verde', score: 0, behavior: 0, color: 'green' },
        { id: 4, name: 'Equipe Amarela', score: 0, behavior: 0, color: 'yellow' },
      ],
      currentQuestionId: null,
      usedQuestionIds: [],
      passHistory: [
        {
          id: `reset_${Date.now()}`,
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          text: '🔄 Nova partida iniciada. Todos os placares e históricos foram resetados!',
          type: 'reset',
        },
      ],
      timerDuration: prev.timerDuration,
      timerRemaining: prev.timerDuration,
      timerRunning: false,
      customQuestions: prev.customQuestions, // Preserve custom questions
      currentTurnTeamId: null,
      passCount: 0,
      deletedQuestionIds: prev.deletedQuestionIds,
      maxRounds: prev.maxRounds,
      currentRound: 1,
    }));
    setConfirmResetOpen(false);
  };

  // Clear log history
  const handleClearLogs = () => {
    setGameState((prev) => ({
      ...prev,
      passHistory: [],
    }));
  };

  // --- DERIVE LEADERBOARD ---
  // Rank by highest Score first, then tiebreak by behavior points, then ID
  const rankedTeams = [...gameState.teams].sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    if (b.behavior !== a.behavior) {
      return b.behavior - a.behavior;
    }
    return a.id - b.id; // stable fallback
  });

  const getTeamRank = (teamId: number) => {
    return rankedTeams.findIndex((t) => t.id === teamId) + 1;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col pb-12 antialiased">
      {/* 1. Header & Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 py-3 sm:px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Logo Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-display font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 leading-none">
                Placar de Gincana
              </h1>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mt-1">
                Escolar &amp; Gincana Master
              </span>
            </div>
          </div>

          {/* Auto-Save Status & Control Buttons */}
          <div className="flex items-center space-x-4 flex-wrap justify-center sm:justify-end gap-y-2">
            {/* SAVED AUTOMATICALLY STATUS */}
            <div className="flex items-center space-x-2 bg-slate-800/80 border border-slate-700/80 px-3 py-1.5 rounded-xl">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 bg-emerald-500 transition-all duration-300 ${saveFlash ? 'scale-150' : ''}`}></span>
              </span>
              <div className="text-left leading-tight">
                <span className="text-[10px] font-bold text-emerald-400 block">
                  Jogo salvo automaticamente
                </span>
                <span className="text-[8px] font-mono text-slate-400">
                  Sincronizado às {lastSaved || '--:--:--'}
                </span>
              </div>
            </div>

            {/* CONTROLE DE RODADAS */}
            <div className="flex items-center space-x-2 bg-slate-800/80 border border-slate-700/80 px-3 py-1.5 rounded-xl">
              <div className="text-left leading-tight pr-2.5 border-r border-slate-700/80 flex items-center space-x-1.5">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">
                    Rodada
                  </span>
                  <span className="text-sm font-black text-white font-mono leading-none">
                    {gameState.currentRound || 1}
                    <span className="text-slate-500 text-xs font-normal">
                      {gameState.maxRounds ? ` / ${gameState.maxRounds}` : ' / ♾️'}
                    </span>
                  </span>
                </div>
                <div className="flex flex-col">
                  <button
                    onClick={() => setGameState(prev => ({ ...prev, currentRound: Math.min((prev.currentRound || 1) + 1, prev.maxRounds ? prev.maxRounds + 1 : 999) }))}
                    className="p-0.5 hover:bg-slate-700/60 text-slate-400 hover:text-white rounded transition-colors"
                    title="Aumentar Rodada"
                  >
                    <ChevronUp className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => setGameState(prev => ({ ...prev, currentRound: Math.max(1, (prev.currentRound || 1) - 1) }))}
                    className="p-0.5 hover:bg-slate-700/60 text-slate-400 hover:text-white rounded transition-colors"
                    title="Diminuir Rodada"
                  >
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <label className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">
                  Limite
                </label>
                <select
                  value={gameState.maxRounds === null || gameState.maxRounds === undefined ? 'infinite' : gameState.maxRounds}
                  onChange={(e) => {
                    const val = e.target.value;
                    setGameState((prev) => ({
                      ...prev,
                      maxRounds: val === 'infinite' ? null : Number(val),
                    }));
                  }}
                  className="bg-slate-950 border border-slate-750 text-[10px] font-black text-slate-200 rounded px-1.5 py-0.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="infinite">Sem Limite</option>
                  <option value="5">5 Rodadas</option>
                  <option value="10">10 Rodadas</option>
                  <option value="15">15 Rodadas</option>
                  <option value="20">20 Rodadas</option>
                  <option value="25">25 Rodadas</option>
                  <option value="30">30 Rodadas</option>
                  <option value="40">40 Rodadas</option>
                  <option value="50">50 Rodadas</option>
                </select>
              </div>
            </div>

            {/* QUICK RANDOM QUESTION TRIGGER */}
            <div className="relative flex items-center bg-indigo-950/30 border border-indigo-900/60 rounded-xl p-1 gap-1">
              {/* Category selector dropdown trigger */}
              <button
                onClick={() => setShowRandomCategoriesDropdown(!showRandomCategoriesDropdown)}
                className="flex items-center space-x-1 px-2.5 py-1.5 text-[11px] font-bold text-indigo-200 hover:bg-indigo-950/60 rounded-lg transition-all"
                title="Filtrar matérias/categorias para o sorteio rápido"
              >
                <span>Filtro: </span>
                <span className="text-white underline decoration-dotted underline-offset-2 max-w-[120px] truncate">
                  {selectedSubjectsForRandom.length === 0 && selectedCategoriesForRandom.length === 0
                    ? 'Tudo'
                    : selectedSubjectsForRandom.length > 0 && selectedCategoriesForRandom.length > 0
                    ? `${selectedSubjectsForRandom.length} Mat. / ${selectedCategoriesForRandom.length} Cat.`
                    : selectedSubjectsForRandom.length > 0
                    ? `${selectedSubjectsForRandom.length === 1 ? selectedSubjectsForRandom[0] : `${selectedSubjectsForRandom.length} Matérias`}`
                    : `${selectedCategoriesForRandom.length === 1 ? selectedCategoriesForRandom[0] : `${selectedCategoriesForRandom.length} Categorias`}`}
                </span>
                <ChevronDown className="h-3 w-3 text-indigo-400" />
              </button>

              <div className="w-[1px] h-4 bg-indigo-900/60" />

              {/* Draw button */}
              <button
                onClick={handleRandomQuestion}
                className="flex items-center space-x-1 px-3 py-1.5 text-xs font-black text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-all shadow-md shadow-indigo-950/50"
                title="Sorteia uma pergunta das matérias/categorias escolhidas"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Pergunta Rápida</span>
              </button>

              {/* Dropdown body */}
              {showRandomCategoriesDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowRandomCategoriesDropdown(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-64 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-3 z-50 space-y-2 max-h-80 overflow-y-auto animate-fadeIn">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                        Filtros para Sorteio
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSubjectsForRandom([]);
                          setSelectedCategoriesForRandom([]);
                        }}
                        className="text-[9px] text-indigo-400 hover:text-indigo-300 font-bold uppercase"
                      >
                        Limpar Tudo
                      </button>
                    </div>

                    <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                      {(Object.entries(categoriesBySubject) as [string, string[]][]).map(([sub, cats]) => {
                        const isExpanded = expandedSubjectsForRandom.includes(sub);
                        const isSubjectChecked = selectedSubjectsForRandom.includes(sub);
                        return (
                          <div key={sub} className="space-y-1">
                            {/* Subject Header with Checkbox and Expand Arrow */}
                            <div className="flex items-center justify-between hover:bg-slate-800/35 rounded pl-1.5 pr-1 py-1 border-l-2 border-indigo-500/50 transition-colors">
                              <label className="flex items-center space-x-2 cursor-pointer flex-1 text-left">
                                <input
                                  type="checkbox"
                                  checked={isSubjectChecked}
                                  onChange={() => {
                                    if (isSubjectChecked) {
                                      // Unchecking the subject: remove from selection
                                      const newSubjects = selectedSubjectsForRandom.filter((s) => s !== sub);
                                      setSelectedSubjectsForRandom(newSubjects);
                                      
                                      // If we now have some subjects left, filter categories to only keep those belonging to remaining subjects
                                      if (newSubjects.length > 0) {
                                        const allowedCategories = newSubjects.flatMap((s) => categoriesBySubject[s] || []);
                                        setSelectedCategoriesForRandom(prev => prev.filter(cat => allowedCategories.includes(cat)));
                                      }
                                    } else {
                                      // Checking a new subject: add it to the selected list
                                      const newSubjects = [...selectedSubjectsForRandom, sub];
                                      setSelectedSubjectsForRandom(newSubjects);
                                      
                                      // Expand it automatically so the user can easily see its categories
                                      if (!expandedSubjectsForRandom.includes(sub)) {
                                        setExpandedSubjectsForRandom([...expandedSubjectsForRandom, sub]);
                                      }
                                      
                                      // Keep only selected categories that belong to the new list of selected subjects
                                      const allowedCategories = newSubjects.flatMap((s) => categoriesBySubject[s] || []);
                                      setSelectedCategoriesForRandom(prev => prev.filter(cat => allowedCategories.includes(cat)));
                                    }
                                  }}
                                  className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-950 h-3 w-3"
                                />
                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider truncate select-none max-w-[150px]" title={sub}>
                                  {sub}
                                </span>
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  if (isExpanded) {
                                    setExpandedSubjectsForRandom(expandedSubjectsForRandom.filter((s) => s !== sub));
                                  } else {
                                    setExpandedSubjectsForRandom([...expandedSubjectsForRandom, sub]);
                                  }
                                }}
                                className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white"
                                title="Expandir categorias"
                              >
                                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                              </button>
                            </div>
                            
                            {/* Categories within this Subject - Only shown if expanded */}
                            {isExpanded && (
                              <div className="space-y-0.5 pl-4 border-l border-slate-800/60 ml-2.5 animate-fadeIn">
                                {cats.map((cat) => {
                                  const isChecked = selectedCategoriesForRandom.includes(cat);
                                  const isCatDisabled = selectedSubjectsForRandom.length > 0 && !selectedSubjectsForRandom.includes(sub);
                                  return (
                                    <label
                                      key={cat}
                                      className={`flex items-start space-x-2 p-1 rounded cursor-pointer transition-colors text-left ${
                                        isCatDisabled ? 'opacity-30 cursor-not-allowed' : 'hover:bg-slate-850'
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        disabled={isCatDisabled}
                                        onChange={() => {
                                          if (isCatDisabled) return;
                                          if (isChecked) {
                                            setSelectedCategoriesForRandom(
                                              selectedCategoriesForRandom.filter((c) => c !== cat)
                                            );
                                          } else {
                                            setSelectedCategoriesForRandom([...selectedCategoriesForRandom, cat]);
                                          }
                                        }}
                                        className="mt-0.5 rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-950 h-3 w-3 disabled:opacity-50"
                                      />
                                      <span className="text-[10px] text-slate-400 font-medium leading-tight select-none">
                                        {cat}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* RESET / NEW GAME BUTTON */}
            <button
              onClick={() => setConfirmResetOpen(true)}
              className="flex items-center space-x-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl border-b-4 border-rose-800 transition-all active:border-b-0 active:translate-y-0.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Nova Partida</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Dashboard Bento Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 w-full flex-1 grid grid-cols-1 gap-6">
        
        {/* ROW 1: The 4 Teams (Prominent Cards) */}
        <section id="teams-scoreboard" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {gameState.teams.map((team) => (
            <ScoreCard
              key={team.id}
              team={team}
              rank={getTeamRank(team.id)}
              onUpdateScore={(change) => handleUpdateScore(team.id, change)}
              onUpdateBehavior={(change) => handleUpdateBehavior(team.id, change)}
              onRename={(newName) => handleRenameTeam(team.id, newName)}
              isCurrentTurn={gameState.currentTurnTeamId === team.id}
              onSelectTurn={() => handleSelectTurnTeam(team.id)}
            />
          ))}
        </section>

        {/* ROW 2: Interactive referee console & Timer */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Question & Pass controller */}
          <div className="lg:col-span-2">
            <PassRepassPanel
              currentQuestion={activeQuestion}
              teams={gameState.teams}
              currentTurnTeamId={gameState.currentTurnTeamId}
              passCount={gameState.passCount}
              onAction={handleRefereeAction}
              onSelectInitialTeam={handleSelectTurnTeam}
              onClearQuestion={handleClearQuestion}
              onRemoveQuestion={handleRemoveQuestion}
              onPauseTimer={handlePauseTimer}
            />
          </div>

          {/* Round Timer Card */}
          <div className="h-full">
            <Timer
              duration={gameState.timerDuration}
              remaining={gameState.timerRemaining}
              isRunning={gameState.timerRunning}
              onStart={handleStartTimer}
              onPause={handlePauseTimer}
              onReset={handleResetTimer}
              onTick={handleTimerTick}
            />
          </div>
        </section>

        {/* ROW 3: Dynamic Leaderboard, Activity Logs, and Question Bank */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Question bank selection */}
          <div className="lg:col-span-2 flex flex-col h-full">
            <QuestionManager
              questions={allQuestions}
              usedQuestionIds={gameState.usedQuestionIds}
              currentQuestionId={gameState.currentQuestionId}
              onSelectQuestion={handleSelectQuestion}
              onAddCustomQuestion={handleAddCustomQuestion}
              onRemoveQuestion={handleRemoveQuestion}
            />
          </div>

          {/* Right Column: Dynamic Ranking Table & Action History */}
          <div className="space-y-6 flex flex-col justify-between">
            {/* Dynamic Live Leaderboard Panel */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl backdrop-blur-sm">
              <h3 className="text-sm font-display font-bold text-slate-300 tracking-wide uppercase flex items-center mb-4 pb-2 border-b border-slate-800">
                <Trophy className="h-4 w-4 mr-1.5 text-yellow-500" /> Classificação Geral (Ranking)
              </h3>
              <div className="space-y-3">
                {rankedTeams.map((team, idx) => {
                  const rankStyles = [
                    {
                      bg: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300',
                      badge: 'Líder'
                    },
                    {
                      bg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
                      badge: '2º Lugar'
                    },
                    {
                      bg: 'bg-slate-800/40 border-slate-700/30 text-slate-300',
                      badge: '3º Lugar'
                    },
                    {
                      bg: 'bg-slate-800/20 border-slate-700/20 text-slate-400',
                      badge: '4º Lugar'
                    }
                  ];
                  const currentStyle = rankStyles[idx] || rankStyles[3];
                  return (
                    <div
                      key={team.id}
                      className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${currentStyle.bg}`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70">
                            {currentStyle.badge}
                          </span>
                          <span className="text-sm font-black uppercase text-white">
                            {team.name}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            Comportamento: <span className={team.behavior >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                              {team.behavior >= 0 ? `+${team.behavior}` : team.behavior}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-2xl font-black text-white font-mono">{team.score}</span>
                        <span className="text-[9px] font-mono text-slate-400 block">Pontos</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Log Panel */}
            <div className="flex-1">
              <PassHistoryLog logs={gameState.passHistory} onClearLogs={handleClearLogs} />
            </div>
          </div>
        </section>

      </main>

      {/* Footer Status Bar matching the Vibrant Palette theme */}
      <footer className="mt-8 max-w-7xl mx-auto w-full px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 uppercase font-bold tracking-widest border-t border-slate-800 pt-6 pb-8 gap-3">
        <div className="flex gap-6">
          <span>Sessão: Partida Escolar #402</span>
          <span>Estado: Restaura do Ponto de Parada</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          Modo Offline Ativo (Cache Local)
        </div>
      </footer>

      {/* CONFIRMATION MODALS */}
      <ConfirmModal
        isOpen={confirmResetOpen}
        title="Apagar dados e reiniciar jogo?"
        message="Aviso: Esta ação irá limpar permanentemente o placar, os nomes das equipes, os pontos de comportamento e todo o histórico da partida. Esta operação não pode ser desfeita!"
        confirmText="Sim, Reiniciar"
        cancelText="Voltar ao Jogo"
        type="danger"
        onConfirm={handleResetGame}
        onCancel={() => setConfirmResetOpen(false)}
      />

      {/* GINCANA OVER / PODIUM SCREEN MODAL */}
      <AnimatePresence>
        {gameState.maxRounds !== null && gameState.maxRounds !== undefined && (gameState.currentRound || 1) > gameState.maxRounds && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative max-w-lg w-full bg-slate-900 border-2 border-indigo-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-6 overflow-hidden my-8"
            >
              {/* Glow accents */}
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex flex-col items-center">
                <motion.div
                  animate={{ rotate: [0, -8, 8, -8, 8, 0], scale: [1, 1.05, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20 mb-3"
                >
                  <Trophy className="h-9 w-9 text-slate-950" />
                </motion.div>
                <h2 className="text-2xl sm:text-3xl font-display font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-200 to-indigo-400">
                  Gincana Finalizada!
                </h2>
                <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mt-1">
                  Placar Final Oficial • {gameState.maxRounds} Rodadas Jogadas
                </p>
              </div>

              {/* Podium Display */}
              <div className="space-y-2.5 my-2 text-left">
                {rankedTeams.map((team, idx) => {
                  const placeColors = [
                    'bg-amber-500/10 border-amber-500/40 text-amber-300', // Gold
                    'bg-slate-300/10 border-slate-400/30 text-slate-200', // Silver
                    'bg-amber-700/10 border-amber-600/30 text-amber-400', // Bronze
                    'bg-slate-800/30 border-slate-700/20 text-slate-400', // 4th
                  ];
                  const placeIcons = ['🥇', '🥈', '🥉', '🎖️'];
                  const style = placeColors[idx] || placeColors[3];
                  return (
                    <motion.div
                      key={team.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.15 }}
                      className={`flex items-center justify-between p-3 rounded-2xl border ${style}`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl font-bold leading-none">{placeIcons[idx] || '•'}</span>
                        <div>
                          <span className="text-[9px] font-mono text-slate-400 block uppercase font-bold">
                            {idx + 1}º Lugar
                          </span>
                          <span className="text-sm font-black uppercase text-white">
                            {team.name}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-black text-white font-mono">{team.score}</span>
                        <span className="text-[9px] font-mono text-slate-400 block uppercase">Pontos</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Action options */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={handleResetGame}
                  className="flex-1 px-5 py-3 text-xs font-black text-slate-950 bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 rounded-xl shadow-lg transition-all transform active:scale-95 text-center uppercase tracking-wider"
                >
                  Nova Partida
                </button>
                <button
                  onClick={() => {
                    setGameState((prev) => ({
                      ...prev,
                      maxRounds: null, // Clear limit so they can keep playing
                    }));
                  }}
                  className="flex-1 px-5 py-3 text-xs font-black text-white bg-slate-800 hover:bg-slate-750 rounded-xl border border-slate-700 transition-all transform active:scale-95 text-center uppercase tracking-wider"
                >
                  Continuar Jogando ♾️
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
