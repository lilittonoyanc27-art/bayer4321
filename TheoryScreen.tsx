/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { BookOpen, AlertTriangle, ShieldAlert, Award, ArrowLeftRight, HelpCircle, Search, Sparkles } from "lucide-react";
import { 
  MASCULINE_WORDS, 
  FEMININE_WORDS, 
  EXCEPTIONS_WORDS, 
  MA_WORDS, 
  STRESSED_A_WORDS, 
  MEANING_CHANGING_PAIRS, 
  PEOPLE_PROFESSIONS 
} from "./data";
import { playChime } from "./utils";

interface TheoryScreenProps {
  onBack: () => void;
  initialTab?: string;
}

export default function TheoryScreen({ onBack, initialTab = "all" }: TheoryScreenProps) {
  const [activeSection, setActiveSection] = useState<string>(initialTab === "all" ? "genders" : initialTab);
  const [searchTerm, setSearchTerm] = useState("");

  const playClick = () => playChime("click");

  const sections = [
    { id: "genders", title: "Արական և Իգական Սեռ", icon: BookOpen },
    { id: "articles", title: "Հոդեր (Artículos)", icon: Award },
    { id: "endings", title: "Վերջավորություններ", icon: Sparkles },
    { id: "exceptions", title: "Բացառություններ", icon: ShieldAlert },
    { id: "stressed", title: "Շեշտված a / ha", icon: AlertTriangle },
    { id: "meanings", title: "Սեռը և Իմաստը", icon: ArrowLeftRight },
    { id: "professions", title: "Մասնագիտություններ", icon: HelpCircle },
  ];

  // Helper to render lists with search
  const renderWordList = (words: any[], searchPlaceholder: string) => {
    const filtered = words.filter(w => 
      w.word.toLowerCase().includes(searchTerm.toLowerCase()) || 
      w.translation.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
          {filtered.length > 0 ? (
            filtered.map((w, index) => (
              <div 
                key={index} 
                className="flex items-center justify-between p-3 bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-xl hover:border-blue-300 dark:hover:border-blue-700 transition"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mr-2 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded">
                    {w.article === "el/la" ? "el / la" : w.article}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{w.word.split('_')[0]}</span>
                  {w.plural && (
                    <span className="text-xs text-slate-400 block mt-0.5">
                      Հոգնակի՝ {w.pluralArticle === "los/las" ? "los/las" : w.pluralArticle} {w.plural.split('_')[0]}
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-700">
                    {w.translation}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-6 text-slate-400 text-sm">Բառեր չեն գտնվել</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6" id="theory-screen">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => { playClick(); onBack(); }}
          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-2xl shadow-sm border border-slate-150 dark:border-slate-700 font-semibold transition cursor-pointer"
        >
          &larr; Հետ
        </button>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <BookOpen className="text-blue-500 w-6 h-6" />
          Իսպաներենի Գրամատիկա
        </h1>
        <div className="w-20"></div> {/* Spacer */}
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Sidebar Navigation */}
        <div className="lg:col-span-4 space-y-2">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-150/70 dark:border-slate-800 space-y-1 shadow-sm">
            <h3 className="px-3 py-2 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Դասեր</h3>
            {sections.map(sec => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                   key={sec.id}
                  onClick={() => { playClick(); setActiveSection(sec.id); setSearchTerm(""); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left font-bold text-sm transition cursor-pointer ${
                    isActive 
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" 
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-yellow-300" : "text-blue-500"}`} />
                  {sec.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Active content view */}
        <div className="lg:col-span-8">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150/70 dark:border-slate-800 p-6 shadow-sm space-y-6">
            
            {/* 1. GENDERS */}
            {activeSection === "genders" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Արական և իգական սեռ</h2>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                    Իսպաներենում գոյականներն ունեն երկու սեռ՝ **արական** և **իգական**։ Ի տարբերություն հայերենի, որտեղ առարկաներն ու երևույթները չունեն սեռեր, իսպաներենում յուրաքանչյուր բառ (օրինակ՝ գիրքը, սեղանը, երկինքը) պատկանում է որոշակի սեռի։ 
                    Սեռից է կախված, թե ինչ հոդ կամ ածական կգրվի բառի հետ։
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50 rounded-xl">
                    <h3 className="font-bold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2 text-sm">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      Արական սեռ (Masculino)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Սովորաբար վերջանում են <b>-o</b>-ով:</p>
                    <ul className="space-y-1.5 font-medium text-slate-700 dark:text-slate-200 text-xs">
                      <li>• <b>el libro</b> — գիրքը</li>
                      <li>• <b>el vaso</b> — բաժակը</li>
                      <li>• <b>el teléfono</b> — հեռախոսը</li>
                      <li>• <b>el trabajo</b> — աշխատանքը</li>
                      <li>• <b>el zapato</b> — կոշիկը</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-yellow-50/40 dark:bg-yellow-950/10 border border-yellow-100 dark:border-yellow-900/30 rounded-xl">
                    <h3 className="font-bold text-yellow-800 dark:text-yellow-400 mb-2 flex items-center gap-2 text-sm">
                      <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                      Իգական սեռ (Femenino)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Սովորաբար վերջանում են <b>-a</b>-ով:</p>
                    <ul className="space-y-1.5 font-medium text-slate-700 dark:text-slate-200 text-xs">
                      <li>• <b>la casa</b> — տունը</li>
                      <li>• <b>la mesa</b> — սեղանը</li>
                      <li>• <b>la ventana</b> — պատուհանը</li>
                      <li>• <b>la camisa</b> — վերնաշապիկը</li>
                      <li>• <b>la escuela</b> — դպրոցը</li>
                    </ul>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                  <h3 className="font-bold text-slate-800 dark:text-white mb-3 text-sm">Կանոնավոր բառերի բառարան</h3>
                  {renderWordList([...MASCULINE_WORDS.slice(0, 15), ...FEMININE_WORDS.slice(0, 15)], "Փնտրել կանոնավոր բառեր...")}
                </div>
              </div>
            )}

            {/* 2. ARTICLES */}
            {activeSection === "articles" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Հոդեր (Artículos)</h2>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                    Իսպաներենում գոյականներից առաջ գրեթե միշտ դրվում են հոդեր։ Դրանք որոշում են բառի թիվը (եզակի կամ հոգնակի) և սեռը (արական կամ իգական)։
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
                        <th className="p-3 text-slate-500 dark:text-slate-400 font-semibold uppercase">Տեսակը</th>
                        <th className="p-3 text-blue-600 dark:text-blue-400 font-semibold uppercase">Արական (Եզակի)</th>
                        <th className="p-3 text-blue-700 dark:text-blue-500 font-semibold uppercase">Արական (Հոգնակի)</th>
                        <th className="p-3 text-yellow-600 dark:text-yellow-400 font-semibold uppercase">Իգական (Եզակի)</th>
                        <th className="p-3 text-yellow-700 dark:text-yellow-500 font-semibold uppercase font-bold">Իգական (Հոգնակի)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
                      <tr>
                        <td className="p-3 font-bold text-slate-500">Որոշյալ (Definido)</td>
                        <td className="p-3 text-blue-600 font-bold font-mono">el <span className="text-slate-400 text-xs">(el libro)</span></td>
                        <td className="p-3 text-blue-700 font-bold font-mono">los <span className="text-slate-400 text-xs">(los libros)</span></td>
                        <td className="p-3 text-yellow-600 font-bold font-mono">la <span className="text-slate-400 text-xs">(la casa)</span></td>
                        <td className="p-3 text-yellow-700 font-bold font-mono">las <span className="text-slate-400 text-xs">(las casas)</span></td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-500">Անորոշ (Indefinido)</td>
                        <td className="p-3 text-blue-600 font-bold font-mono">un <span className="text-slate-400 text-xs">(un libro)</span></td>
                        <td className="p-3 text-blue-700 font-bold font-mono">unos <span className="text-slate-400 text-xs">(unos libros)</span></td>
                        <td className="p-3 text-yellow-600 font-bold font-mono">una <span className="text-slate-400 text-xs">(una casa)</span></td>
                        <td className="p-3 text-yellow-700 font-bold font-mono">unas <span className="text-slate-400 text-xs">(unas casas)</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-xl space-y-3 border border-slate-100 dark:border-slate-800">
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm">Հոգնակի թվի կազմությունը՝</h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <li>• Եթե բառը վերջանում է ձայնավորով, ավելանում է միայն <b>-s</b> (օրինակ՝ <span className="font-mono bg-white dark:bg-slate-850 px-1 rounded">casa &rarr; casas</span>):</li>
                    <li>• Եթե բառը վերջանում է բաղաձայնով, ավելանում է <b>-es</b> (օրինակ՝ <span className="font-mono bg-white dark:bg-slate-850 px-1 rounded">canción &rarr; canciones</span>):</li>
                    <li>• Եթե բառը վերջանում է <b>-z</b>-ով, այն դառնում է <b>-ces</b> (օրինակ՝ <span className="font-mono bg-white dark:bg-slate-850 px-1 rounded">nariz &rarr; narices</span>):</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 3. ENDINGS */}
            {activeSection === "endings" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Վերջավորությունների Կանոններ</h2>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                    Բացի սովորական <b>-o</b> և <b>-a</b> վերջավորություններից, կան այլ հատուկ վերջավորություններ, որոնք հստակ մատնանշում են գոյականի սեռը։
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Feminine Endings */}
                  <div className="p-4 bg-yellow-50/30 dark:bg-yellow-950/10 border border-yellow-100 dark:border-yellow-900/30 rounded-xl space-y-3">
                    <h3 className="font-bold text-yellow-800 dark:text-yellow-400 text-sm">Իգական վերջավորություններ</h3>
                    <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
                      <li>
                        <span className="font-mono font-bold bg-yellow-100 dark:bg-yellow-900/40 px-1.5 py-0.5 rounded text-yellow-800 dark:text-yellow-300 mr-2">-ción / -sión</span>
                        <span className="text-slate-400 block mt-1">Օրինակ՝ la información (տեղեկություն), la canción (երգ)։</span>
                      </li>
                      <li>
                        <span className="font-mono font-bold bg-yellow-100 dark:bg-yellow-900/40 px-1.5 py-0.5 rounded text-yellow-800 dark:text-yellow-300 mr-2">-dad / -tad</span>
                        <span className="text-slate-400 block mt-1">Օրինակ՝ la ciudad (քաղաք), la libertad (ազատություն)։</span>
                      </li>
                      <li>
                        <span className="font-mono font-bold bg-yellow-100 dark:bg-yellow-900/40 px-1.5 py-0.5 rounded text-yellow-800 dark:text-yellow-300 mr-2">-tud / -umbre</span>
                        <span className="text-slate-400 block mt-1">Օրինակ՝ la juventud (երիտասարդություն), la costumbre (սովորույթ)։</span>
                      </li>
                      <li>
                        <span className="font-mono font-bold bg-yellow-100 dark:bg-yellow-900/40 px-1.5 py-0.5 rounded text-yellow-800 dark:text-yellow-300 mr-2">-ie</span>
                        <span className="text-slate-400 block mt-1">Օրինակ՝ la serie (սերիալ/շարք)։</span>
                      </li>
                    </ul>
                  </div>

                  {/* Masculine Endings */}
                  <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50 rounded-xl space-y-3">
                    <h3 className="font-bold text-blue-800 dark:text-blue-300 text-sm">Արական վերջավորություններ</h3>
                    <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
                      <li>
                        <span className="font-mono font-bold bg-blue-100 dark:bg-blue-900/40 px-1.5 py-0.5 rounded text-blue-800 dark:text-blue-300 mr-2">-aje</span>
                        <span className="text-slate-400 block mt-1">Օրինակ՝ el viaje (ճանապարհորդություն), el paisaje (բնապատկեր)։</span>
                      </li>
                      <li>
                        <span className="font-mono font-bold bg-blue-100 dark:bg-blue-900/40 px-1.5 py-0.5 rounded text-blue-800 dark:text-blue-300 mr-2">-or</span>
                        <span className="text-slate-400 block mt-1">Օրինակ՝ el amor (սեր), el color (գույն)։ <b className="text-red-500 font-sans">Բացառություն՝</b> la flor (ծաղիկ), la labor:</span>
                      </li>
                      <li>
                        <span className="font-mono font-bold bg-blue-100 dark:bg-blue-900/40 px-1.5 py-0.5 rounded text-blue-800 dark:text-blue-300 mr-2">-ón / -ín / -án</span>
                        <span className="text-slate-400 block mt-1">Օրինակ՝ el corazón (սիրտ), el jardín (պարտեզ)։</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* 4. EXCEPTIONS */}
            {activeSection === "exceptions" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Բացառություններ (Excepciones)</h2>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                    Սրանք այն բառերն են, որոնք խախտում են հիմնական վերջավորությունների կանոնները։ Դրանք պետք է սովորել անգիր։
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-yellow-50/30 dark:bg-yellow-950/10 border border-yellow-100 dark:border-yellow-900/30 rounded-xl space-y-2">
                    <h3 className="font-bold text-yellow-800 dark:text-yellow-400 text-sm flex items-center gap-1.5">
                      <span className="text-xs bg-yellow-200 dark:bg-yellow-900 text-yellow-800 px-1.5 py-0.5 rounded font-mono">la</span>
                      Իգական բառեր -o-ով
                    </h3>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                      <li>• <b>la mano</b> — ձեռքը</li>
                      <li>• <b>la foto</b> <span className="text-slate-400 text-[10px]">(կրճատ՝ fotografía)</span> — լուսանկարը</li>
                      <li>• <b>la moto</b> <span className="text-slate-400 text-[10px]">(կրճատ՝ motocicleta)</span> — մոտոցիկլը</li>
                      <li>• <b>la radio</b> — ռադիոն</li>
                      <li>• <b>la modelo</b> — մոդելը (կին)</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50 rounded-xl space-y-2">
                    <h3 className="font-bold text-blue-800 dark:text-blue-300 text-sm flex items-center gap-1.5">
                      <span className="text-xs bg-blue-200 dark:bg-blue-900 text-blue-800 px-1.5 py-0.5 rounded font-mono">el</span>
                      Արական բառեր -a-ով
                    </h3>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200 font-medium">
                      <li>• <b>el día</b> — օրը</li>
                      <li>• <b>el mapa</b> — քարտեզը</li>
                      <li>• <b>el planeta</b> — մոլորակը</li>
                      <li>• <b>el sofá</b> — բազմոցը</li>
                    </ul>
                  </div>
                </div>

                <div className="p-4 bg-blue-50/30 dark:bg-blue-950/10 border border-blue-100 dark:border-blue-900/30 rounded-xl space-y-2">
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm">Հունական ծագմամբ -ma-ով վերջացող բառեր (Արական)</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Շատ բառեր, որոնք ունեն հունական ծագում և վերջանում են <b>-ma</b>-ով, արական սեռի են, չնայած վերջին <b>-a</b> տառին։
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs text-blue-700 dark:text-blue-400 pt-2">
                    <div>• el problema</div>
                    <div>• el sistema</div>
                    <div>• el tema</div>
                    <div>• el programa</div>
                    <div>• el idioma</div>
                    <div>• el clima</div>
                    <div>• el poema</div>
                    <div>• el drama</div>
                    <div>• el esquema</div>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                  <h3 className="font-bold text-slate-800 dark:text-white mb-3 text-sm">Բոլոր բացառությունների ցանկը</h3>
                  {renderWordList(EXCEPTIONS_WORDS.slice(0, 30), "Փնտրել բացառություններ...")}
                </div>
              </div>
            )}

            {/* 5. STRESSED A/HA */}
            {activeSection === "stressed" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Շեշտված a / ha ձայնով սկսվող բառեր</h2>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                    Սա իսպաներենի ամենահետաքրքիր կանոններից մեկն է։ Եթե իգական սեռի գոյականը սկսվում է շեշտված **a** կամ **ha** հնչյունով, ապա եզակի թվով այն ստանում է **el** կամ **un** հոդը՝ հնչյունների բախումից խուսափելու համար (*cacofonía*):
                  </p>
                </div>

                <div className="p-4 bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 rounded-xl space-y-3 text-xs leading-relaxed">
                  <h4 className="font-bold text-orange-850 dark:text-orange-400 text-sm">Կարևոր Կանոններ՝</h4>
                  <ul className="space-y-2 text-slate-700 dark:text-slate-300">
                    <li>
                      <span className="font-bold text-slate-800 dark:text-white">1. Բառերը մնում են իգական սեռի:</span>
                      <br /> Քանի որ բառերն իրականում իգական են, նրանց հետ օգտագործվող ածականները պարտադիր պետք է լինեն իգական ձևով։
                      <br />
                      <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">Ճիշտ է՝ el agua fría</span> (սառը ջուրը), ոչ թե <span className="line-through text-red-500">el agua frío</span>:
                    </li>
                    <li>
                      <span className="font-bold text-slate-800 dark:text-white">2. Հոգնակի թվով օգտագործվում է իգական հոդը:</span>
                      <br /> Քանի որ հոգնակիում «s»-ը բաժանում է հնչյունները, բացառությունը վերանում է։
                      <br />
                      <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">las aguas</span>, <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">las águilas blancas</span>:
                    </li>
                    <li>
                      <span className="font-bold text-slate-800 dark:text-white">3. Անորոշ հոդը նույնպես դառնում է արական:</span>
                      <br />
                      <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">un agua fría</span>, <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">un águila grande</span>:
                    </li>
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STRESSED_A_WORDS.slice(0, 6).map((item, idx) => (
                    <div key={idx} className="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl">
                      <div className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400">
                        {item.article} {item.word}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Հոգնակի՝ <span className="font-mono">{item.pluralArticle} {item.plural}</span>
                      </div>
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">
                        Թարգմանություն՝ {item.translation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. MEANINGS AND GENDER */}
            {activeSection === "meanings" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Սեռը և Իմաստը</h2>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                    Կան որոշակի բառեր, որոնք ունեն նույն ուղղագրությունը, սակայն նրանց իմաստը լիովին փոխվում է՝ կախված նրանից, թե արական, թե իգական հոդով են օգտագործվում։
                  </p>
                </div>

                <div className="space-y-4">
                  {MEANING_CHANGING_PAIRS.slice(0, 7).map((pair, idx) => (
                    <div 
                      key={idx} 
                      className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50 rounded-xl space-y-2 hover:border-blue-300 dark:hover:border-blue-700/50 transition"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-150 dark:border-slate-700 pb-2">
                        <span className="font-bold text-base text-slate-800 dark:text-white capitalize">{pair.id}</span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">Իմաստափոխություն</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <div className="flex items-start gap-2">
                          <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 text-xs font-mono px-2 py-0.5 rounded font-bold">el</span>
                          <div>
                            <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100">{pair.masculine}</span>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{pair.masculineTranslation}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-400 text-xs font-mono px-2 py-0.5 rounded font-bold">la</span>
                          <div>
                            <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100">{pair.feminine}</span>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{pair.feminineTranslation}</p>
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800 mt-2">
                        💡 {pair.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. PROFESSIONS */}
            {activeSection === "professions" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Մասնագիտություններ և Մարդիկ</h2>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                    Մարդկանց վերաբերող գոյականների և մասնագիտությունների դեպքում իսպաներենն ունի երկու հիմնական մոդել՝
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Model 1 */}
                  <div className="p-4 bg-blue-50/30 dark:bg-blue-950/10 border border-blue-100 dark:border-blue-900/30 rounded-xl space-y-3">
                    <h3 className="font-bold text-blue-800 dark:text-blue-300 text-sm">1. Փոխվում է բառի վերջավորությունը</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Արական և իգական սեռերն ունեն տարբեր վերջավորություններ (սովորաբար արականը՝ -o կամ բաղաձայն, իգականը՝ -a):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {PEOPLE_PROFESSIONS.filter(p => p.category === "people_ending").map((item, idx) => (
                        <div key={idx} className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-blue-600 dark:text-blue-400 font-mono block">el {item.word}</span>
                            <span className="font-bold text-yellow-600 dark:text-yellow-400 font-mono block">la {item.word.endsWith('or') ? `${item.word}a` : item.word.slice(0, -1) + 'a'}</span>
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 text-right font-medium">{item.translation}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Model 2 */}
                  <div className="p-4 bg-yellow-50/20 dark:bg-yellow-950/10 border border-yellow-100 dark:border-yellow-900/30 rounded-xl space-y-3">
                    <h3 className="font-bold text-yellow-800 dark:text-yellow-400 text-sm">2. Բուն բառը չի փոխվում, փոխվում է միայն հոդը</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Սովորաբար վերաբերում է <b>-ista</b> կամ <b>-ente</b> վերջավորություններով բառերին։
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {PEOPLE_PROFESSIONS.filter(p => p.category === "people_article").map((item, idx) => (
                        <div key={idx} className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-slate-800 dark:text-white font-mono block">el {item.word} / la {item.word}</span>
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 text-right font-medium">{item.translation}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
