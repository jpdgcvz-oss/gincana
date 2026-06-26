import React, { useState } from 'react';
import { CheckCircle, XCircle, ArrowRight, CornerDownRight, HelpCircle, Eye, EyeOff, Award, HelpCircle as InfoIcon, Trash2 } from 'lucide-react';
import { Team, Question, PassLog } from '../types';

interface PassRepassPanelProps {
  currentQuestion: Question | null;
  teams: Team[];
  currentTurnTeamId: number | null;
  passCount: number;
  onAction: (
    type: 'correct' | 'wrong' | 'pass' | 'repass' | 'forfeit',
    targetTeamId?: number
  ) => void;
  onSelectInitialTeam: (teamId: number) => void;
  onClearQuestion: () => void;
  onRemoveQuestion?: (id: string) => void;
  onPauseTimer?: () => void;
}

export default function PassRepassPanel({
  currentQuestion,
  teams,
  currentTurnTeamId,
  passCount,
  onAction,
  onSelectInitialTeam,
  onClearQuestion,
  onRemoveQuestion,
  onPauseTimer,
}: PassRepassPanelProps) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectingTargetFor, setSelectingTargetFor] = useState<'pass' | 'repass' | null>(null);

  // Dynamically shuffle options so they don't always appear in the same position/letter!
  const shuffledOptions = React.useMemo(() => {
    if (!currentQuestion?.options || currentQuestion.options.length === 0) return [];
    const opts = [...currentQuestion.options];
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return opts;
  }, [currentQuestion?.id, currentQuestion?.options]);

  if (!currentQuestion) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px] shadow-xl backdrop-blur-sm">
        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center text-slate-400 mb-4 animate-pulse">
          <HelpCircle className="h-8 w-8" />
        </div>
        <h3 className="font-display font-bold text-lg text-slate-200">
          Nenhuma questão selecionada
        </h3>
        <p className="text-sm text-slate-400 mt-2 max-w-sm">
          Escolha uma questão no banco de dados abaixo ou gere uma questão aleatória para iniciar a rodada!
        </p>
      </div>
    );
  }

  // Find active team
  const currentTeam = teams.find((t) => t.id === currentTurnTeamId);

  // Filter teams that can be passed to (cannot be the current team)
  const getPassTargets = () => {
    return teams.filter((t) => t.id !== currentTurnTeamId);
  };

  // Filter teams that can be repassed to
  // Repass goes to other teams. Typically, it cannot go to the team that passed it, or the original team.
  // For simplicity, let's allow repassing to any team other than the current team.
  const getRepassTargets = () => {
    return teams.filter((t) => t.id !== currentTurnTeamId);
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Fácil':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Médio':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Difícil':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getTeamColorClass = (color: string) => {
    switch (color) {
      case 'blue':
        return 'bg-indigo-600 hover:bg-indigo-500 text-white border-b-4 border-indigo-800 active:border-b-0 active:translate-y-0.5';
      case 'red':
        return 'bg-rose-600 hover:bg-rose-500 text-white border-b-4 border-rose-800 active:border-b-0 active:translate-y-0.5';
      case 'green':
        return 'bg-emerald-600 hover:bg-emerald-500 text-white border-b-4 border-emerald-800 active:border-b-0 active:translate-y-0.5';
      case 'yellow':
        return 'bg-amber-500 hover:bg-amber-400 text-white border-b-4 border-amber-700 active:border-b-0 active:translate-y-0.5';
      default:
        return 'bg-slate-600 text-white';
    }
  };

  const getTeamBadgeColor = (color: string) => {
    switch (color) {
      case 'blue':
        return 'bg-indigo-600 text-white';
      case 'red':
        return 'bg-rose-600 text-white';
      case 'green':
        return 'bg-emerald-600 text-white';
      case 'yellow':
        return 'bg-amber-500 text-white';
      default:
        return 'bg-slate-600 text-white';
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 flex flex-col justify-between h-full shadow-2xl border-b-8 border-slate-300 relative overflow-hidden text-slate-800">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <span className={`px-3 py-1 rounded-full text-xs font-black border ${getDifficultyColor(currentQuestion.difficulty)}`}>
              Nível: {currentQuestion.difficulty} • {currentQuestion.points} pts
            </span>
            <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full text-xs font-black">
              {currentQuestion.subject || 'Ciências'}
            </span>
            <span className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1 rounded-full text-xs font-bold font-mono">
              {currentQuestion.category}
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                onClearQuestion();
                setShowAnswer(false);
                setSelectingTargetFor(null);
              }}
              className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors"
            >
              Dispensar
            </button>

            {onRemoveQuestion && (
              <button
                onClick={() => {
                  if (confirm('Tem certeza que deseja remover esta questão permanentemente do jogo?')) {
                    onRemoveQuestion(currentQuestion.id);
                    setShowAnswer(false);
                    setSelectingTargetFor(null);
                  }
                }}
                className="flex items-center space-x-1 text-xs font-bold text-rose-500 hover:text-rose-700 hover:bg-rose-50 px-2 py-1 rounded-lg transition-colors border border-rose-200"
                title="Remover permanentemente esta questão"
              >
                <Trash2 className="h-3 w-3" />
                <span>Excluir</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Text */}
        <div className="mb-6">
          <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1.5 block">Pergunta em Destaque</span>
          <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-950 leading-tight">
            {currentQuestion.text}
          </h2>
        </div>

        {/* Question Image (Anexo) */}
        {currentQuestion.imageUrl && (
          <div className="mb-6 bg-slate-50 border border-slate-150 rounded-2xl p-2.5 flex justify-center overflow-hidden max-h-[300px] shadow-inner">
            <img
              src={currentQuestion.imageUrl}
              alt="Anexo da questão"
              referrerPolicy="no-referrer"
              className="object-contain max-h-[280px] w-auto rounded-xl shadow-sm bg-white"
            />
          </div>
        )}

        {/* Multiple Choice Options */}
        {shuffledOptions && shuffledOptions.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {shuffledOptions.map((option, index) => {
              const letter = ['A', 'B', 'C', 'D'][index];
              const isCorrectOption = option === currentQuestion.correctAnswer;
              return (
                <div
                  key={index}
                  className={`flex items-start p-4 rounded-2xl border-2 text-sm transition-all ${
                    showAnswer && isCorrectOption
                      ? 'bg-indigo-600 border-indigo-800 text-white font-bold border-b-4 shadow-lg shadow-indigo-200'
                      : 'bg-slate-100 border-slate-200 text-slate-850'
                  }`}
                >
                  <span className={`flex items-center justify-center w-6 h-6 rounded-lg text-xs font-black mr-2.5 ${
                    showAnswer && isCorrectOption ? 'bg-white text-indigo-700' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {letter}
                  </span>
                  <span className="flex-1 leading-tight self-center text-base font-bold">{option}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-amber-50/70 border-2 border-dashed border-amber-200 rounded-2xl p-5 mb-6 text-center animate-fadeIn shadow-sm">
            <span className="text-lg font-black text-amber-800 mb-1 block">⚡ Desafio Ativo! ⚡</span>
            <p className="text-sm font-bold text-slate-700 max-w-md mx-auto leading-relaxed">
              Esta questão é uma atividade prática e de raciocínio. Não há alternativas de múltipla escolha! A equipe deve realizar a tarefa com sucesso antes do cronômetro zerar.
            </p>
          </div>
        )}

        {/* Action Toggle to Reveal Answer */}
        <div className="mb-6 pt-3 border-t border-slate-100 flex flex-col space-y-2 bg-slate-50 rounded-2xl p-3.5 border border-slate-150">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <InfoIcon className="h-4 w-4 text-indigo-500" />
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                Gabarito do Professor:
              </span>
            </div>
            <button
              onClick={() => {
                const nextShow = !showAnswer;
                setShowAnswer(nextShow);
                if (nextShow && onPauseTimer) {
                  onPauseTimer();
                }
              }}
              className="flex items-center space-x-1 text-xs font-black text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition-colors border border-indigo-100"
            >
              {showAnswer ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Ocultar</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>Revelar Gabarito</span>
                </>
              )}
            </button>
          </div>
          {showAnswer && (
            <div className="text-xs font-black text-emerald-800 font-mono bg-emerald-50 border border-emerald-200 p-3 rounded-xl animate-fadeIn leading-relaxed">
              {currentQuestion.correctAnswer}
            </div>
          )}
        </div>
      </div>

      {/* Control Console */}
      <div className="mt-auto border-t border-slate-150 pt-5">
        {/* Step 1: No team has been selected to answer yet */}
        {!currentTurnTeamId ? (
          <div className="flex flex-col items-center">
            <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest mb-3">
              🎯 Selecione a Equipe para Responder:
            </span>
            <div className="grid grid-cols-2 gap-3 w-full">
              {teams.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onSelectInitialTeam(t.id)}
                  className={`py-3 px-5 rounded-2xl font-display font-black text-xs uppercase tracking-wider shadow-sm transition-all hover:scale-[1.01] ${getTeamColorClass(
                    t.color
                  )}`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Step 2: Active turn controls */
          <div>
            {/* Status bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between mb-4 bg-slate-50 p-3.5 rounded-2xl border border-slate-150">
              <div className="flex items-center space-x-2.5 mb-2 sm:mb-0">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-600"></span>
                </span>
                <span className="text-xs text-slate-600 font-bold">
                  Vez de responder:
                </span>
                <span className={`px-3 py-1 rounded-xl text-xs font-black uppercase ${getTeamBadgeColor(currentTeam?.color || '')}`}>
                  {currentTeam?.name}
                </span>
              </div>

              {/* Pass state label */}
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                {passCount === 0 ? '📝 Pergunta Inicial' : passCount === 1 ? '↪️ Pergunta Passada' : '🔁 Pergunta Repassada (Fim da Linha!)'}
              </div>
            </div>

            {/* Selecting target sub-menus */}
            {selectingTargetFor ? (
              <div className="bg-slate-50 p-4 rounded-2xl mb-4 border border-slate-200">
                <h4 className="text-xs font-black text-slate-700 mb-3 uppercase tracking-wide flex items-center">
                  <CornerDownRight className="h-4 w-4 mr-1 text-indigo-600" />
                  {selectingTargetFor === 'pass' ? 'Passar para qual equipe?' : 'Repassar para qual equipe?'}
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {(selectingTargetFor === 'pass' ? getPassTargets() : getRepassTargets()).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        onAction(selectingTargetFor, t.id);
                        setSelectingTargetFor(null);
                        setShowAnswer(false);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-black uppercase transition-all hover:scale-[1.01] shadow-sm ${getTeamBadgeColor(
                        t.color
                      )}`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setSelectingTargetFor(null)}
                  className="mt-3 w-full text-center text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Cancelar Repasse
                </button>
              </div>
            ) : (
              /* Primary Action Buttons */
              <div className="flex flex-col space-y-3">
                {/* Correct / Incorrect Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      onAction('correct');
                      setShowAnswer(false);
                    }}
                    className="flex items-center justify-center py-3.5 px-4 rounded-2xl font-display font-black text-sm text-white bg-emerald-600 hover:bg-emerald-500 border-b-4 border-emerald-800 shadow-md shadow-emerald-200 transition-all hover:scale-[1.01] active:border-b-0 active:translate-y-0.5"
                  >
                    <CheckCircle className="h-5 w-5 mr-2" /> ACERTOU! (+{currentQuestion.points} pts)
                  </button>

                  <button
                    onClick={() => {
                      onAction('wrong');
                      setShowAnswer(false);
                    }}
                    className="flex items-center justify-center py-3.5 px-4 rounded-2xl font-display font-black text-sm text-white bg-rose-600 hover:bg-rose-500 border-b-4 border-rose-800 shadow-md shadow-rose-200 transition-all hover:scale-[1.01] active:border-b-0 active:translate-y-0.5"
                  >
                    <XCircle className="h-5 w-5 mr-2" /> ERROU! (0 pts)
                  </button>
                </div>

                {/* Pass / Repass Buttons */}
                <div className="flex items-center space-x-2">
                  {/* Pass is only available on original question */}
                  {passCount === 0 && (
                    <button
                      onClick={() => setSelectingTargetFor('pass')}
                      className="flex-1 flex items-center justify-center py-2.5 px-4 rounded-xl border-2 border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 hover:text-indigo-600 transition-all shadow-sm"
                    >
                      <ArrowRight className="h-3.5 w-3.5 mr-1.5" /> Passar Pergunta
                    </button>
                  )}

                  {/* Repass is only available if passed once */}
                  {passCount === 1 && (
                    <button
                      onClick={() => setSelectingTargetFor('repass')}
                      className="flex-1 flex items-center justify-center py-2.5 px-4 rounded-xl border-2 border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 hover:text-indigo-600 transition-all shadow-sm"
                    >
                      <ArrowRight className="h-3.5 w-3.5 mr-1.5" /> Repassar Pergunta
                    </button>
                  )}

                  {/* Forfeit/Pagar Mico is available when repassed, or as an option */}
                  {passCount >= 2 && (
                    <button
                      onClick={() => {
                        onAction('forfeit');
                        setShowAnswer(false);
                      }}
                      className="flex-1 flex items-center justify-center py-2.5 px-4 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border-2 border-amber-200 transition-all shadow-sm"
                    >
                      🤡 Pagar Mico (-{Math.floor(currentQuestion.points / 2)} pts)
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
