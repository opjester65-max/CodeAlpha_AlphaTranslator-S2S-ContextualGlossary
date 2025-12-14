import React, { useState } from 'react';
import { AppMode, GlossaryEntry } from './types';
import ConversationMode from './components/ConversationMode';
import TextMode from './components/TextMode';
import GlossaryManager from './components/GlossaryManager';
import { Icons } from './constants';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.CONVERSATION);
  const [glossary, setGlossary] = useState<GlossaryEntry[]>([]);

  // Simple hardcoded sample for demo if empty
  React.useEffect(() => {
    if (glossary.length === 0) {
      setGlossary([
        { term: "Alpha-Translator", translation: "Alpha-Translator (Product)" },
        { term: "Diarization", translation: "Speaker Identification" }
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-brand-500/30">
      <div className="max-w-5xl mx-auto p-4 md:p-6 h-screen flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-accent-600 rounded-lg flex items-center justify-center shadow-lg shadow-brand-500/20">
               <Icons.Chat className="text-white w-6 h-6" />
             </div>
             <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  Alpha-Translator <span className="text-brand-400 font-light">Elite</span>
                </h1>
                <p className="text-xs text-slate-400 uppercase tracking-widest">Multimodal Neural Bridge</p>
             </div>
          </div>
          
          {/* Mode Switcher */}
          <div className="bg-slate-900 p-1 rounded-lg border border-slate-800 flex gap-1">
            <button 
              onClick={() => setMode(AppMode.CONVERSATION)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                mode === AppMode.CONVERSATION 
                  ? 'bg-slate-800 text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icons.Microphone className="w-4 h-4" />
              Conversation
            </button>
            <button 
              onClick={() => setMode(AppMode.TEXT)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                mode === AppMode.TEXT 
                  ? 'bg-slate-800 text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icons.Text className="w-4 h-4" />
              Text Mode
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col gap-6 min-h-0">
          
          <div className="flex-1 min-h-0">
            {mode === AppMode.CONVERSATION ? (
              <ConversationMode glossary={glossary} />
            ) : (
              <TextMode glossary={glossary} />
            )}
          </div>

          {/* Glossary Section (Always visible but compact) */}
          <div className="shrink-0">
            <GlossaryManager glossary={glossary} setGlossary={setGlossary} />
          </div>
        </main>
        
        <footer className="mt-6 text-center text-slate-600 text-xs">
          Powered by Gemini 2.5 Flash • Web Speech API • React 18
        </footer>
      </div>
    </div>
  );
};

export default App;