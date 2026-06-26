import React, { useState } from 'react';
import { Edit2, Check, Award, ShieldAlert, Star, ChevronUp, ChevronDown } from 'lucide-react';
import { Team } from '../types';

interface ScoreCardProps {
  key?: React.Key;
  team: Team;
  rank: number;
  onUpdateScore: (change: number) => void;
  onUpdateBehavior: (change: number) => void;
  onRename: (newName: string) => void;
  isCurrentTurn: boolean;
  onSelectTurn: () => void;
}

export default function ScoreCard({
  team,
  rank,
  onUpdateScore,
  onUpdateBehavior,
  onRename,
  isCurrentTurn,
  onSelectTurn,
}: ScoreCardProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(team.name);

  const handleSaveName = () => {
    const trimmed = tempName.trim();
    if (trimmed) {
      onRename(trimmed);
      setIsEditingName(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSaveName();
    if (e.key === 'Escape') {
      setTempName(team.name);
      setIsEditingName(false);
    }
  };

  // Color mappings
  const themeClasses = {
    blue: {
      bg: 'bg-blue-950/25 border-blue-900/40 hover:border-blue-700/50',
      accentBg: 'bg-indigo-600',
      text: 'text-blue-400',
      darkText: 'text-white',
      lightText: 'text-blue-300',
      activeBorder: 'ring-4 ring-indigo-500/40 ring-offset-2 ring-offset-slate-950',
      badge: 'bg-blue-900/30 text-blue-300 border-blue-800/50',
    },
    red: {
      bg: 'bg-rose-950/25 border-rose-900/40 hover:border-rose-700/50',
      accentBg: 'bg-rose-600',
      text: 'text-rose-400',
      darkText: 'text-white',
      lightText: 'text-rose-300',
      activeBorder: 'ring-4 ring-rose-500/40 ring-offset-2 ring-offset-slate-950',
      badge: 'bg-rose-900/30 text-rose-300 border-rose-800/50',
    },
    green: {
      bg: 'bg-emerald-950/25 border-emerald-900/40 hover:border-emerald-700/50',
      accentBg: 'bg-emerald-600',
      text: 'text-emerald-400',
      darkText: 'text-white',
      lightText: 'text-emerald-300',
      activeBorder: 'ring-4 ring-emerald-500/40 ring-offset-2 ring-offset-slate-950',
      badge: 'bg-emerald-900/30 text-emerald-300 border-emerald-800/50',
    },
    yellow: {
      bg: 'bg-amber-950/25 border-amber-900/40 hover:border-amber-700/50',
      accentBg: 'bg-amber-600',
      text: 'text-amber-400',
      darkText: 'text-white',
      lightText: 'text-amber-300',
      activeBorder: 'ring-4 ring-amber-500/40 ring-offset-2 ring-offset-slate-950',
      badge: 'bg-amber-900/30 text-amber-300 border-amber-800/50',
    },
  };

  const theme = themeClasses[team.color];

  // Rank symbols
  const rankColors = [
    'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30',
    'bg-slate-300/20 text-slate-200 border border-slate-400/25',
    'bg-amber-600/20 text-amber-300 border border-amber-500/25',
    'bg-slate-800/50 text-slate-400 border border-slate-700/20',
  ];

  const behaviorColor = team.behavior > 0 ? 'text-amber-400' : team.behavior < 0 ? 'text-rose-500' : 'text-slate-500';

  return (
    <div
      id={`team-card-${team.id}`}
      className={`relative flex flex-col p-5 rounded-2xl border-2 transition-all duration-300 shadow-xl ${
        isCurrentTurn ? theme.activeBorder : ''
      } ${theme.bg}`}
    >
      {/* Turn indicator ribbon */}
      {isCurrentTurn && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full text-[10px] font-bold text-white bg-indigo-600 shadow-md tracking-wider uppercase animate-bounce border border-indigo-500">
          👉 Respondendo
        </span>
      )}

      {/* Top row: Rank & Name Edit */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          {/* Rank Badge */}
          <div
            className={`flex items-center justify-center px-2 py-0.5 rounded text-xs font-black ${
              rankColors[rank - 1] || 'bg-slate-800 text-slate-400 border border-slate-750'
            }`}
            title={`${rank}º Lugar`}
          >
            {rank}º
          </div>

          {/* Turn selector dot */}
          <button
            onClick={onSelectTurn}
            className={`w-3 h-3 rounded-full border transition-all ${
              isCurrentTurn ? 'bg-indigo-500 border-indigo-400 animate-pulse scale-110' : 'bg-transparent border-slate-700 hover:border-slate-500'
            }`}
            title="Definir turnos para esta equipe"
          />
        </div>

        {/* Rename Action */}
        {isEditingName ? (
          <div className="flex items-center space-x-1 flex-1 ml-2 max-w-[140px]">
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onBlur={handleSaveName}
              onKeyDown={handleKeyDown}
              className="w-full px-2 py-0.5 text-xs font-bold rounded border border-slate-700 focus:outline-none bg-slate-900 text-white"
              autoFocus
              maxLength={15}
            />
            <button
              onClick={handleSaveName}
              className="p-1 rounded bg-emerald-600 text-white hover:bg-emerald-500"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-1 max-w-[160px] truncate">
            <h4 className={`font-display font-black text-sm uppercase tracking-wide truncate ${theme.darkText}`}>
              {team.name}
            </h4>
            <button
              onClick={() => {
                setTempName(team.name);
                setIsEditingName(true);
              }}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-300 transition-colors"
              title="Editar nome"
            >
              <Edit2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* Main Score Display */}
      <div className="flex items-center justify-between my-2">
        <div className="flex flex-col">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
            Pontos
          </span>
          <span className="text-4xl font-display font-black text-white tracking-tight">
            {team.score}
          </span>
        </div>

        {/* Score adjustment controls */}
        <div className="flex flex-col space-y-1">
          <div className="flex items-center space-x-1">
            <button
              onClick={() => onUpdateScore(1)}
              className="p-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500 text-slate-300 hover:text-white transition-colors shadow-sm"
              title="Mais 1 ponto"
            >
              <ChevronUp className="h-4 w-4" />
            </button>
            <button
              onClick={() => onUpdateScore(10)}
              className="px-2 py-0.5 text-[10px] font-bold rounded bg-indigo-950 text-indigo-300 border border-indigo-900/60 hover:bg-indigo-900/80 hover:text-indigo-100 transition-colors"
              title="Mais 10 pontos"
            >
              +10
            </button>
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => onUpdateScore(-1)}
              className="p-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500 text-slate-300 hover:text-white transition-colors shadow-sm"
              title="Menos 1 ponto"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
            <button
              onClick={() => onUpdateScore(-10)}
              className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-850 hover:text-slate-200 transition-colors"
              title="Menos 10 pontos"
            >
              -10
            </button>
          </div>
        </div>
      </div>

      {/* Behavior Points Row (Pontos de Comportamento) */}
      <div className="mt-3 pt-3 border-t border-slate-800/60 flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <Star className={`h-4 w-4 fill-current ${behaviorColor}`} />
          <span className="text-xs font-mono font-bold text-slate-400">
            Comportamento:
          </span>
          <span className={`text-xs font-black font-mono ml-0.5 ${team.behavior >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {team.behavior >= 0 ? `+${team.behavior}` : team.behavior}
          </span>
        </div>

        {/* Behavior adjustments */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => onUpdateBehavior(-1)}
            className="w-5 h-5 flex items-center justify-center rounded text-xs font-bold bg-slate-900 border border-slate-800 text-rose-500 hover:bg-rose-950/40 hover:border-rose-800 transition-colors"
            title="Penalizar comportamento"
          >
            -
          </button>
          <button
            onClick={() => onUpdateBehavior(1)}
            className="w-5 h-5 flex items-center justify-center rounded text-xs font-bold bg-slate-900 border border-slate-800 text-amber-400 hover:bg-amber-950/40 hover:border-amber-800 transition-colors"
            title="Elogiar comportamento"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}
