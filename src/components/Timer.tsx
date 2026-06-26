import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';

interface TimerProps {
  duration: number;
  remaining: number;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: (newDuration?: number) => void;
  onTick: () => void;
}

export default function Timer({
  duration,
  remaining,
  isRunning,
  onStart,
  onPause,
  onReset,
  onTick,
}: TimerProps) {
  const [isMuted, setIsMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Beep when remaining reaches 0
  useEffect(() => {
    if (remaining === 0 && isRunning && !isMuted) {
      playAlarmSound();
    }
  }, [remaining, isRunning, isMuted]);

  // Audio synthesis helper for alarm beep
  const playAlarmSound = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Play 3 successive energetic beeps
      const playBeep = (delay: number, pitch = 880, length = 0.15) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(pitch, ctx.currentTime + delay);

        gainNode.gain.setValueAtTime(0, ctx.currentTime + delay);
        gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + delay + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + length);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + length);
      };

      playBeep(0, 880, 0.2);
      playBeep(0.25, 880, 0.2);
      playBeep(0.5, 1200, 0.4);
    } catch (e) {
      console.warn('Audio synthesis not supported or blocked by browser policies:', e);
    }
  };

  // Circular progress math
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const progress = duration > 0 ? remaining / duration : 0;
  const strokeDashoffset = circumference - progress * circumference;

  // Visual urgency colors
  const isUrgent = remaining <= 5 && remaining > 0;
  const progressColor = isUrgent ? 'stroke-rose-500' : remaining === 0 ? 'stroke-slate-700' : 'stroke-cyan-400';
  const textColor = isUrgent ? 'text-rose-400 animate-pulse' : remaining === 0 ? 'text-slate-500' : 'text-cyan-400';

  return (
    <div className="flex flex-col items-center bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-sm h-full justify-between">
      <div className="flex items-center justify-between w-full mb-4">
        <h3 className="text-sm font-display font-bold text-slate-300 tracking-wide uppercase">
          ⏱️ Tempo da Rodada
        </h3>
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`p-1.5 rounded-lg transition-colors ${
            isMuted ? 'bg-slate-800 text-slate-500' : 'bg-cyan-950/60 text-cyan-400 border border-cyan-900/50'
          }`}
          title={isMuted ? 'Ativar som de aviso' : 'Desativar som de aviso'}
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Main Countdown Display */}
      <div className="relative flex items-center justify-center w-40 h-40 my-2">
        <svg className="w-full h-full transform -rotate-90">
          {/* Background Ring */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            className="stroke-slate-800 fill-none"
            strokeWidth="8"
          />
          {/* Progress Ring */}
          <motion.circle
            cx="80"
            cy="80"
            r={radius}
            className={`fill-none transition-colors duration-300 ${progressColor}`}
            strokeWidth="8"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset }}
            transition={{ ease: 'linear', duration: 1 }}
            strokeLinecap="round"
          />
        </svg>

        {/* Center Text */}
        <div className="absolute flex flex-col items-center justify-center">
          <span className={`text-4xl font-mono font-black tracking-tighter ${textColor}`}>
            00:{remaining < 10 ? `0${remaining}` : remaining}
          </span>
          <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest mt-1">
            {remaining === 0 ? 'Tempo esgotado!' : isRunning ? 'Contando...' : 'Pausado'}
          </span>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-3 mt-4 w-full justify-center">
        <button
          onClick={() => onReset()}
          className="p-2.5 rounded-xl text-slate-300 hover:text-white bg-slate-950 hover:bg-slate-900 transition-all border border-slate-800 shadow-sm"
          title="Reiniciar tempo"
        >
          <RotateCcw className="h-5 w-5" />
        </button>

        {isRunning ? (
          <button
            onClick={onPause}
            className="flex items-center justify-center px-6 py-2.5 rounded-xl font-bold text-white bg-amber-600 hover:bg-amber-500 border-b-4 border-amber-800 transition-all active:border-b-0 active:translate-y-0.5 shadow-lg shadow-amber-500/10"
          >
            <Pause className="h-5 w-5 mr-2" /> Pausar
          </button>
        ) : (
          <button
            onClick={onStart}
            disabled={remaining === 0}
            className="flex items-center justify-center px-6 py-2.5 rounded-xl font-bold text-white bg-cyan-600 hover:bg-cyan-500 border-b-4 border-cyan-800 transition-all active:border-b-0 active:translate-y-0.5 shadow-lg shadow-cyan-500/10 disabled:opacity-40 disabled:cursor-not-allowed disabled:border-b-0 disabled:translate-y-0"
          >
            <Play className="h-5 w-5 mr-2" /> Iniciar
          </button>
        )}
      </div>

      {/* Quick Presets */}
      <div className="mt-4 w-full">
        <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block text-center mb-2">
          Definir Tempo
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {[15, 30, 40, 60].map((sec) => (
            <button
              key={sec}
              onClick={() => onReset(sec)}
              className={`py-1.5 text-xs font-mono font-bold rounded-lg transition-all border ${
                duration === sec
                  ? 'bg-cyan-500 text-white border-cyan-600 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900'
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
