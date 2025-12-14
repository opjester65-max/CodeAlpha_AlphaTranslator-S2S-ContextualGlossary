import React, { useState } from 'react';
import { GlossaryEntry, LanguageOption } from '../types';
import { translateWithGlossary } from '../services/geminiService';
import { LANGUAGES, Icons } from '../constants';

interface TextModeProps {
  glossary: GlossaryEntry[];
}

const TextMode: React.FC<TextModeProps> = ({ glossary }) => {
  const [sourceText, setSourceText] = useState('');
  const [targetText, setTargetText] = useState('');
  const [sourceLang, setSourceLang] = useState<LanguageOption>(LANGUAGES[0]); // English
  const [targetLang, setTargetLang] = useState<LanguageOption>(LANGUAGES[1]); // Spanish
  const [isLoading, setIsLoading] = useState(false);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;

    setIsLoading(true);
    const result = await translateWithGlossary(sourceText, sourceLang.name, targetLang.name, glossary);
    setTargetText(result);
    setIsLoading(false);
  };

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(targetText);
    setTargetText(sourceText);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
      {/* Source Input */}
      <div className="bg-slate-800 rounded-xl p-4 flex flex-col shadow-lg border border-slate-700">
        <div className="flex items-center justify-between mb-3 border-b border-slate-700 pb-3">
          <select 
            value={sourceLang.code}
            onChange={(e) => setSourceLang(LANGUAGES.find(l => l.code === e.target.value) || LANGUAGES[0])}
            className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
          >
            {LANGUAGES.map(lang => (
              <option key={lang.code} value={lang.code} className="bg-slate-800">{lang.name}</option>
            ))}
          </select>
          <span className="text-xs text-slate-400 font-mono">Input</span>
        </div>
        <textarea
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          placeholder="Type here..."
          className="flex-1 bg-transparent text-white resize-none focus:outline-none placeholder-slate-500 text-lg leading-relaxed"
        />
        <div className="mt-4 flex justify-between items-center text-slate-400 text-sm">
           <span>{sourceText.length} chars</span>
           {glossary.length > 0 && (
             <span className="text-brand-400 flex items-center gap-1">
               <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
               Glossary Active
             </span>
           )}
        </div>
      </div>

      {/* Middle Controls (Mobile only usually, or absolute center) */}
      <div className="md:hidden flex justify-center -my-3 z-10">
        <button onClick={swapLanguages} className="bg-slate-700 p-2 rounded-full text-white shadow-lg border border-slate-600">
          <Icons.Exchange className="w-5 h-5" />
        </button>
      </div>

      {/* Target Output */}
      <div className="bg-slate-800 rounded-xl p-4 flex flex-col shadow-lg border border-slate-700 relative">
        <div className="flex items-center justify-between mb-3 border-b border-slate-700 pb-3">
          <select 
            value={targetLang.code}
            onChange={(e) => setTargetLang(LANGUAGES.find(l => l.code === e.target.value) || LANGUAGES[1])}
            className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
          >
            {LANGUAGES.map(lang => (
              <option key={lang.code} value={lang.code} className="bg-slate-800">{lang.name}</option>
            ))}
          </select>
          <button onClick={swapLanguages} className="hidden md:block text-slate-400 hover:text-white transition-colors">
            <Icons.Exchange className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 relative">
           {isLoading ? (
             <div className="absolute inset-0 flex items-center justify-center">
               <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
             </div>
           ) : (
             <p className="text-lg leading-relaxed text-slate-200 whitespace-pre-wrap">{targetText || "Translation will appear here..."}</p>
           )}
        </div>
        
        <div className="mt-4 flex justify-end">
          <button 
            onClick={handleTranslate}
            disabled={isLoading || !sourceText}
            className="bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-brand-900/50 transition-all flex items-center gap-2"
          >
            Translate
          </button>
        </div>
      </div>
    </div>
  );
};

export default TextMode;