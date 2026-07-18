/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  Award, 
  Sparkles, 
  ShieldAlert, 
  ArrowLeftRight, 
  HelpCircle, 
  FileText, 
  Settings, 
  Flame, 
  Star, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  Moon, 
  Sun,
  Timer,
  Play,
  Share2,
  FolderMinus
} from "lucide-react";

import { 
  ALL_NOUNS, 
  UNIQUE_NOUNS, 
  EXCEPTIONS_WORDS, 
  Noun, 
  THEORIES 
} from "./data";
import { playChime } from "./utils";

import TheoryScreen from "./TheoryScreen";
import ExerciseScreen from "./ExerciseScreen";
import SpeedGame from "./SpeedGame";
import MistakesScreen from "./MistakesScreen";
import ProgressScreen from "./ProgressScreen";

interface MistakeItem {
  word: string;
  article: string;
  translation: string;
  explanation: string;
  errorCount: number;
  lastErrorDate: string;
  isFavorite?: boolean;
}

interface UserProgress {
  stars: number;
  completedTasksCount: number;
  wordsStudied: string[];
  exceptionsLearnedCount: number;
  streakDays: number;
  lastActiveDate: string;
  dailyWordsCount: number;
  dailyExercisesCount: number;
  level: number;
}

export default function App() {
  // Screens state
  const [view, setView] = useState<"dashboard" | "theory" | "exercise" | "speed" | "mistakes" | "progress">("dashboard");
  const [exerciseType, setExerciseType] = useState<string>("genders");
  const [theoryInitialTab, setTheoryInitialTab] = useState<string>("genders");

  // Dark mode
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("aprender_dark_mode");
    return saved ? saved === "true" : false;
  });

  // User Stats & mistakes
  const [stats, setStats] = useState<UserProgress>({
    stars: 0,
    completedTasksCount: 0,
    wordsStudied: [],
    exceptionsLearnedCount: 0,
    streakDays: 1,
    lastActiveDate: new Date().toISOString().split('T')[0],
    dailyWordsCount: 0,
    dailyExercisesCount: 0,
    level: 1,
  });

  const [mistakes, setMistakes] = useState<{ [key: string]: MistakeItem }>({});

  // 1. Initial storage load and dark mode setup
  useEffect(() => {
    // Apply dark mode theme class
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("aprender_dark_mode", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    // Load Stats from LocalStorage
    const savedStats = localStorage.getItem("aprender_stats");
    if (savedStats) {
      try {
        const parsed = JSON.parse(savedStats);
        // Verify streak
        const today = new Date().toISOString().split('T')[0];
        let currentStreak = parsed.streakDays || 1;
        let dailyW = parsed.dailyWordsCount || 0;
        let dailyE = parsed.dailyExercisesCount || 0;

        if (parsed.lastActiveDate) {
          const lastDate = new Date(parsed.lastActiveDate);
          const currDate = new Date(today);
          const diffTime = Math.abs(currDate.getTime() - lastDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays > 1) {
            // Streak broken, reset to 1
            currentStreak = 1;
          } else if (diffDays === 1) {
            // Consecutive day, increase streak
            currentStreak += 1;
          }

          if (parsed.lastActiveDate !== today) {
            // Reset daily counters for new day
            dailyW = 0;
            dailyE = 0;
          }
        }

        setStats({
          ...parsed,
          streakDays: currentStreak,
          lastActiveDate: today,
          dailyWordsCount: dailyW,
          dailyExercisesCount: dailyE
        });
      } catch (e) {
        // Fallback to defaults
      }
    }

    // Load Mistakes
    const savedMistakes = localStorage.getItem("aprender_mistakes");
    if (savedMistakes) {
      try {
        setMistakes(JSON.parse(savedMistakes));
      } catch (e) {}
    }
  }, []);

  // Sync state to LocalStorage
  const saveStatsToStorage = (updatedStats: UserProgress) => {
    localStorage.setItem("aprender_stats", JSON.stringify(updatedStats));
    setStats(updatedStats);
  };

  const saveMistakesToStorage = (updatedMistakes: { [key: string]: MistakeItem }) => {
    localStorage.setItem("aprender_mistakes", JSON.stringify(updatedMistakes));
    setMistakes(updatedMistakes);
  };

  // Card of the day calculation (Changes daily)
  const getCardOfDay = (): Noun => {
    // Get unique index from date number
    const day = new Date().getDate();
    const list = EXCEPTIONS_WORDS.filter(w => !w.word.includes('_'));
    return list[day % list.length];
  };

  const cardOfDay = getCardOfDay();

  // Helper actions
  const playClick = () => playChime("click");

  const toggleTheme = () => {
    playClick();
    setDarkMode(!darkMode);
  };

  // Add mistake to list
  const handleAddMistake = (noun: Noun) => {
    const todayStr = new Date().toLocaleDateString('hy-AM');
    const existing = mistakes[noun.word];
    const updated = { ...mistakes };

    if (existing) {
      updated[noun.word] = {
        ...existing,
        errorCount: existing.errorCount + 1,
        lastErrorDate: todayStr
      };
    } else {
      updated[noun.word] = {
        word: noun.word,
        article: noun.article as string,
        translation: noun.translation,
        explanation: noun.explanation,
        errorCount: 1,
        lastErrorDate: todayStr,
        isFavorite: false
      };
    }
    saveMistakesToStorage(updated);
  };

  // Remove mistake (Learned / deleted)
  const handleRemoveMistake = (word: string) => {
    const updated = { ...mistakes };
    delete updated[word];
    saveMistakesToStorage(updated);
  };

  // Toggle favorite mistake
  const handleToggleFavorite = (word: string) => {
    const updated = { ...mistakes };
    if (updated[word]) {
      updated[word].isFavorite = !updated[word].isFavorite;
      saveMistakesToStorage(updated);
    }
  };

  // Record stats on earning stars/xp
  const handleEarnStars = (count: number) => {
    const updated = { ...stats };
    updated.stars += count;
    updated.dailyExercisesCount += count; // 1 star is counted as 1 points towards daily exercises
    
    // Calculate and update user level based on stars
    let computedLevel = 1;
    if (updated.stars > 700) computedLevel = 5;
    else if (updated.stars > 350) computedLevel = 4;
    else if (updated.stars > 150) computedLevel = 3;
    else if (updated.stars > 50) computedLevel = 2;

    updated.level = computedLevel;
    saveStatsToStorage(updated);
  };

  // Record completing a full lesson
  const handleCompleteExercise = () => {
    const updated = { ...stats };
    updated.completedTasksCount += 1;
    updated.dailyWordsCount = Math.min(updated.dailyWordsCount + 5, 10); // increment daily words progress
    saveStatsToStorage(updated);
  };

  // Speed run score logger
  const handleRecordSpeedResult = (score: number, attempted: number, correct: number, wrongList: Noun[]) => {
    const updated = { ...stats };
    updated.stars += Math.floor(score / 10); // 1 star per 10 score points
    updated.dailyExercisesCount += correct;

    // Save all failed words to mistakes automatically
    wrongList.forEach(noun => {
      handleAddMistake(noun);
    });

    saveStatsToStorage(updated);
  };

  // Reset progress completely
  const handleResetProgress = () => {
    const defaults: UserProgress = {
      stars: 0,
      completedTasksCount: 0,
      wordsStudied: [],
      exceptionsLearnedCount: 0,
      streakDays: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      dailyWordsCount: 0,
      dailyExercisesCount: 0,
      level: 1,
    };
    saveStatsToStorage(defaults);
    saveMistakesToStorage({});
  };

  // Navigations launchers
  const launchTheory = (sectionId: string) => {
    playClick();
    setTheoryInitialTab(sectionId);
    setView("theory");
  };

  const launchExercise = (type: string) => {
    playClick();
    setExerciseType(type);
    setView("exercise");
  };

  const getLevelTitle = (lvl: number) => {
    switch (lvl) {
      case 1: return "Սկսնակ (A1)";
      case 2: return "Աշակերտ (A2)";
      case 3: return "Միջին (B1)";
      case 4: return "Փորձառու (B2)";
      case 5: return "Գիտակ (C1+)";
      default: return "Սկսնակ";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {/* GLOBAL NAVBAR HEADER */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div 
            onClick={() => { playClick(); setView("dashboard"); }}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white font-black text-xl shadow-md shadow-blue-500/20 group-hover:scale-105 transition">
              A
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
                Aprender
                <span className="text-yellow-400 text-xs font-bold bg-yellow-400/10 px-1.5 py-0.2 rounded border border-yellow-400/20">Սպաներեն</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">Ինտերակտիվ Ուսուցում</p>
            </div>
          </div>

          {/* Header Stats Bar & Theme Switchers */}
          <div className="flex items-center gap-4">
            
            {/* Quick stats indicators */}
            <div className="hidden md:flex items-center gap-3">
              <div 
                onClick={() => { playClick(); setView("progress"); }}
                className="flex items-center gap-1.5 bg-yellow-50 dark:bg-yellow-950/25 border border-yellow-100 dark:border-yellow-900/20 text-yellow-800 dark:text-yellow-300 px-3 py-1 rounded-full text-xs font-bold cursor-pointer hover:bg-yellow-100 dark:hover:bg-yellow-950/40 transition"
              >
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <span>{stats.stars} ★</span>
              </div>

              <div 
                onClick={() => { playClick(); setView("progress"); }}
                className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/20 text-red-600 dark:text-red-400 px-3 py-1 rounded-full text-xs font-bold cursor-pointer hover:bg-red-100 dark:hover:bg-red-950/35 transition"
              >
                <Flame className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                <span>{stats.streakDays} օր</span>
              </div>
            </div>

            {/* Dark mode toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-750 transition cursor-pointer"
              title={darkMode ? "Անջատել մութ թեման" : "Միացնել մութ թեման"}
            >
              {darkMode ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* Progress shortcut */}
            <button
              onClick={() => { playClick(); setView("progress"); }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
            >
              Իմ Պրոֆիլը
            </button>

          </div>
        </div>
      </header>

      {/* RENDER INNER SCREENS */}
      <main className="max-w-5xl mx-auto px-4 py-6 md:py-10">
        
        {/* 1. THEORY SCREEN VIEW */}
        {view === "theory" && (
          <TheoryScreen 
            onBack={() => setView("dashboard")} 
            initialTab={theoryInitialTab}
          />
        )}

        {/* 2. EXERCISE SCREEN VIEW */}
        {view === "exercise" && (
          <ExerciseScreen 
            exerciseType={exerciseType}
            onAddMistake={handleAddMistake}
            onEarnStars={handleEarnStars}
            onCompleteExercise={handleCompleteExercise}
            onBack={() => setView("dashboard")}
          />
        )}

        {/* 3. SPEED GAME RUN */}
        {view === "speed" && (
          <SpeedGame 
            onBack={() => setView("dashboard")}
            onRecordResult={handleRecordSpeedResult}
          />
        )}

        {/* 4. MISTAKES VIEWER */}
        {view === "mistakes" && (
          <MistakesScreen 
            mistakes={mistakes}
            onRemoveMistake={handleRemoveMistake}
            onToggleFavorite={handleToggleFavorite}
            onBack={() => setView("dashboard")}
          />
        )}

        {/* 5. ADVANCED STATS VIEWER */}
        {view === "progress" && (
          <ProgressScreen 
            stats={stats}
            onResetProgress={handleResetProgress}
            onBack={() => setView("dashboard")}
          />
        )}

        {/* 6. MAIN HUB / DASHBOARD VIEW */}
        {view === "dashboard" && (
          <div className="space-y-8 animate-fade-in">
            
            {/* WELCOME BANNER WITH DAILY TARGET */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm items-center">
              
              <div className="md:col-span-8 space-y-3">
                <div className="space-y-1">
                  <span className="text-xs text-blue-600 dark:text-blue-400 font-bold tracking-widest uppercase bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full border border-blue-100/30">Իսպաներեն հայերենով</span>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    Բարի գալուստ Aprender!
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm leading-relaxed font-medium">
                    Սովորի՛ր իսպաներեն գոյականների սեռերը, հոդերը և բացառությունները ինտերակտիվ վարժությունների միջոցով։ Քո ներկա մակարդակն է՝ <b className="text-blue-600 dark:text-blue-400">{getLevelTitle(stats.level)}</b>։
                  </p>
                </div>

                {/* Mobile indicators */}
                <div className="flex md:hidden items-center gap-3 pt-2">
                  <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                    <span>{stats.stars} Աստղ</span>
                  </div>
                  <div className="flex items-center gap-1 bg-red-50 dark:bg-red-950/20 border border-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold">
                    <Flame className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                    <span>{stats.streakDays} օր</span>
                  </div>
                </div>
              </div>

              {/* Linear Daily Goal progress widget */}
              <div className="md:col-span-4 p-4 bg-slate-50 dark:bg-slate-850/60 rounded-2xl border border-slate-150 dark:border-slate-800 space-y-3.5">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                  <span>ՕՐԱԿԱՆ ՆՊԱՏԱԿ</span>
                  <span className="text-[10px] text-blue-600 dark:text-blue-400">Կատարված՝ {Math.min(Math.round((stats.dailyExercisesCount / 20) * 100), 100)}%</span>
                </div>
                
                <div className="space-y-1.5">
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-yellow-400 transition-all duration-300 rounded-full"
                      style={{ width: `${Math.min((stats.dailyExercisesCount / 20) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
                    Այսօր սովորել 10 բառ և կատարել 20 վարժություն։
                  </p>
                </div>
              </div>

            </div>

            {/* CARD OF THE DAY (SPOTLIGHT) */}
            <div className="bg-gradient-to-r from-amber-100/60 via-yellow-50 to-amber-50 dark:from-amber-950/20 dark:via-slate-900/90 dark:to-yellow-950/10 p-6 rounded-3xl border border-amber-200/50 dark:border-amber-900/30 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-amber-200/40 dark:border-amber-900/20 pb-2">
                <div className="flex items-center gap-1.5 text-amber-850 dark:text-amber-300">
                  <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
                  <h3 className="font-extrabold text-sm tracking-tight">Օրվա բացառությունը (Card of the Day)</h3>
                </div>
                <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/55 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Բացառություն</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold bg-amber-500 dark:bg-amber-600 text-slate-950 dark:text-white px-2 py-0.5 rounded shadow-sm">
                      {cardOfDay.article}
                    </span>
                    <span className="text-xl font-extrabold text-slate-850 dark:text-white capitalize tracking-wide">
                      {cardOfDay.word}
                    </span>
                    <span className="text-sm font-bold text-slate-400">&mdash;</span>
                    <span className="text-base font-semibold text-slate-700 dark:text-slate-300">
                      {cardOfDay.translation}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                    {cardOfDay.explanation}
                  </p>
                </div>
                <button
                  onClick={() => launchTheory("exceptions")}
                  className="sm:self-center px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl transition-all duration-300 shadow-sm hover:shadow-md hover:shadow-amber-500/10 cursor-pointer whitespace-nowrap shrink-0 border-0"
                >
                  Իմանալ ավելին
                </button>
              </div>
            </div>

            {/* CURRICULUM GRID PATH (BENTO BOX LAYOUT) */}
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <h3 className="font-extrabold text-lg tracking-tight text-slate-850 dark:text-white">
                  Ուսումնական Գործիքներ և Խաղեր
                </h3>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Ընտրե՛ք բաժինը</span>
              </div>

              {/* The Bento Grid Noun Genders */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                
                {/* 1. Masculine & Feminine Gender Card (Double Wide) */}
                <div className="bg-gradient-to-br from-white via-white to-blue-50/20 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/10 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 lg:col-span-2 md:col-span-2 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/40 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Արական և իգական սեռ</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Իմացի՛ր գոյականների արական և իգական սեռերի տարբերությունը, հիմնական կանոններն ու առանձնահատկությունները և անցի՛ր թեստը։
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => launchTheory("genders")}
                      className="flex-1 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-bold rounded-xl border border-slate-150 dark:border-slate-700 transition cursor-pointer text-center"
                    >
                      Տեսություն
                    </button>
                    <button
                      onClick={() => launchExercise("genders")}
                      className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center"
                    >
                      Վարժություն
                    </button>
                  </div>
                </div>

                {/* 2. Articles Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-yellow-50 dark:bg-yellow-950/20 rounded-xl flex items-center justify-center text-yellow-600 dark:text-yellow-400 font-bold">
                      <Award className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Հոդեր (Artículos)</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Որոշյալ (el, la) և անորոշ (un, una) հոդերի օգտագործումն ու հոգնակի թիվը։
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => launchTheory("articles")}
                      className="flex-1 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-bold rounded-xl border border-slate-150 dark:border-slate-700 transition cursor-pointer text-center"
                    >
                      Տեսություն
                    </button>
                    <button
                      onClick={() => launchExercise("articles")}
                      className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center"
                    >
                      Վարժություն
                    </button>
                  </div>
                </div>

                {/* 3. Rules & Endings Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-purple-50 dark:bg-purple-950/20 rounded-xl flex items-center justify-center text-purple-600 dark:text-purple-400 font-bold">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Վերջավորություններ</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Ինչպես հեշտ որոշել սեռը վերջավորություններով՝ -ción, -dad, -aje, -or և այլն։
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => launchTheory("endings")}
                      className="flex-1 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-bold rounded-xl border border-slate-150 dark:border-slate-700 transition cursor-pointer text-center"
                    >
                      Կանոններ
                    </button>
                    <button
                      onClick={() => launchExercise("options")}
                      className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center"
                    >
                      Թեստ
                    </button>
                  </div>
                </div>

                {/* 4. Exceptions Card (Double Wide) */}
                <div className="bg-gradient-to-br from-white via-white to-red-50/10 dark:from-slate-900 dark:via-slate-900 dark:to-red-950/5 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 lg:col-span-2 md:col-span-2 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-red-50 dark:bg-red-950/20 rounded-xl flex items-center justify-center text-red-600 dark:text-red-400 font-bold">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Բացառություններ (Excepciones)</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Սովորի՛ր այն բառերը, որոնք խախտում են հիմնական կանոնները։ Օրինակ՝ իգական բառեր -o-ով, արական բառեր -a-ով, և հունական ծագմամբ -ma-ով վերջացող բառեր։
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => launchTheory("exceptions")}
                      className="flex-1 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-bold rounded-xl border border-slate-150 dark:border-slate-700 transition cursor-pointer text-center"
                    >
                      Ցանկը
                    </button>
                    <button
                      onClick={() => launchExercise("options")}
                      className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center"
                    >
                      Թեստ
                    </button>
                  </div>
                </div>

                {/* 5. Armenian -> Spanish Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold">
                      <FileText className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Հայերենից Իսպաներեն</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Գրիր իսպաներեն համապատասխան գոյականը՝ հաշվի առնելով հոդերը և ուղղագրությունը։
                    </p>
                  </div>
                  <button
                    onClick={() => launchExercise("translation")}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center shadow-sm"
                  >
                    Թարգմանել
                  </button>
                </div>

                {/* 6. Sentence construction Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-orange-50 dark:bg-orange-950/20 rounded-xl flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold">
                      <Layers className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Կազմիր նախադասություն</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Դասավորիր խառը բառերը ճիշտ հերթականությամբ և սովորիր ածականի ու գոյականի համաձայնեցումը։
                    </p>
                  </div>
                  <button
                    onClick={() => launchExercise("sentence")}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center shadow-sm"
                  >
                    Կազմել
                  </button>
                </div>

                {/* 7. Stressed A/HA Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/20 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 font-bold">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Շեշտված a / ha ձայն</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Սովորիր, թե ինչու է el agua fría, և որ դեպքերում է իգական բառը ստանում արական «el» հոդը։
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => launchTheory("stressed")}
                      className="flex-1 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-bold rounded-xl border border-slate-150 dark:border-slate-700 transition cursor-pointer text-center"
                    >
                      Կանոնը
                    </button>
                    <button
                      onClick={() => launchExercise("options")}
                      className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center"
                    >
                      Թեստ
                    </button>
                  </div>
                </div>

                {/* 8. Meaning changes depending on gender */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-sky-50 dark:bg-sky-950/20 rounded-xl flex items-center justify-center text-sky-600 dark:text-sky-400 font-bold">
                      <ArrowLeftRight className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Սեռը և իմաստը</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Իմացի՛ր տարբերությունը el capital և la capital, el cura և la cura, և այլ զույգերի միջև։
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => launchTheory("meanings")}
                      className="flex-1 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-bold rounded-xl border border-slate-150 dark:border-slate-700 transition cursor-pointer text-center"
                    >
                      Զույգերը
                    </button>
                    <button
                      onClick={() => launchExercise("options")}
                      className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center"
                    >
                      Թեստ
                    </button>
                  </div>
                </div>

                {/* 9. Find error in sentences */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-rose-50 dark:bg-rose-950/20 rounded-xl flex items-center justify-center text-rose-600 dark:text-rose-400 font-bold">
                      <Settings className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Գտիր սխալը</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Բացահայտի՛ր քերականական սխալներով նախադասությունները և ուղղի՛ր դրանք ինքնուրույն։
                    </p>
                  </div>
                  <button
                    onClick={() => launchExercise("mistake")}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center shadow-sm"
                  >
                    Ուղղել Սխալը
                  </button>
                </div>

                {/* 10. Interactive Flashcards Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/20 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                      <Layers className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Բառաքարտեր</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Կատարյալ գործիք բառապաշարը և սեռի կանոններն արագ անգիր անելու և կրկնելու համար։
                    </p>
                  </div>
                  <button
                    onClick={() => launchExercise("flashcards")}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center shadow-sm"
                  >
                    Բացել Քարտերը
                  </button>
                </div>

                {/* 11. Connect Pairs / Matching Card (Double Wide) */}
                <div className="bg-gradient-to-br from-white via-white to-teal-50/10 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/5 border border-slate-150/70 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700/60 transition-all duration-300 hover:shadow-[0_12px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 space-y-4 lg:col-span-2 md:col-span-1 col-span-1">
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-teal-50 dark:bg-teal-950/20 rounded-xl flex items-center justify-center text-teal-600 dark:text-teal-400 font-bold">
                      <ArrowLeftRight className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-base">Միացրու Զույգերը</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Միացրու իսպաներեն հոդավոր բառերն իրենց համապատասխան հայերեն թարգմանությունների հետ։ Զարգացրու արագ մտածելու ունակությունը։
                    </p>
                  </div>
                  <button
                    onClick={() => launchExercise("matching")}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition cursor-pointer text-center shadow-sm"
                  >
                    Խաղալ
                  </button>
                </div>

                {/* 12. SPEED CHALLENGE (TIMED SPEED GAME) (Double Wide) */}
                <div className="bg-gradient-to-br from-yellow-400 to-amber-500 text-slate-950 p-6 rounded-3xl flex flex-col justify-between hover:scale-101 hover:-translate-y-1 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/20 shadow-md shadow-yellow-500/10 space-y-4 lg:col-span-2 md:col-span-1 col-span-1">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="w-10 h-10 bg-slate-950/15 rounded-xl flex items-center justify-center font-bold">
                        <Timer className="w-5 h-5 animate-pulse text-slate-950" />
                      </div>
                      <span className="text-[9px] bg-slate-950 text-yellow-400 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">60 Վայրկյան</span>
                    </div>
                    <h4 className="font-extrabold text-slate-950 text-base">Արագության խաղ</h4>
                    <p className="text-[11px] text-slate-950/80 leading-relaxed font-bold">
                      Փորձիր սահմանել նոր ռեկորդներ՝ ճիշտ որոշելով հնարավորինս շատ հոդեր 60 վայրկյանում։ Իդեալական է գիտելիքների արագ ստուգման համար։
                    </p>
                  </div>
                  <button
                    onClick={() => { playClick(); setView("speed"); }}
                    className="w-full py-2.5 bg-slate-950 text-white hover:bg-slate-850 text-[11px] font-bold rounded-xl transition cursor-pointer text-center flex items-center justify-center gap-1 shadow-md shadow-black/20"
                  >
                    <Play className="w-3 h-3 fill-white" />
                    Սկսել Խաղը
                  </button>
                </div>

              </div>
            </div>

            {/* ERROR STATS & RESET CONTROL BAR */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              
              {/* Mistakes review shortcut */}
              <div 
                onClick={() => { playClick(); setView("mistakes"); }}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl flex items-center justify-between hover:border-red-300 dark:hover:border-red-900 cursor-pointer shadow-sm group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl flex items-center justify-center font-bold">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-sm">Իմ սխալները</h4>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">կրկնել և ամրապնդել</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-red-500 bg-red-50 dark:bg-red-950/30 px-3 py-1 rounded-full">
                    {Object.keys(mistakes).length} բառ
                  </span>
                </div>
              </div>

              {/* Progress and Profile shortcut */}
              <div 
                onClick={() => { playClick(); setView("progress"); }}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl flex items-center justify-between hover:border-blue-300 dark:hover:border-blue-800 cursor-pointer shadow-sm group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 rounded-xl flex items-center justify-center font-bold">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-850 dark:text-white text-sm">Իմ առաջընթացը</h4>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">վիճակագրություն և աստղեր</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-green-600 bg-green-50 dark:bg-green-950/30 px-3 py-1 rounded-full">
                    {getLevelTitle(stats.level)}
                  </span>
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* FOOTER METADATA */}
      <footer className="mt-20 border-t border-slate-150 dark:border-slate-850 bg-white dark:bg-slate-900/60 py-6 text-center text-xs text-slate-400 font-semibold space-y-1">
        <p>Aprender &copy; 2026 &mdash; Իսպաներենի Սեռերի և Հոդերի Ուսուցում Հայերենով</p>
        <p className="opacity-60 text-[10px]">Մշակված է ժամանակակից, offline-first ճարտարապետությամբ</p>
      </footer>

    </div>
  );
}
