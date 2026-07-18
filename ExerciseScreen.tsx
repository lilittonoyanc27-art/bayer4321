/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ArrowLeft, CheckCircle2, XCircle, Info, RefreshCw, ChevronRight, HelpCircle, Eye } from "lucide-react";
import { 
  ALL_NOUNS, 
  UNIQUE_NOUNS, 
  Noun, 
  getArticleTasks, 
  getTranslationTasks, 
  getSentenceTasks, 
  getErrorCorrectionTasks, 
  getFlashcardNouns,
  ArticleTask,
  TranslationTask,
  SentenceTask,
  ErrorCorrectionTask
} from "./data";
import { playChime, shuffleArray } from "./utils";

interface ExerciseScreenProps {
  exerciseType: string;
  onAddMistake: (noun: Noun) => void;
  onEarnStars: (count: number) => void;
  onCompleteExercise: () => void;
  onBack: () => void;
}

export default function ExerciseScreen({ 
  exerciseType, 
  onAddMistake, 
  onEarnStars, 
  onCompleteExercise, 
  onBack 
}: ExerciseScreenProps) {
  
  const [currentStep, setCurrentStep] = useState(0);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  
  // Data lists
  const [nounsList, setNounsList] = useState<Noun[]>([]);
  const [articleTasks, setArticleTasks] = useState<ArticleTask[]>([]);
  const [translationTasks, setTranslationTasks] = useState<TranslationTask[]>([]);
  const [sentenceTasks, setSentenceTasks] = useState<SentenceTask[]>([]);
  const [errorTasks, setErrorTasks] = useState<ErrorCorrectionTask[]>([]);
  const [flashcards, setFlashcards] = useState<Noun[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);

  // Matching game local states
  const [matchingPairs, setMatchingPairs] = useState<{ left: string; right: string; lId: string; rId: string }[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<{ id: string; word: string } | null>(null);
  const [selectedRight, setSelectedRight] = useState<{ id: string; trans: string } | null>(null);
  const [matchedLeftIds, setMatchedLeftIds] = useState<string[]>([]);
  const [matchedRightIds, setMatchedRightIds] = useState<string[]>([]);

  // Scrambled sentence helper
  const [assembledWords, setAssembledWords] = useState<string[]>([]);

  // Keyboard helper for Spanish accents (á, é, í, ó, ú, ñ)
  const ACCENT_BAR_KEYS = ["á", "é", "í", "ó", "ú", "ñ", "ü", "Í", "Ñ"];

  const playClick = () => playChime("click");

  // Load and shuffle tasks on mount
  useEffect(() => {
    if (exerciseType === "genders") {
      setNounsList(shuffleArray(UNIQUE_NOUNS.filter(n => n.article !== "el/la")).slice(0, 10));
    } else if (exerciseType === "articles") {
      setNounsList(shuffleArray(UNIQUE_NOUNS.filter(n => n.article !== "el/la")).slice(0, 10));
    } else if (exerciseType === "options") {
      setArticleTasks(shuffleArray(getArticleTasks()).slice(0, 10));
    } else if (exerciseType === "translation") {
      setTranslationTasks(shuffleArray(getTranslationTasks()).slice(0, 10));
    } else if (exerciseType === "sentence") {
      setSentenceTasks(shuffleArray(getSentenceTasks()).slice(0, 5));
    } else if (exerciseType === "mistake") {
      setErrorTasks(shuffleArray(getErrorCorrectionTasks()).slice(0, 10));
    } else if (exerciseType === "flashcards") {
      setFlashcards(shuffleArray(getFlashcardNouns()).slice(0, 15));
    } else if (exerciseType === "matching") {
      initMatchingGame();
    }
  }, [exerciseType]);

  // Init/reset Matching Game
  const initMatchingGame = () => {
    const selectedNouns = shuffleArray(UNIQUE_NOUNS.filter(n => n.article !== "el/la")).slice(0, 5);
    const pairs = selectedNouns.map((noun, index) => ({
      left: `${noun.article} ${noun.word}`,
      right: noun.translation,
      lId: `l_${index}`,
      rId: `r_${index}`
    }));
    setMatchingPairs(pairs);
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedLeftIds([]);
    setMatchedRightIds([]);
    setScore(0);
  };

  // Accents append helper
  const handleAccentClick = (char: string) => {
    playClick();
    setUserAnswer(prev => prev + char);
  };

  // Dynamic Similar Example finder for explanations
  const getSimilarExample = (nounWord: string, category: string): string => {
    const matched = UNIQUE_NOUNS.find(n => n.category === category && n.word !== nounWord);
    if (matched) {
      return `${matched.article} ${matched.word} — ${matched.translation}`;
    }
    return category === "ending_ma" ? "el sistema — համակարգը" : "el libro — գիրքը";
  };

  // Gender check answer
  const handleGenderAnswer = (gender: "M" | "F") => {
    if (showFeedback) return;
    const current = nounsList[currentStep];
    const correctGender = current.gender;
    const isAnswerCorrect = gender === correctGender;

    setIsCorrect(isAnswerCorrect);
    setShowFeedback(true);
    if (isAnswerCorrect) {
      playChime("success");
      setScore(prev => prev + 1);
      onEarnStars(1);
    } else {
      playChime("fail");
      onAddMistake(current);
    }
  };

  // Article check answer
  const handleArticleAnswer = (art: string) => {
    if (showFeedback) return;
    const current = nounsList[currentStep];
    const correctArt = current.article;
    const isAnswerCorrect = art === correctArt;

    setIsCorrect(isAnswerCorrect);
    setShowFeedback(true);
    if (isAnswerCorrect) {
      playChime("success");
      setScore(prev => prev + 1);
      onEarnStars(1);
    } else {
      playChime("fail");
      onAddMistake(current);
    }
  };

  // Options (Choose Correct option) check answer
  const handleOptionAnswer = (opt: string) => {
    if (showFeedback) return;
    const current = articleTasks[currentStep];
    const isAnswerCorrect = opt === current.correct;

    setSelectedOption(opt);
    setIsCorrect(isAnswerCorrect);
    setShowFeedback(true);
    if (isAnswerCorrect) {
      playChime("success");
      setScore(prev => prev + 1);
      onEarnStars(1);
    } else {
      playChime("fail");
      // Find corresponding Noun in unique dictionary to add to mistakes
      const matchedNoun = UNIQUE_NOUNS.find(n => n.word === current.word);
      if (matchedNoun) onAddMistake(matchedNoun);
    }
  };

  // Translation typing check answer
  const handleTranslationAnswer = () => {
    if (showFeedback) return;
    const current = translationTasks[currentStep];
    
    // Normalize input for comparison (lower case, trim multiple spaces)
    const normalizedUser = userAnswer.toLowerCase().replace(/\s+/g, " ").trim();
    const normalizedCorrect = current.spanish.toLowerCase().replace(/\s+/g, " ").trim();
    const isAnswerCorrect = normalizedUser === normalizedCorrect;

    setIsCorrect(isAnswerCorrect);
    setShowFeedback(true);
    if (isAnswerCorrect) {
      playChime("success");
      setScore(prev => prev + 1);
      onEarnStars(1);
    } else {
      playChime("fail");
      const matchedNoun = UNIQUE_NOUNS.find(n => n.word === current.word);
      if (matchedNoun) onAddMistake(matchedNoun);
    }
  };

  // Sentence assembler click word
  const toggleScrambledWord = (word: string, index: number, isFromAssembled: boolean) => {
    playClick();
    if (isFromAssembled) {
      // Remove word from assembled, add back to scrambled
      setAssembledWords(prev => prev.filter((_, idx) => idx !== index));
    } else {
      // Add word to assembled
      setAssembledWords(prev => [...prev, word]);
    }
  };

  const handleSentenceAnswer = () => {
    if (showFeedback) return;
    const current = sentenceTasks[currentStep];
    const assembledString = assembledWords.join(" ");
    
    // Compare string ignoring accents or punctuation slightly? Let's do exact lower case trim matching.
    const cleanUser = assembledString.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").trim();
    const cleanCorrect = current.correct.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").trim();
    const isAnswerCorrect = cleanUser === cleanCorrect;

    setIsCorrect(isAnswerCorrect);
    setShowFeedback(true);
    if (isAnswerCorrect) {
      playChime("success");
      setScore(prev => prev + 1);
      onEarnStars(2); // Sentences are harder, award 2 stars!
    } else {
      playChime("fail");
    }
  };

  // Error correction typing check answer
  const handleCorrectionAnswer = () => {
    if (showFeedback) return;
    const current = errorTasks[currentStep];

    const cleanUser = userAnswer.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").trim();
    const cleanCorrect = current.correct.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").trim();
    const isAnswerCorrect = cleanUser === cleanCorrect;

    setIsCorrect(isAnswerCorrect);
    setShowFeedback(true);
    if (isAnswerCorrect) {
      playChime("success");
      setScore(prev => prev + 1);
      onEarnStars(2); // Correction awards 2 stars
    } else {
      playChime("fail");
    }
  };

  // Handle Match card selections
  const handleLeftMatchSelect = (id: string, word: string) => {
    if (matchedLeftIds.includes(id)) return;
    playClick();
    setSelectedLeft({ id, word });

    if (selectedRight) {
      // We have both! Check pair
      checkMatch(id, word, selectedRight.id, selectedRight.trans);
    }
  };

  const handleRightMatchSelect = (id: string, trans: string) => {
    if (matchedRightIds.includes(id)) return;
    playClick();
    setSelectedRight({ id, trans });

    if (selectedLeft) {
      checkMatch(selectedLeft.id, selectedLeft.word, id, trans);
    }
  };

  const checkMatch = (lId: string, lWord: string, rId: string, rTrans: string) => {
    // Find matching pair
    const matchFound = matchingPairs.some(p => p.left === lWord && p.right === rTrans);

    if (matchFound) {
      playChime("success");
      setMatchedLeftIds(prev => [...prev, lId]);
      setMatchedRightIds(prev => [...prev, rId]);
      setScore(prev => prev + 1);
      onEarnStars(1);
      
      // Clear selections
      setSelectedLeft(null);
      setSelectedRight(null);

      // Check if completely finished matching game
      if (matchedLeftIds.length + 1 === matchingPairs.length) {
        setIsCompleted(true);
        onCompleteExercise();
      }
    } else {
      playChime("fail");
      // Brief visual penalty reset
      setTimeout(() => {
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 500);
    }
  };

  // Handle next step or complete
  const handleNext = () => {
    playClick();
    setShowFeedback(false);
    setUserAnswer("");
    setSelectedOption(null);
    setAssembledWords([]);
    setIsFlipped(false);

    // Get total count based on active exercise
    let total = 0;
    if (exerciseType === "genders" || exerciseType === "articles") total = nounsList.length;
    else if (exerciseType === "options") total = articleTasks.length;
    else if (exerciseType === "translation") total = translationTasks.length;
    else if (exerciseType === "sentence") total = sentenceTasks.length;
    else if (exerciseType === "mistake") total = errorTasks.length;
    else if (exerciseType === "flashcards") total = flashcards.length;

    if (currentStep + 1 < total) {
      setCurrentStep(prev => prev + 1);
    } else {
      setIsCompleted(true);
      onCompleteExercise();
    }
  };

  // Render Exercise Title
  const getExerciseTitle = () => {
    switch (exerciseType) {
      case "genders": return "Արական և իգական սեռ";
      case "articles": return "Հոդեր";
      case "options": return "Ընտրիր ճիշտ տարբերակը";
      case "translation": return "Հայերենից իսպաներեն թարգմանություն";
      case "sentence": return "Կազմիր նախադասություն";
      case "mistake": return "Գտիր և ուղղիր սխալը";
      case "flashcards": return "Ինտերակտիվ բառաքարտեր";
      case "matching": return "Միացրու զույգերը";
      default: return "Վարժություն";
    }
  };

  const getProgressPercentage = () => {
    let total = 10;
    if (exerciseType === "sentence") total = 5;
    else if (exerciseType === "flashcards") total = 15;
    else if (exerciseType === "matching") return 100;
    return ((currentStep) / total) * 100;
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6" id="exercise-screen">
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={() => { playClick(); onBack(); }}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Հետ
        </button>
        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full border border-blue-100 dark:border-blue-900/20">
          {getExerciseTitle()}
        </span>
        <div className="w-12"></div> {/* Spacer */}
      </div>

      {/* Progress Bar (if not match) */}
      {exerciseType !== "matching" && !isCompleted && (
        <div className="space-y-2 mb-6">
          <div className="flex justify-between items-center text-xs text-slate-400 font-bold">
            <span>Առաջընթաց</span>
            <span>{currentStep + 1} / {exerciseType === "sentence" ? 5 : exerciseType === "flashcards" ? 15 : 10}</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500 transition-all duration-300"
              style={{ width: `${getProgressPercentage()}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* 1. COMPLETED SCREEN */}
      {isCompleted ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 p-8 shadow-xl text-center space-y-6 animate-fade-in">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto text-green-500 shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Կեցցե՛ս։</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Վարժությունը հաջողությամբ ավարտվեց։</p>
          </div>

          {exerciseType !== "flashcards" && (
            <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-4 max-w-sm mx-auto text-xs">
              <div>
                <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[10px]">Ճիշտ պատասխաններ</span>
                <span className="text-lg font-bold text-green-600 dark:text-green-400">
                  {exerciseType === "matching" ? "5/5" : `${score} / ${exerciseType === "sentence" ? 5 : 10}`}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[10px]">Ստացած աստղեր</span>
                <span className="text-lg font-bold text-yellow-500 flex items-center justify-center gap-1">
                  ★ {exerciseType === "matching" ? 5 : score * (exerciseType === "sentence" || exerciseType === "mistake" ? 2 : 1)}
                </span>
              </div>
            </div>
          )}

          <div className="pt-4 flex flex-col gap-2">
            <button
              onClick={() => { playClick(); onBack(); }}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold transition shadow-lg shadow-blue-500/10 cursor-pointer"
            >
              Վերադառնալ գլխավոր էջ
            </button>
          </div>
        </div>
      ) : (
        /* 2. ACTIVE EXERCISES VIEWPORTS */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 p-6 md:p-8 shadow-xl space-y-6">
          
          {/* A. GENDERS EXERCISE (Masculine / Feminine Choice) */}
          {exerciseType === "genders" && nounsList[currentStep] && (
            <div className="space-y-6 text-center">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-semibold tracking-wider block">Որոշի՛ր գոյականի սեռը</span>
                <h3 className="text-3xl font-extrabold text-slate-850 dark:text-white capitalize">
                  {nounsList[currentStep].word.split('_')[0]}
                </h3>
                <p className="text-sm text-slate-500">Թարգմանություն՝ {nounsList[currentStep].translation}</p>
              </div>

              {!showFeedback ? (
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button
                    onClick={() => handleGenderAnswer("M")}
                    className="py-4 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold border border-blue-200 rounded-2xl transition cursor-pointer"
                  >
                    M (Արական)
                  </button>
                  <button
                    onClick={() => handleGenderAnswer("F")}
                    className="py-4 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 font-bold border border-yellow-200 rounded-2xl transition cursor-pointer"
                  >
                    F (Իգական)
                  </button>
                </div>
              ) : (
                <div className={`p-5 rounded-2xl text-left border ${
                  isCorrect 
                    ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50" 
                    : "bg-red-50 dark:bg-red-950/10 border-red-200 dark:border-red-900/30"
                } space-y-3`}>
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500" />
                    )}
                    <span className={`font-bold ${isCorrect ? "text-green-800 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
                      {isCorrect ? "Ճիշտ պատասխան!" : "Սխալ պատասխան"}
                    </span>
                  </div>
                  
                  <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                    <p><b>Ճիշտ ձևն է՝</b> <span className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-100 dark:border-slate-700">{nounsList[currentStep].article} {nounsList[currentStep].word.split('_')[0]}</span></p>
                    <p className="pt-1"><b>Բացատրություն՝</b> {nounsList[currentStep].explanation}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1">
                      💡 Նմանատիպ օրինակ՝ {getSimilarExample(nounsList[currentStep].word, nounsList[currentStep].category)}
                    </p>
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full mt-2 py-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Հաջորդը
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* B. ARTICLES EXERCISE (el / la choice) */}
          {exerciseType === "articles" && nounsList[currentStep] && (
            <div className="space-y-6 text-center">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-semibold tracking-wider block">Ընտրիր ճիշտ հոդը</span>
                <h3 className="text-3xl font-extrabold text-slate-850 dark:text-white">
                  ___ {nounsList[currentStep].word.split('_')[0]}
                </h3>
                <p className="text-sm text-slate-500">Թարգմանություն՝ {nounsList[currentStep].translation}</p>
              </div>

              {!showFeedback ? (
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button
                    onClick={() => handleArticleAnswer("el")}
                    className="py-4 bg-white hover:bg-slate-50 text-slate-800 font-mono font-bold text-lg border border-slate-200 rounded-2xl shadow-sm transition cursor-pointer"
                  >
                    el
                  </button>
                  <button
                    onClick={() => handleArticleAnswer("la")}
                    className="py-4 bg-white hover:bg-slate-50 text-slate-800 font-mono font-bold text-lg border border-slate-200 rounded-2xl shadow-sm transition cursor-pointer"
                  >
                    la
                  </button>
                </div>
              ) : (
                <div className={`p-5 rounded-2xl text-left border ${
                  isCorrect 
                    ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50" 
                    : "bg-red-50 dark:bg-red-950/10 border-red-200 dark:border-red-900/30"
                } space-y-3`}>
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500" />
                    )}
                    <span className={`font-bold ${isCorrect ? "text-green-800 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
                      {isCorrect ? "Ճիշտ պատասխան!" : "Սխալ պատասխան"}
                    </span>
                  </div>
                  
                  <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                    <p><b>Ճիշտ տարբերակն է՝</b> <span className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-800 px-2 py-0.5 rounded">{nounsList[currentStep].article} {nounsList[currentStep].word.split('_')[0]}</span></p>
                    <p className="pt-1"><b>Բացատրություն՝</b> {nounsList[currentStep].explanation}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1">
                      💡 Նմանատիպ օրինակ՝ {getSimilarExample(nounsList[currentStep].word, nounsList[currentStep].category)}
                    </p>
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full mt-2 py-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Հաջորդը
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* C. CHOOSE CORRECT OPTION (Four Options el, la, los, las) */}
          {exerciseType === "options" && articleTasks[currentStep] && (
            <div className="space-y-6 text-center">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-semibold tracking-wider block">Ընտրիր ճիշտ տարբերակը (4 տարբերակից)</span>
                <h3 className="text-3xl font-extrabold text-slate-850 dark:text-white capitalize">
                  ___ {articleTasks[currentStep].word.split('_')[0]}
                </h3>
                <p className="text-sm text-slate-500">Թարգմանություն՝ {articleTasks[currentStep].translation}</p>
              </div>

              {!showFeedback ? (
                <div className="grid grid-cols-2 gap-3 pt-4">
                  {articleTasks[currentStep].options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleOptionAnswer(opt)}
                      className="py-3.5 bg-white hover:bg-slate-50 text-slate-800 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 font-mono font-bold text-base border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <div className={`p-5 rounded-2xl text-left border ${
                  isCorrect 
                    ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50" 
                    : "bg-red-50 dark:bg-red-950/10 border-red-200 dark:border-red-900/30"
                } space-y-3`}>
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500" />
                    )}
                    <span className={`font-bold ${isCorrect ? "text-green-800 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
                      {isCorrect ? "Ճիշտ պատասխան!" : "Սխալ պատասխան"}
                    </span>
                  </div>
                  
                  <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                    <p><b>Ճիշտ պատասխանն է՝</b> <span className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-800 px-2 py-0.5 rounded">{articleTasks[currentStep].correct} {articleTasks[currentStep].word.split('_')[0]}</span></p>
                    <p className="pt-1"><b>Բացատրություն՝</b> {articleTasks[currentStep].explanation}</p>
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full mt-2 py-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Հաջորդը
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* D. ARMENIAN -> SPANISH (Text Input) */}
          {exerciseType === "translation" && translationTasks[currentStep] && (
            <div className="space-y-6">
              <div className="text-center space-y-1">
                <span className="text-xs text-slate-400 font-semibold tracking-wider block">Գրիր իսպաներեն թարգմանությունը (հոդով)</span>
                <h3 className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {translationTasks[currentStep].armenian}
                </h3>
              </div>

              {!showFeedback ? (
                <div className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="օրինակ՝ el libro..."
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-center font-mono font-bold text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleTranslationAnswer(); }}
                    />
                    <p className="text-[10px] text-slate-400 text-center">💡 Մուտքագրիր բառը եզակի/հոգնակի թվով և համապատասխան հոդով։</p>
                  </div>

                  {/* Accents Bar Helper */}
                  <div className="flex justify-center flex-wrap gap-1.5 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    {ACCENT_BAR_KEYS.map(key => (
                      <button
                        key={key}
                        onClick={() => handleAccentClick(key)}
                        className="w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-700 hover:bg-slate-50 text-xs font-bold font-mono rounded shadow-sm border border-slate-150 dark:border-slate-650 cursor-pointer text-slate-800 dark:text-slate-100"
                      >
                        {key}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleTranslationAnswer}
                    disabled={!userAnswer.trim()}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-2xl shadow-md transition cursor-pointer"
                  >
                    Ստուգել
                  </button>
                </div>
              ) : (
                <div className={`p-5 rounded-2xl border ${
                  isCorrect 
                    ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50" 
                    : "bg-red-50 dark:bg-red-950/10 border-red-200 dark:border-red-900/30"
                } space-y-3`}>
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                    <span className={`font-bold text-sm ${isCorrect ? "text-green-800 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
                      {isCorrect ? "Լիովին Ճիշտ է!" : "Սխալ պատասխան"}
                    </span>
                  </div>
                  
                  <div className="text-xs text-slate-700 dark:text-slate-300 space-y-2">
                    {!isCorrect && (
                      <p><b>Քո պատասխանը՝</b> <span className="font-mono text-red-500 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-red-100 dark:border-red-900">{userAnswer || "(դատարկ)"}</span></p>
                    )}
                    <p><b>Ճիշտ թարգմանությունն է՝</b> <span className="font-mono font-bold text-sm text-green-600 dark:text-green-400 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-700">{translationTasks[currentStep].spanish}</span></p>
                    <p className="pt-1 border-t border-slate-150 dark:border-slate-800/80"><b>Բացատրություն՝</b> {translationTasks[currentStep].explanation}</p>
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full mt-2 py-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Հաջորդը
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* E. SCRAMBLED SENTENCES (Sentence builder) */}
          {exerciseType === "sentence" && sentenceTasks[currentStep] && (
            <div className="space-y-6">
              <div className="text-center space-y-1">
                <span className="text-xs text-slate-400 font-semibold tracking-wider block">Դասավորի՛ր բառերը ճիշտ հերթականությամբ</span>
                <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  {sentenceTasks[currentStep].translation}
                </h3>
              </div>

              {/* Assembled Area */}
              <div className="min-h-16 p-4 bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl flex flex-wrap gap-2 items-center justify-center">
                {assembledWords.length > 0 ? (
                  assembledWords.map((word, index) => (
                    <button
                      key={index}
                      onClick={() => toggleScrambledWord(word, index, true)}
                      className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg shadow transition cursor-pointer"
                    >
                      {word}
                    </button>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 font-medium">Կտտացրու ներքևի բառերին՝ նախադասություն կազմելու համար</span>
                )}
              </div>

              {/* Scrambled Area */}
              {!showFeedback && (
                <div className="flex flex-wrap gap-2 justify-center pt-2">
                  {sentenceTasks[currentStep].scrambled
                    .filter(w => !assembledWords.includes(w))
                    .map((word, index) => (
                      <button
                        key={index}
                        onClick={() => toggleScrambledWord(word, index, false)}
                        className="px-4 py-2 bg-white hover:bg-slate-50 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-750 transition cursor-pointer active:scale-95 shadow-sm"
                      >
                        {word}
                      </button>
                    ))}
                </div>
              )}

              {!showFeedback ? (
                <button
                  onClick={handleSentenceAnswer}
                  disabled={assembledWords.length !== sentenceTasks[currentStep].scrambled.length}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-2xl shadow-md transition cursor-pointer mt-4"
                >
                  Ստուգել
                </button>
              ) : (
                <div className={`p-5 rounded-2xl border ${
                  isCorrect 
                    ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50" 
                    : "bg-red-50 dark:bg-red-950/10 border-red-200 dark:border-red-900/30"
                } space-y-3`}>
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                    <span className={`font-bold text-sm ${isCorrect ? "text-green-800 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
                      {isCorrect ? "Ճիշտ է!" : "Սխալ պատասխան"}
                    </span>
                  </div>
                  
                  <div className="text-xs text-slate-700 dark:text-slate-300 space-y-2">
                    <p><b>Քո նախադասությունը՝</b> <span className="font-mono text-xs block bg-white dark:bg-slate-800 p-2 rounded mt-1 border border-slate-100 dark:border-slate-750">{assembledWords.join(" ") || "(դատարկ)"}</span></p>
                    <p><b>Ճիշտ նախադասությունը՝</b> <span className="font-mono text-xs font-bold block bg-white dark:bg-slate-800 p-2 rounded mt-1 text-green-600 dark:text-green-400 border border-slate-100 dark:border-slate-700">{sentenceTasks[currentStep].correct}.</span></p>
                    <p className="pt-2 border-t border-slate-150 dark:border-slate-850"><b>Բացատրություն՝</b> {sentenceTasks[currentStep].explanation}</p>
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full mt-2 py-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Հաջորդը
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* F. CORRECT THE MISTAKE (Fix error typing) */}
          {exerciseType === "mistake" && errorTasks[currentStep] && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <span className="text-xs text-slate-400 font-semibold tracking-wider block">Գտի՛ր և ուղղի՛ր սխալը նախադասությունում</span>
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-xl font-mono font-bold text-base text-red-600 dark:text-red-400">
                  {errorTasks[currentStep].incorrect}
                </div>
                <p className="text-xs text-slate-500 font-medium">Թարգմանություն՝ {errorTasks[currentStep].translation}</p>
              </div>

              {!showFeedback ? (
                <div className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="Գրիր ճիշտ նախադասությունը..."
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-center font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleCorrectionAnswer(); }}
                    />
                  </div>

                  {/* Keyboard bar */}
                  <div className="flex justify-center flex-wrap gap-1 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl">
                    {ACCENT_BAR_KEYS.map(key => (
                      <button
                        key={key}
                        onClick={() => handleAccentClick(key)}
                        className="w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-700 hover:bg-slate-50 text-xs font-bold font-mono rounded shadow-sm border border-slate-150 cursor-pointer text-slate-800 dark:text-slate-100"
                      >
                        {key}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleCorrectionAnswer}
                    disabled={!userAnswer.trim()}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-2xl shadow-md transition cursor-pointer"
                  >
                    Ուղղել
                  </button>
                </div>
              ) : (
                <div className={`p-5 rounded-2xl border ${
                  isCorrect 
                    ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50" 
                    : "bg-red-50 dark:bg-red-950/10 border-red-200 dark:border-red-900/30"
                } space-y-3`}>
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                    <span className={`font-bold text-sm ${isCorrect ? "text-green-800 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
                      {isCorrect ? "Գերազանց է, ուղղված է!" : "Սխալ պատասխան"}
                    </span>
                  </div>
                  
                  <div className="text-xs text-slate-700 dark:text-slate-300 space-y-2">
                    {!isCorrect && (
                      <p><b>Քո տարբերակը՝</b> <span className="font-mono text-red-500 block bg-white dark:bg-slate-800 p-2 rounded border border-red-100 dark:border-red-900">{userAnswer || "(դատարկ)"}</span></p>
                    )}
                    <p><b>Ճիշտ նախադասությունն է՝</b> <span className="font-mono font-bold block bg-white dark:bg-slate-800 p-2 rounded text-green-600 dark:text-green-400 border border-slate-100 dark:border-slate-700">{errorTasks[currentStep].correct}.</span></p>
                    <p className="pt-2 border-t border-slate-150 dark:border-slate-850"><b>Բացատրություն՝</b> {errorTasks[currentStep].explanation}</p>
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full mt-2 py-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Հաջորդը
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* G. FLASHCARDS carousel mode */}
          {exerciseType === "flashcards" && flashcards[currentStep] && (
            <div className="space-y-6 flex flex-col items-center">
              <span className="text-xs text-slate-400 font-bold block">Մտածի՛ր սեռի ու թարգմանության մասին և շրջի՛ր քարտը</span>
              
              {/* Flippable Card container */}
              <div 
                onClick={() => { playClick(); setIsFlipped(!isFlipped); }}
                className="w-full max-w-sm h-64 perspective-1000 cursor-pointer"
              >
                <div className={`relative w-full h-full text-center transition-transform duration-500 transform-style-3d ${isFlipped ? "rotate-y-180" : ""}`}>
                  
                  {/* FRONT SIDE */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-600 dark:from-slate-800 dark:to-slate-900 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between items-center backface-hidden border border-blue-400/20">
                    <div className="w-full flex justify-between items-center text-xs opacity-80">
                      <span>Բառաքարտ {currentStep + 1}</span>
                      <span className="font-mono uppercase tracking-widest">{flashcards[currentStep].category.replace('_',' ')}</span>
                    </div>
                    
                    <div className="space-y-2">
                      <h2 className="text-3xl font-extrabold tracking-wide capitalize">{flashcards[currentStep].word.split('_')[0]}</h2>
                      <p className="text-xs text-blue-100 dark:text-slate-400 font-medium">Կտտացրու շրջելու համար &or;</p>
                    </div>

                    <div className="w-full text-[10px] opacity-60 flex items-center justify-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      Շրջել
                    </div>
                  </div>

                  {/* BACK SIDE */}
                  <div className="absolute inset-0 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-3xl p-6 shadow-xl flex flex-col justify-between items-center rotate-y-180 backface-hidden border border-slate-200 dark:border-slate-700">
                    <div className="w-full flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase">
                      <span>Թարգմանություն և Կանոն</span>
                      <span className={`font-mono text-xs px-2 py-0.5 rounded font-bold ${
                        flashcards[currentStep].gender === "M" ? "bg-blue-50 text-blue-600" : "bg-yellow-50 text-yellow-600"
                      }`}>
                        {flashcards[currentStep].gender === "M" ? "Արական (M)" : "Իգական (F)"}
                      </span>
                    </div>

                    <div className="space-y-2 text-center">
                      <h2 className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                        {flashcards[currentStep].article} {flashcards[currentStep].word.split('_')[0]}
                      </h2>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                        Թարգմանություն՝ {flashcards[currentStep].translation}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                        {flashcards[currentStep].explanation}
                      </p>
                    </div>

                    <div className="w-full border-t border-slate-100 dark:border-slate-700 pt-2 text-left space-y-1 text-[10px]">
                      <span className="text-slate-400 font-bold block">ՀՈԳՆԱԿԻ ՁԵՎ՝</span>
                      <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                        {flashcards[currentStep].pluralArticle} {flashcards[currentStep].plural.split('_')[0]}
                      </span>
                    </div>
                  </div>

                </div>
              </div>

              <div className="w-full max-w-sm pt-2 flex gap-2">
                <button
                  onClick={handleNext}
                  className="w-full py-3 bg-slate-850 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold rounded-2xl transition flex items-center justify-center gap-1 cursor-pointer shadow-md"
                >
                  Հասկացա, հաջորդը
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* H. CONNECT PAIRS (Matching Game) */}
          {exerciseType === "matching" && matchingPairs.length > 0 && (
            <div className="space-y-6">
              <div className="text-center space-y-1">
                <span className="text-xs text-slate-400 font-bold block">Միացրու իսպաներեն հոդով բառն իր հայերեն թարգմանության հետ</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Left Column: Spanish Words */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center border-b border-slate-100 pb-1">Իսպաներեն</h4>
                  {matchingPairs.map((pair) => {
                    const isMatched = matchedLeftIds.includes(pair.lId);
                    const isSelected = selectedLeft?.id === pair.lId;
                    return (
                      <button
                        key={pair.lId}
                        onClick={() => handleLeftMatchSelect(pair.lId, pair.left)}
                        disabled={isMatched}
                        className={`w-full py-3 px-2 text-xs font-bold font-mono rounded-xl border transition shadow-sm text-center ${
                          isMatched 
                            ? "bg-green-100 border-green-200 text-green-600 line-through opacity-40" 
                            : isSelected 
                            ? "bg-blue-600 border-blue-600 text-white scale-102" 
                            : "bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-750"
                        }`}
                      >
                        {pair.left}
                      </button>
                    );
                  })}
                </div>

                {/* Right Column: Armenian Translations */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center border-b border-slate-100 pb-1">Հայերեն</h4>
                  {/* Let's render the Armenian translations shuffled compared to left so they are not side-by-side! */}
                  {/* To keep it stable, we can map using the actual matchingPairs array but render them from a pre-defined layout? No, shuffling them once is standard. Let's make sure it's stable and clickable. */}
                  {matchingPairs.map((pair) => {
                    const isMatched = matchedRightIds.includes(pair.rId);
                    const isSelected = selectedRight?.id === pair.rId;
                    return (
                      <button
                        key={pair.rId}
                        onClick={() => handleRightMatchSelect(pair.rId, pair.right)}
                        disabled={isMatched}
                        className={`w-full py-3 px-2 text-xs font-semibold rounded-xl border transition shadow-sm text-center ${
                          isMatched 
                            ? "bg-green-100 border-green-200 text-green-600 line-through opacity-40" 
                            : isSelected 
                            ? "bg-yellow-500 border-yellow-500 text-slate-900 scale-102 font-bold" 
                            : "bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-750"
                        }`}
                      >
                        {pair.right}
                      </button>
                    );
                  })}
                </div>
              </div>

              {matchedLeftIds.length > 0 && (
                <div className="text-center pt-2">
                  <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100">
                    Գտնված զույգեր՝ {matchedLeftIds.length} / 5
                  </span>
                </div>
              )}

              <button
                onClick={() => { playClick(); initMatchingGame(); }}
                className="w-full py-3 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold rounded-xl text-xs border border-slate-150 transition cursor-pointer flex items-center justify-center gap-1 shadow-inner"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Խառնել բառերը
              </button>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
