/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Trash2, Star, Play, Award, CheckSquare, ListPlus, ArrowLeft, ArrowRight, HelpCircle } from "lucide-react";
import { Noun } from "./data";
import { playChime } from "./utils";

interface MistakeItem {
  word: string;
  article: string;
  translation: string;
  explanation: string;
  errorCount: number;
  lastErrorDate: string;
  isFavorite?: boolean;
}

interface MistakesScreenProps {
  mistakes: { [key: string]: MistakeItem };
  onRemoveMistake: (word: string) => void;
  onToggleFavorite: (word: string) => void;
  onBack: () => void;
}

export default function MistakesScreen({ 
  mistakes, 
  onRemoveMistake, 
  onToggleFavorite, 
  onBack 
}: MistakesScreenProps) {
  
  const [filterMode, setFilterMode] = useState<"all" | "favorites">("all");
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [userSelectedArticle, setUserSelectedArticle] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const playClick = () => playChime("click");

  const mistakeList = Object.values(mistakes);
  const filteredList = filterMode === "favorites" 
    ? mistakeList.filter(m => m.isFavorite) 
    : mistakeList;

  // Review states
  const reviewList = filterMode === "favorites" 
    ? mistakeList.filter(m => m.isFavorite) 
    : mistakeList;

  const startReview = () => {
    playClick();
    if (reviewList.length === 0) return;
    setReviewMode(true);
    setReviewIndex(0);
    setUserSelectedArticle(null);
    setShowExplanation(false);
  };

  const handleReviewAnswer = (selected: string) => {
    if (showExplanation) return;
    const current = reviewList[reviewIndex];
    const correct = selected === current.article;
    setIsCorrect(correct);
    setUserSelectedArticle(selected);
    setShowExplanation(true);

    if (correct) {
      playChime("success");
    } else {
      playChime("fail");
    }
  };

  const nextReview = () => {
    playClick();
    setShowExplanation(false);
    setUserSelectedArticle(null);
    if (reviewIndex + 1 < reviewList.length) {
      setReviewIndex(prev => prev + 1);
    } else {
      setReviewMode(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6" id="mistakes-screen">
      {/* HEADER SECTION */}
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={() => { playClick(); onBack(); }}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 text-sm font-semibold cursor-pointer"
        >
          &larr; Գլխավոր
        </button>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          Իմ սխալները ({mistakeList.length})
        </h2>
        <div className="w-12"></div>
      </div>

      {/* REVIEW MODE CONTAINER */}
      {reviewMode && reviewList[reviewIndex] ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 p-6 md:p-8 shadow-xl space-y-6">
          <div className="flex justify-between items-center text-xs text-slate-400 font-bold border-b border-slate-100 dark:border-slate-800 pb-3">
            <span>ԿՐԿՆՈՒԹՅՈՒՆ</span>
            <span>{reviewIndex + 1} / {reviewList.length}</span>
          </div>

          <div className="text-center space-y-2 py-4">
            <span className="text-[10px] bg-red-150 text-red-700 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">ՍԽԱԼԻ ԿՐԿՆՈՒԹՅՈՒՆ</span>
            <h3 className="text-3xl font-extrabold text-slate-850 dark:text-white capitalize">
              ___ {reviewList[reviewIndex].word.split('_')[0]}
            </h3>
            <p className="text-sm text-slate-500 font-medium">Թարգմանություն՝ {reviewList[reviewIndex].translation}</p>
          </div>

          {!showExplanation ? (
            <div className="grid grid-cols-2 gap-4">
              {["el", "la"].map((art) => (
                <button
                  key={art}
                  onClick={() => handleReviewAnswer(art)}
                  className="py-4 bg-white hover:bg-slate-50 text-slate-850 font-mono font-bold text-lg border border-slate-200 rounded-2xl shadow-sm transition cursor-pointer"
                >
                  {art}
                </button>
              ))}
            </div>
          ) : (
            <div className={`p-5 rounded-2xl border ${
              isCorrect 
                ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50" 
                : "bg-red-50 dark:bg-red-950/10 border-red-200 dark:border-red-900/30"
            } space-y-3`}>
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <CheckSquare className="w-5 h-5 text-green-500" />
                ) : (
                  <Trash2 className="w-5 h-5 text-red-500" />
                )}
                <span className={`font-bold text-sm ${isCorrect ? "text-green-800 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
                  {isCorrect ? "Այժմ ճիշտ է!" : "Կրկին սխալ է"}
                </span>
              </div>
              
              <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <p><b>Ճիշտ տարբերակը՝</b> <span className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-850 px-2 py-0.5 rounded">{reviewList[reviewIndex].article} {reviewList[reviewIndex].word.split('_')[0]}</span></p>
                <p className="pt-1"><b>Բացատրություն՝</b> {reviewList[reviewIndex].explanation}</p>
                <p className="text-[10px] text-slate-400 pt-1">
                  Գրանցված սխալների քանակը՝ {reviewList[reviewIndex].errorCount} անգամ։
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                {isCorrect && (
                  <button
                    onClick={() => { playClick(); onRemoveMistake(reviewList[reviewIndex].word); }}
                    className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    Հեռացնել ցանկից (Գիտեմ)
                  </button>
                )}
                <button
                  onClick={nextReview}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  Հաջորդը
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <button
            onClick={() => { playClick(); setReviewMode(false); }}
            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
          >
            Դադարեցնել կրկնությունը
          </button>
        </div>
      ) : (
        /* LIST MODE */
        <div className="space-y-4">
          
          {/* CONTROL BAR */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-150 dark:border-slate-800">
            {/* Filter Toggle */}
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-auto">
              <button
                onClick={() => { playClick(); setFilterMode("all"); }}
                className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  filterMode === "all" ? "bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm" : "text-slate-500 dark:text-slate-400"
                }`}
              >
                Բոլորը
              </button>
              <button
                onClick={() => { playClick(); setFilterMode("favorites"); }}
                className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                  filterMode === "favorites" ? "bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm" : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                Ընտրյալներ
              </button>
            </div>

            {/* Repeat button */}
            <button
              onClick={startReview}
              disabled={reviewList.length === 0}
              className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-md shadow-blue-500/10 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              Կրկնել հիմա
            </button>
          </div>

          {/* LIST BOX */}
          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredList.length > 0 ? (
              filteredList.map((m) => (
                <div 
                  key={m.word}
                  className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl hover:border-red-200 dark:hover:border-red-950 transition shadow-sm space-y-2.5"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <span className="font-mono text-xs font-bold text-red-500 bg-red-50 dark:bg-red-950/20 px-2 py-0.5 rounded border border-red-100/30">
                        {m.article} {m.word.split('_')[0]}
                      </span>
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm pt-1">{m.translation}</h4>
                    </div>

                    <div className="flex gap-1.5">
                      {/* Favorite Button */}
                      <button
                        onClick={() => { playClick(); onToggleFavorite(m.word); }}
                        className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-yellow-500 transition cursor-pointer"
                        title="Ավելացնել ընտրյալներում"
                      >
                        <Star className={`w-4 h-4 ${m.isFavorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
                      </button>

                      {/* Remove Button */}
                      <button
                        onClick={() => { playChime("success"); onRemoveMistake(m.word); }}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg text-slate-400 hover:text-red-600 transition cursor-pointer"
                        title="Ես արդեն գիտեմ"
                      >
                        <CheckSquare className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-850 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed text-[11px] flex items-start gap-1.5">
                    <HelpCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                    <span><b>Բացատրություն՝</b> {m.explanation}</span>
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-400 font-bold border-t border-slate-100 dark:border-slate-800 pt-2 px-1">
                    <span>Սխալների քանակ՝ {m.errorCount} անգամ</span>
                    <span>Վերջին սխալ՝ {m.lastErrorDate}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white dark:bg-slate-900 py-12 text-center rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2 shadow-sm">
                <Award className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Գերազանց է</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  {filterMode === "favorites" ? "Դուք դեռ չունեք ընտրյալ սխալներ։" : "Սխալների ցուցակը դատարկ է։ Վարժություններում սխալվելիս բառերն ավտոմատ կհայտնվեն այստեղ։"}
                </p>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
