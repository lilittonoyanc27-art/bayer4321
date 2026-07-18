/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ArrowLeft, Award, Flame, Star, Sparkles, CheckCircle2, RotateCcw, AlertCircle } from "lucide-react";
import { EXCEPTIONS_WORDS } from "./data";
import { playChime } from "./utils";

interface ProgressScreenProps {
  stats: {
    stars: number;
    completedTasksCount: number;
    wordsStudied: string[];
    exceptionsLearnedCount: number;
    streakDays: number;
    dailyWordsCount: number;
    dailyExercisesCount: number;
    level: number;
  };
  onResetProgress: () => void;
  onBack: () => void;
}

export default function ProgressScreen({ stats, onResetProgress, onBack }: ProgressScreenProps) {
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const playClick = () => playChime("click");

  // Calculate dynamic level title
  const getLevelTitle = (lvl: number) => {
    switch (lvl) {
      case 1: return "Սկսնակ (A1)";
      case 2: return "Աշակերտ (A2)";
      case 3: return "Միջին (B1)";
      case 4: return "Փորձառու (B2)";
      case 5: return "Գիտակ (C1+)";
      default: return "Սկսնակ (A1)";
    }
  };

  const wordGoalPercent = Math.min((stats.dailyWordsCount / 10) * 100, 100);
  const exerciseGoalPercent = Math.min((stats.dailyExercisesCount / 20) * 100, 100);

  const handleReset = () => {
    playChime("fail");
    onResetProgress();
    setShowConfirmReset(false);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6" id="progress-screen">
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => { playClick(); onBack(); }}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 text-sm font-semibold cursor-pointer"
        >
          &larr; Գլխավոր
        </button>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          Իմ առաջընթացը
        </h2>
        <div className="w-12"></div> {/* Spacer */}
      </div>

      <div className="space-y-6">
        
        {/* LEVEL BADGE CARD */}
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 dark:from-slate-800 dark:to-slate-900 text-white p-6 rounded-3xl shadow-xl flex items-center justify-between border border-blue-400/20 relative overflow-hidden">
          {/* Ambient shapes */}
          <div className="absolute right-0 bottom-0 w-24 h-24 bg-white/5 rounded-full blur-xl translate-x-4 translate-y-4"></div>
          
          <div className="space-y-1.5 relative z-10">
            <span className="text-[10px] bg-yellow-400/25 text-yellow-300 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">ՕԳՏԱՏԻՐՈՋ ՄԱԿԱՐԴԱԿ</span>
            <h3 className="text-2xl font-black">{getLevelTitle(stats.level)}</h3>
            <p className="text-xs text-blue-100 font-medium">Կատարել եք {stats.completedTasksCount} վարժություն</p>
          </div>

          <div className="relative z-10 w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center shadow-inner border border-white/10 animate-pulse">
            <Award className="w-10 h-10 text-yellow-300" />
          </div>
        </div>

        {/* METRICS GRID */}
        <div className="grid grid-cols-2 gap-4">
          {/* Stars */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-150/70 dark:border-slate-800/80 shadow-sm flex items-center gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition duration-300">
            <div className="p-2.5 bg-yellow-50 dark:bg-yellow-900/20 rounded-2xl">
              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Աստղեր</span>
              <span className="text-lg font-extrabold text-slate-800 dark:text-white">{stats.stars} ★</span>
            </div>
          </div>

          {/* Streak */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-150/70 dark:border-slate-800/80 shadow-sm flex items-center gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition duration-300">
            <div className="p-2.5 bg-red-50 dark:bg-red-900/20 rounded-2xl">
              <Flame className="w-5 h-5 text-red-500 fill-red-500" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Օրերի շարք</span>
              <span className="text-lg font-extrabold text-slate-800 dark:text-white">{stats.streakDays} օր</span>
            </div>
          </div>

          {/* Studied Words */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-150/70 dark:border-slate-800/80 shadow-sm flex items-center gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition duration-300">
            <div className="p-2.5 bg-blue-50 dark:bg-blue-900/20 rounded-2xl">
              <Sparkles className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Ուսումնասիրված բառեր</span>
              <span className="text-lg font-extrabold text-slate-800 dark:text-white">{stats.wordsStudied.length} բառ</span>
            </div>
          </div>

          {/* Exceptions Learned */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-150/70 dark:border-slate-800/80 shadow-sm flex items-center gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition duration-300">
            <div className="p-2.5 bg-green-50 dark:bg-green-900/20 rounded-2xl">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Բացառություններ</span>
              <span className="text-lg font-extrabold text-slate-800 dark:text-white">
                {stats.exceptionsLearnedCount} / {EXCEPTIONS_WORDS.filter(w => !w.word.includes('_')).length}
              </span>
            </div>
          </div>
        </div>

        {/* DAILY GOAL TARGET CARD */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">Օրական Նպատակ</h4>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">ԱՄԵՆՕՐՅԱ ԹԻՐԱԽ</span>
          </div>

          <div className="space-y-4">
            {/* Target 1: Learn 10 words */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Սովորել 10 բառ</span>
                <span className="text-slate-500">{stats.dailyWordsCount} / 10 բառ</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all duration-300 rounded-full"
                  style={{ width: `${wordGoalPercent}%` }}
                ></div>
              </div>
            </div>

            {/* Target 2: Do 20 exercises */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Կատարել 20 վարժություն (միավոր)</span>
                <span className="text-slate-500">{stats.dailyExercisesCount} / 20</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-500 transition-all duration-300 rounded-full"
                  style={{ width: `${exerciseGoalPercent}%` }}
                ></div>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed text-center pt-2">
            💡 Ամենօրյա նպատակին հասնելը կրկնապատկում է ձեր ակտիվությունը և պահպանում օրերի շարքը։
          </p>
        </div>

        {/* DANGER AREA - RESET PROGRESS */}
        <div className="bg-red-50/50 dark:bg-red-950/10 p-5 rounded-3xl border border-red-100 dark:border-red-900/30 space-y-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <h4 className="font-bold text-red-800 dark:text-red-400 text-sm">Վտանգավոր գոտի</h4>
          </div>
          <p className="text-xs text-red-700/80 dark:text-red-400/80 leading-relaxed">
            Եթե ցանկանում եք ամբողջությամբ ջնջել ձերPROGRESS-ը, աստղերը, սովորած բառերն ու սխալների ցուցակը և սկսել սկզբից, կարող եք զրոյացնել այն։
          </p>

          {!showConfirmReset ? (
            <button
              onClick={() => { playClick(); setShowConfirmReset(true); }}
              className="w-full py-2.5 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/30 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Զրոյացնել ողջ առաջընթացը
            </button>
          ) : (
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-red-200 dark:border-red-950 space-y-3">
              <p className="text-xs font-bold text-center text-slate-800 dark:text-slate-100">Համոզվա՞ծ եք։ Այս գործողությունն անդառնալի է։</p>
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition cursor-pointer"
                >
                  Այո, Զրոյացնել
                </button>
                <button
                  onClick={() => { playClick(); setShowConfirmReset(false); }}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition cursor-pointer"
                >
                  Չեղարկել
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
