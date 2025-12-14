import React, { useState, useEffect, useRef } from 'react';
import { GlossaryEntry, LanguageOption, ChatMessage, Speaker } from '../types';
import { translateWithGlossary, synthesizeSpeech } from '../services/geminiService';
import { LANGUAGES, Icons } from '../constants';
import AudioVisualizer from './AudioVisualizer';

interface ConversationModeProps {
  glossary: GlossaryEntry[];
}

// Helper for Web Speech API types
interface IWindow extends Window {
  webkitSpeechRecognition: any;
  SpeechRecognition: any;
}

const ConversationMode: React.FC<ConversationModeProps> = ({ glossary }) => {
  const [langA, setLangA] = useState<LanguageOption>(LANGUAGES[0]); // English
  const [langB, setLangB] = useState<LanguageOption>(LANGUAGES[1]); // Spanish
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isRecording, setIsRecording] = useState<Speaker | null>(null);
  const [processingSpeaker, setProcessingSpeaker] = useState<Speaker | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Microphone for Visualization
  const startMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
    } catch (e) {
      console.error("Mic access denied", e);
    }
  };

  const stopMic = () => {
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
      audioStreamRef.current = null;
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle Speech Recognition logic
  const toggleRecording = async (speaker: Speaker) => {
    const { webkitSpeechRecognition, SpeechRecognition } = window as unknown as IWindow;
    const Recognition = SpeechRecognition || webkitSpeechRecognition;

    if (!Recognition) {
      alert("Browser does not support Speech Recognition. Try Chrome.");
      return;
    }

    if (isRecording === speaker) {
      // STOP RECORDING
      recognitionRef.current?.stop();
      stopMic();
      setIsRecording(null);
      return;
    }

    if (isRecording !== null) {
      // Switch speaker? Stop current first.
      recognitionRef.current?.stop();
    }

    // START RECORDING
    await startMic();
    const recognition = new Recognition();
    recognition.lang = speaker === Speaker.A ? langA.code : langB.code;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsRecording(speaker);
    };

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        handleProcessSpeech(transcript, speaker);
      }
    };

    recognition.onend = () => {
      setIsRecording(null);
      stopMic();
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsRecording(null);
      stopMic();
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleProcessSpeech = async (text: string, speaker: Speaker) => {
    setProcessingSpeaker(speaker);

    const sourceLang = speaker === Speaker.A ? langA : langB;
    const targetLang = speaker === Speaker.A ? langB : langA;

    // 1. Translate
    const translatedText = await translateWithGlossary(text, sourceLang.name, targetLang.name, glossary);
    
    // 2. Synthesize Speech (TTS)
    // IMPORTANT: Gemini TTS is used here for "Wow Factor" 1 - Natural Sounding TTS
    const audioUrl = await synthesizeSpeech(translatedText, targetLang.voiceName);

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      speaker,
      text,
      translation: translatedText,
      originalLang: sourceLang.code,
      targetLang: targetLang.code,
      timestamp: Date.now(),
      audioUrl: audioUrl || undefined
    };

    setMessages(prev => [...prev, newMessage]);
    setProcessingSpeaker(null);

    // Auto-play audio
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play().catch(e => console.error("Playback failed", e));
    }
  };

  const playAudio = (url?: string) => {
    if (url) {
      new Audio(url).play();
    }
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Settings / Top Bar */}
      <div className="flex items-center justify-between bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-lg">
         <div className="flex items-center gap-4 w-1/2">
            <div className="w-3 h-3 rounded-full bg-brand-500"></div>
            <select 
              value={langA.code} 
              onChange={(e) => setLangA(LANGUAGES.find(l => l.code === e.target.value)!)}
              className="bg-transparent text-white font-bold focus:outline-none"
            >
              {LANGUAGES.map(l => <option key={l.code} value={l.code} className="bg-slate-800">{l.name}</option>)}
            </select>
            <span className="text-xs text-slate-400">Speaker A</span>
         </div>
         <Icons.Exchange className="text-slate-500 w-5 h-5" />
         <div className="flex items-center gap-4 w-1/2 justify-end">
            <span className="text-xs text-slate-400">Speaker B</span>
            <select 
              value={langB.code} 
              onChange={(e) => setLangB(LANGUAGES.find(l => l.code === e.target.value)!)}
              className="bg-transparent text-white font-bold focus:outline-none text-right"
            >
              {LANGUAGES.map(l => <option key={l.code} value={l.code} className="bg-slate-800">{l.name}</option>)}
            </select>
            <div className="w-3 h-3 rounded-full bg-accent-500"></div>
         </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-slate-900/50 rounded-xl overflow-hidden relative flex flex-col border border-slate-800">
        <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
          {messages.length === 0 && (
             <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                <Icons.Chat className="w-16 h-16 mb-4" />
                <p>Start the conversation...</p>
             </div>
          )}
          {messages.map((msg) => {
            const isA = msg.speaker === Speaker.A;
            return (
              <div key={msg.id} className={`flex flex-col ${isA ? 'items-start' : 'items-end'}`}>
                <div className={`max-w-[80%] rounded-2xl p-4 shadow-lg ${isA ? 'bg-slate-800 rounded-tl-none border-l-4 border-brand-500' : 'bg-slate-800 rounded-tr-none border-r-4 border-accent-500'}`}>
                  {/* Original Text */}
                  <div className="text-slate-400 text-sm mb-1 italic">
                    "{msg.text}"
                  </div>
                  {/* Translated Text (Hero) */}
                  <div className="text-white text-lg font-medium leading-snug">
                    {msg.translation}
                  </div>
                  {/* Footer */}
                  <div className="flex items-center justify-between mt-3 border-t border-slate-700/50 pt-2">
                    <span className="text-xs text-slate-500 uppercase font-mono tracking-wider">
                      {isA ? langB.name : langA.name}
                    </span>
                    {msg.audioUrl && (
                      <button onClick={() => playAudio(msg.audioUrl)} className="text-brand-400 hover:text-brand-300">
                        <Icons.VolumeUp className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Controls Area */}
      <div className="grid grid-cols-2 gap-4 h-32">
         {/* Speaker A Control */}
         <button 
           onClick={() => toggleRecording(Speaker.A)}
           disabled={processingSpeaker !== null || (isRecording !== null && isRecording !== Speaker.A)}
           className={`rounded-2xl flex flex-col items-center justify-center transition-all duration-300 border ${
             isRecording === Speaker.A 
               ? 'bg-brand-900/40 border-brand-500 shadow-[0_0_30px_rgba(14,165,233,0.3)]' 
               : 'bg-slate-800 border-slate-700 hover:bg-slate-750'
           } disabled:opacity-30 disabled:cursor-not-allowed relative overflow-hidden group`}
         >
            {isRecording === Speaker.A ? (
              <div className="absolute inset-0 z-0 opacity-50">
                 <AudioVisualizer isRecording={true} stream={audioStreamRef.current} color="#0ea5e9" />
              </div>
            ) : null}
            <div className="z-10 flex flex-col items-center">
              {processingSpeaker === Speaker.A ? (
                <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mb-2"></div>
              ) : (
                <Icons.Microphone className={`w-8 h-8 mb-2 ${isRecording === Speaker.A ? 'text-brand-400 animate-pulse' : 'text-slate-400 group-hover:text-brand-400'}`} />
              )}
              <span className={`font-semibold ${isRecording === Speaker.A ? 'text-brand-400' : 'text-slate-300'}`}>
                {isRecording === Speaker.A ? 'Listening...' : `Speak ${langA.name}`}
              </span>
            </div>
         </button>

         {/* Speaker B Control */}
         <button 
           onClick={() => toggleRecording(Speaker.B)}
           disabled={processingSpeaker !== null || (isRecording !== null && isRecording !== Speaker.B)}
           className={`rounded-2xl flex flex-col items-center justify-center transition-all duration-300 border ${
             isRecording === Speaker.B 
               ? 'bg-accent-900/40 border-accent-500 shadow-[0_0_30px_rgba(99,102,241,0.3)]' 
               : 'bg-slate-800 border-slate-700 hover:bg-slate-750'
           } disabled:opacity-30 disabled:cursor-not-allowed relative overflow-hidden group`}
         >
            {isRecording === Speaker.B ? (
              <div className="absolute inset-0 z-0 opacity-50">
                 <AudioVisualizer isRecording={true} stream={audioStreamRef.current} color="#6366f1" />
              </div>
            ) : null}
            <div className="z-10 flex flex-col items-center">
              {processingSpeaker === Speaker.B ? (
                <div className="w-8 h-8 border-2 border-accent-500 border-t-transparent rounded-full animate-spin mb-2"></div>
              ) : (
                <Icons.Microphone className={`w-8 h-8 mb-2 ${isRecording === Speaker.B ? 'text-accent-400 animate-pulse' : 'text-slate-400 group-hover:text-accent-400'}`} />
              )}
              <span className={`font-semibold ${isRecording === Speaker.B ? 'text-accent-400' : 'text-slate-300'}`}>
                {isRecording === Speaker.B ? 'Listening...' : `Speak ${langB.name}`}
              </span>
            </div>
         </button>
      </div>
    </div>
  );
};

export default ConversationMode;