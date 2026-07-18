/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Timer, Star, RefreshCw, Trophy, Home, CheckCircle2, XCircle } from "lucide-react";
import { UNIQUE_NOUNS, Noun } from "./data";
import { playChime, shuffleArray } from "./utils";

interface SpeedGameProps {
  onBack: () => void;
  onRecordResult: (score: number, attempted: number, correct: number, wrongList: Noun[]) => void;
}

export default function SpeedGame({ onBack, onRecordResult }: SpeedGameProps) {
  const [gameState, setGameState] = useState<"idle" | "playing" | "finished">("idle");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentWord, setCurrentWord] = useState<Noun | null>(null);
  const [options, setOptions] = useState<string[]>(["el", "la", "los", "las"]);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; show: boolean; text: string } | null>(null);
  const [shuffledNouns, setShuffledNouns] = useState<Noun[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [totalAttempted, setTotalAttempted] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [mistakesMade, setMistakesMade] = useState<Noun[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load and shuffle nouns
  const initGame = () => {
    playChime("click");
    const shuffled = shuffleArray(UNIQUE_NOUNS.filter(n => n.article !== "el/la"));
    setShuffledNouns(shuffled);
    setCurrentIndex(0);
    setScore(0);
    setTimeLeft(60);
    setTotalAttempted(0);
    setTotalCorrect(0);
    setMistakesMade([]);
    setFeedback(null);
    setGameState("playing");
    setCurrentWord(shuffled[0]);
  };

  // Timer loop
  useEffect(() => {
    if (gameState === "playing") {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            finishGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState]);

  const finishGame = () => {
    setGameState("finished");
  };

  // Handle article selection
  const handleAnswer = (selected: string) => {
    if (gameState !== "playing" || (feedback && feedback.show)) return;

    if (!currentWord) return;

    const isCorrect = selected === currentWord.article;
    setTotalAttempted(prev => prev + 1);

    if (isCorrect) {
      playChime("success");
      setScore((prev) => prev + 10);
      setTotalCorrect(prev => prev + 1);
      setFeedback({
        isCorrect: true,
        show: true,
        text: `Ճիշտ է! ${currentWord.article} ${currentWord.word}`
      });
    } else {
      playChime("fail");
      setMistakesMade(prev => [...prev, currentWord]);
      setFeedback({
        isCorrect: false,
        show: true,
        text: `Սխալ է! Ճիշտը՝ ${currentWord.article} ${currentWord.word} (${currentWord.translation})`
      });
    }

    // Brief animation pause before going to next word
    setTimeout(() => {
      setFeedback(null);
      const nextIdx = currentIndex + 1;
      if (nextIdx < shuffledNouns.length) {
        setCurrentIndex(nextIdx);
        setCurrentWord(shuffledNouns[nextIdx]);
      } else {
        // Reshuffle if user went through all unique nouns in 60s
        const reshuffled = shuffleArray(UNIQUE_NOUNS.filter(n => n.article !== "el/la"));
        setShuffledNouns(reshuffled);
        setCurrentIndex(0);
        setCurrentWord(reshuffled[0]);
      }
    }, 1000);
  };

  const saveAndExit = () => {
    playChime("click");
    onRecordResult(score, totalAttempted, totalCorrect, mistakesMade);
    onBack();
  };

  // Timer ring percentage
  const timerPercentage = (timeLeft / 60) * 100;

  return (
    <div className="max-w-xl mx-auto px-4 py-8" id="speed-game-screen">
      {/* 1. IDLE STATE / LAUNCHER SCREEN */}
      {gameState === "idle" && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-8 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/40 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <Timer className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-pulse" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Արագության Խաղ (60 վրկ)</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
              Փորձիր ճիշտ գուշակել հնարավորինս շատ գոյականների հոդեր 60 վայրկյանում։ Յուրաքանչյուր ճիշտ պատասխանը տալիս է +10 միավոր։
            </p>
          </div>

          <div className="p-4 bg-yellow-50/40 dark:bg-yellow-950/15 rounded-2xl border border-yellow-100 dark:border-yellow-900/30 text-xs text-yellow-850 dark:text-yellow-400 font-medium max-w-sm mx-auto">
            ⚡ Սխալ պատասխանված բառերն ավտոմատ կերպով կավելանան «Իմ սխալները» բաժնում՝ հետագա կրկնության համար։
          </div>

          <div className="flex flex-col gap-2 pt-4">
            <button
              onClick={initGame}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-semibold shadow-lg shadow-blue-500/20 transition cursor-pointer"
            >
              Սկսել Խաղը
            </button>
            <button
              onClick={() => { playChime("click"); onBack(); }}
              className="w-full py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-2xl font-medium border border-slate-150 dark:border-slate-700 transition cursor-pointer text-sm"
            >
              Հետ դեպի գլխավոր
            </button>
          </div>
        </div>
      )}

      {/* 2. PLAYING STATE */}
      {gameState === "playing" && currentWord && (
        <div className="space-y-6">
          {/* Top Info Header */}
          <div className="flex items-center justify-between">
            {/* Score box */}
            <div className="flex items-center gap-1.5 bg-yellow-50 dark:bg-yellow-950/30 text-yellow-800 dark:text-yellow-400 px-3.5 py-1.5 rounded-full border border-yellow-100 dark:border-yellow-900/30 font-bold text-sm">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>Միավոր՝ {score}</span>
            </div>

            {/* Timer container with a visual ring */}
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-100 dark:border-slate-700">
              <Timer className={`w-4 h-4 ${timeLeft < 10 ? "text-red-500 animate-bounce" : "text-blue-500"}`} />
              <span className={`font-mono font-bold text-sm ${timeLeft < 10 ? "text-red-500" : "text-slate-700 dark:text-slate-300"}`}>
                0:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
              </span>
            </div>
          </div>

          {/* Time progress bar */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${timeLeft < 10 ? "bg-red-500" : "bg-blue-500"}`}
              style={{ width: `${timerPercentage}%` }}
            ></div>
          </div>

          {/* Question card */}
          <div className="relative min-h-[220px] bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 p-8 shadow-xl flex flex-col justify-center items-center text-center overflow-hidden">
            {/* Active background feedback flash */}
            {feedback && (
              <div className={`absolute inset-0 z-0 opacity-10 transition-colors duration-200 ${feedback.isCorrect ? "bg-green-500" : "bg-red-500"}`}></div>
            )}

            <div className="relative z-10 space-y-4">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-widest uppercase">Գոյական</span>
              <h2 className="text-3xl font-extrabold text-slate-850 dark:text-white tracking-wide">
                ___ {currentWord.word.split('_')[0]}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                Թարգմանություն՝ {currentWord.translation}
              </p>
            </div>

            {/* Dynamic Correct/Incorrect visual banner overlay */}
            {feedback && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 bg-white/95 dark:bg-slate-900/95 animate-fade-in">
                {feedback.isCorrect ? (
                  <CheckCircle2 className="w-12 h-12 text-green-500 mb-2 animate-bounce" />
                ) : (
                  <XCircle className="w-12 h-12 text-red-500 mb-2 animate-pulse" />
                )}
                <p className={`font-bold text-base ${feedback.isCorrect ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>
                  {feedback.text}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 max-w-xs leading-relaxed">
                  {currentWord.explanation}
                </p>
              </div>
            )}
          </div>

          {/* Answer Option Buttons Grid */}
          <div className="grid grid-cols-2 gap-3">
            {options.map((opt) => (
              <button
                key={opt}
                onClick={() => handleAnswer(opt)}
                disabled={!!feedback}
                className="py-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-mono font-bold text-lg border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:border-blue-400 dark:hover:border-blue-600 transition disabled:opacity-50 cursor-pointer active:scale-95"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. FINISHED STATE / RESULTS SCREEN */}
      {gameState === "finished" && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-8 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/40 rounded-full flex items-center justify-center mx-auto">
            <Trophy className="w-8 h-8 text-yellow-500" />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Խաղն ավարտվեց!</h2>
            <p className="text-slate-400 dark:text-slate-500 text-xs">Ժամանակն սպառվեց</p>
          </div>

          {/* Stats Bento */}
          <div className="grid grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-lg font-bold text-blue-600 dark:text-blue-400">{score}</div>
              <div className="text-[10px] text-slate-400 font-medium">Միավոր</div>
            </div>
            <div>
              <div className="text-lg font-bold text-green-600 dark:text-green-400">
                {totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0}%
              </div>
              <div className="text-[10px] text-slate-400 font-medium">Ճշտություն</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-700 dark:text-slate-300">
                {totalCorrect}/{totalAttempted}
              </div>
              <div className="text-[10px] text-slate-400 font-medium">Պատասխաններ</div>
            </div>
          </div>

          {/* Mistakes summary brief */}
          {mistakesMade.length > 0 && (
            <div className="text-left space-y-2">
              <h4 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Գրանցված սխալներ ({mistakesMade.length})
              </h4>
              <div className="max-h-28 overflow-y-auto border border-slate-100 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 text-xs font-medium">
                {mistakesMade.map((m, idx) => (
                  <div key={idx} className="p-2 flex items-center justify-between bg-white dark:bg-slate-900">
                    <span className="font-mono font-bold text-red-500">
                      {m.article} {m.word.split('_')[0]}
                    </span>
                    <span className="text-slate-500">{m.translation}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 pt-4">
            <button
              onClick={initGame}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-semibold shadow-lg shadow-blue-500/10 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Խաղալ նորից
            </button>
            <button
              onClick={saveAndExit}
              className="w-full py-3 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl font-medium border border-slate-150 dark:border-slate-850 transition cursor-pointer text-sm flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              Պահպանել և դուրս գալ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
