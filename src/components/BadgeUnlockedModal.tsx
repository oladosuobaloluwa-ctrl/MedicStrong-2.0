import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  Sparkles,
  Trophy,
  CheckCircle,
  X,
  ArrowRight,
  Flame,
  ShieldCheck,
  Crown,
  Zap,
  BookOpen,
  HeartPulse,
  Activity,
  FlaskConical,
  Pill,
  Layers,
  Eye,
  Radio,
  Clock
} from 'lucide-react';
import { Achievement } from '../types/index.ts';

interface Props {
  badge: Achievement | null;
  onClose: () => void;
  onViewAllBadges?: () => void;
}

export const BadgeUnlockedModal: React.FC<Props> = ({ badge, onClose, onViewAllBadges }) => {
  useEffect(() => {
    if (!badge) return;

    // Trigger celebratory confetti burst
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.5 },
      colors: ['#0d9488', '#14b8a6', '#f59e0b', '#e11d48', '#8b5cf6', '#3b82f6']
    });

    const timer = setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0.1, y: 0.6 }
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 0.9, y: 0.6 }
      });
    }, 250);

    // Audio synthesizer chime using Web Audio API
    try {
      if (typeof window !== 'undefined' && (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        const playTone = (freq: number, start: number, duration: number, gainVal: number) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0, start);
          gain.gain.linearRampToValueAtTime(gainVal, start + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + duration);
        };

        // Triad celebratory chime (C5 -> E5 -> G5 -> C6)
        playTone(523.25, now, 0.4, 0.12);
        playTone(659.25, now + 0.12, 0.45, 0.15);
        playTone(783.99, now + 0.24, 0.5, 0.18);
        playTone(1046.50, now + 0.38, 0.8, 0.22);
      }
    } catch {
      // Audio context may be restricted by browser policy; silent fallback is completely safe
    }

    return () => clearTimeout(timer);
  }, [badge]);

  if (!badge) return null;

  // Resolve icon
  const renderIcon = () => {
    const iconClass = 'w-10 h-10';
    switch (badge.icon) {
      case 'Sparkles': return <Sparkles className={iconClass} />;
      case 'ShieldCheck': return <ShieldCheck className={iconClass} />;
      case 'Stethoscope': return <Activity className={iconClass} />;
      case 'Crown': return <Crown className={iconClass} />;
      case 'Award': return <Award className={iconClass} />;
      case 'Flame': return <Flame className={iconClass} />;
      case 'Activity': return <Activity className={iconClass} />;
      case 'HeartPulse': return <HeartPulse className={iconClass} />;
      case 'FlaskConical': return <FlaskConical className={iconClass} />;
      case 'Pill': return <Pill className={iconClass} />;
      case 'Layers': return <Layers className={iconClass} />;
      case 'Eye': return <Eye className={iconClass} />;
      case 'Trophy': return <Trophy className={iconClass} />;
      case 'Zap': return <Zap className={iconClass} />;
      case 'Clock': return <Clock className={iconClass} />;
      case 'Radio': return <Radio className={iconClass} />;
      case 'CheckCircle': return <CheckCircle className={iconClass} />;
      default: return <Award className={iconClass} />;
    }
  };

  const tierGradients = {
    bronze: 'from-[#B45309] to-[#8C4A27] border-amber-400 text-amber-100',
    silver: 'from-slate-600 via-slate-500 to-[#1D4ED8] border-slate-300 text-emerald-100',
    gold: 'from-amber-500 via-yellow-400 to-amber-600 border-yellow-200 text-amber-950',
    diamond: 'from-[#1D4ED8] via-[#3B82F6] to-[#D97706] border-[#BFDBFE] text-[#0F172A]'
  };

  const tier = badge.tier || 'bronze';
  const tierStyle = tierGradients[tier] || tierGradients.bronze;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md bg-gradient-to-b from-[#0F172A] to-[#0B1120] border-2 border-[#1D4ED8]/60 rounded-3xl p-6 sm:p-8 text-center text-white shadow-2xl overflow-hidden animate-scaleUp">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-[11px] font-black uppercase tracking-wider mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Preclinical Achievement Unlocked!</span>
        </div>

        {/* Animated Medallion Emblem */}
        <div className="my-3 flex justify-center">
          <div className="relative group">
            <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-br ${tierStyle} flex items-center justify-center shadow-2xl p-1 border-2 transition-transform duration-500 hover:scale-105`}>
              <div className="w-full h-full rounded-[22px] bg-slate-950/30 backdrop-blur-xs flex items-center justify-center relative">
                {renderIcon()}
                <div className="absolute -bottom-2.5 px-2.5 py-0.5 rounded-full bg-slate-950 border border-slate-700 text-[10px] font-black tracking-wider uppercase">
                  {tier}
                </div>
              </div>
            </div>
            {/* Decorative halo */}
            <div className="absolute -inset-2 rounded-3xl border border-[#3B82F6]/30 pointer-events-none" />
          </div>
        </div>

        {/* Badge Title & Category */}
        <div className="space-y-1.5 mt-4">
          <div className="text-xs uppercase font-extrabold tracking-wider text-teal-400">
            {badge.category === 'module'
              ? 'Subject Module Mastery'
              : badge.category === 'xp'
              ? 'XP Progression Milestone'
              : badge.category === 'streak'
              ? 'Consistency & Study Habit'
              : 'Diagnostic Reasoning'}
          </div>
          <h3 className="text-2xl font-black text-white tracking-tight">{badge.title}</h3>
          <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
            {badge.description}
          </p>
        </div>

        {/* Lore Quote / Historical Clinical Context */}
        {badge.lore && (
          <div className="mt-4 p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-left">
            <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1 mb-1">
              <BookOpen className="w-3 h-3" />
              <span>Board Significance</span>
            </div>
            <p className="text-[11px] text-slate-300 italic leading-snug">
              "{badge.lore}"
            </p>
          </div>
        )}

        {/* XP Reward Banner */}
        <div className="mt-4 p-3 rounded-2xl bg-gradient-to-r from-teal-500/20 via-emerald-500/20 to-teal-500/20 border border-teal-400/40 flex items-center justify-center gap-2">
          <Zap className="w-4 h-4 text-teal-400 fill-teal-400" />
          <span className="text-sm font-black text-teal-300">
            +{badge.xpReward} XP Added to Your Profile
          </span>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-2.5">
          <button
            onClick={onClose}
            className="w-full py-3 px-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-teal-500/20 cursor-pointer"
          >
            Awesome! Continue Learning
          </button>
          {onViewAllBadges && (
            <button
              onClick={() => {
                onClose();
                onViewAllBadges();
              }}
              className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors border border-slate-700 flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>View All Badges</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
