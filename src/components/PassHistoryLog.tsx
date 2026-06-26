import React from 'react';
import { Sparkles, Trash2, ShieldAlert, Award, ArrowRight, Star, AlertCircle, RefreshCw } from 'lucide-react';
import { PassLog } from '../types';

interface PassHistoryLogProps {
  logs: PassLog[];
  onClearLogs: () => void;
}

export default function PassHistoryLog({ logs, onClearLogs }: PassHistoryLogProps) {
  const getLogIcon = (type: PassLog['type']) => {
    switch (type) {
      case 'correct':
        return (
          <div className="w-6 h-6 rounded-full bg-emerald-950/60 border border-emerald-900/50 text-emerald-400 flex items-center justify-center shadow-sm">
            <Award className="h-3 w-3" />
          </div>
        );
      case 'wrong':
        return (
          <div className="w-6 h-6 rounded-full bg-rose-950/60 border border-rose-900/50 text-rose-400 flex items-center justify-center shadow-sm">
            <AlertCircle className="h-3 w-3" />
          </div>
        );
      case 'pass':
        return (
          <div className="w-6 h-6 rounded-full bg-indigo-950/60 border border-indigo-900/50 text-indigo-400 flex items-center justify-center shadow-sm">
            <ArrowRight className="h-3 w-3" />
          </div>
        );
      case 'repass':
        return (
          <div className="w-6 h-6 rounded-full bg-purple-950/60 border border-purple-900/50 text-purple-400 flex items-center justify-center shadow-sm">
            <RefreshCw className="h-3 w-3" />
          </div>
        );
      case 'behavior':
        return (
          <div className="w-6 h-6 rounded-full bg-amber-950/60 border border-amber-900/50 text-amber-400 flex items-center justify-center shadow-sm">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          </div>
        );
      case 'forfeit':
        return (
          <div className="w-6 h-6 rounded-full bg-amber-950/60 border border-amber-900/50 text-amber-400 flex items-center justify-center shadow-sm text-xs">
            🤡
          </div>
        );
      case 'score_up':
      case 'score_down':
        return (
          <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-750 text-slate-300 flex items-center justify-center shadow-sm">
            <Sparkles className="h-3 w-3" />
          </div>
        );
      case 'reset':
        return (
          <div className="w-6 h-6 rounded-full bg-indigo-950/60 border border-indigo-900/50 text-indigo-400 flex items-center justify-center shadow-sm">
            <RefreshCw className="h-3 w-3" />
          </div>
        );
      default:
        return (
          <div className="w-6 h-6 rounded-full bg-slate-850 text-slate-400 flex items-center justify-center shadow-sm text-xs">
            📝
          </div>
        );
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl backdrop-blur-sm flex flex-col h-full max-h-[380px] lg:max-h-[420px] text-white">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
        <h3 className="text-sm font-display font-bold text-slate-200 tracking-wide uppercase flex items-center">
          📜 Histórico de Ações
        </h3>
        {logs.length > 0 && (
          <button
            onClick={onClearLogs}
            className="p-1 rounded-lg hover:bg-rose-950/40 text-slate-500 hover:text-rose-400 transition-colors"
            title="Limpar histórico"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {logs.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500">
          <p className="text-xs">Nenhum evento registrado nesta partida ainda.</p>
          <p className="text-[10px] mt-1 text-slate-600">Respostas, repasses e pontos aparecerão aqui!</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {logs.map((log, index) => (
            <div key={log.id} className="flex items-start space-x-2.5 relative">
              {/* Connecting line for vertical timeline (except last element) */}
              {index < logs.length - 1 && (
                <div className="absolute left-3 top-6 bottom-[-14px] w-0.5 bg-slate-800" />
              )}

              {getLogIcon(log.type)}

              <div className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-850/80 p-2.5 rounded-xl transition-colors">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[10px] font-mono text-slate-500">
                    {log.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-snug font-bold">
                  {log.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
