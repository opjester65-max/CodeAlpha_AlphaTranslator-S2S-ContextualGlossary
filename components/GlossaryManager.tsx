import React, { useRef, useState } from 'react';
import { GlossaryEntry } from '../types';
import { Icons } from '../constants';

interface GlossaryManagerProps {
  glossary: GlossaryEntry[];
  setGlossary: (glossary: GlossaryEntry[]) => void;
}

const GlossaryManager: React.FC<GlossaryManagerProps> = ({ glossary, setGlossary }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n');
        const newEntries: GlossaryEntry[] = [];
        
        // Simple CSV parser (assumes Term,Translation header or just data)
        lines.forEach((line, index) => {
          if (!line.trim()) return;
          const parts = line.split(',');
          if (parts.length >= 2) {
             // Skip header if it looks like "Term,Translation"
             if (index === 0 && parts[0].toLowerCase().includes('term') && parts[1].toLowerCase().includes('trans')) {
               return;
             }
             newEntries.push({
               term: parts[0].trim(),
               translation: parts[1].trim()
             });
          }
        });

        if (newEntries.length === 0) {
          setError("No valid entries found. Use format: Term,Translation");
        } else {
          setGlossary(newEntries);
          setError(null);
        }
      } catch (err) {
        setError("Failed to parse CSV file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <div>
           <h3 className="text-xl font-semibold text-white">Contextual Glossary</h3>
           <p className="text-slate-400 text-sm mt-1">Upload a CSV to ensure correct jargon translation.</p>
        </div>
        <div>
          <input 
            type="file" 
            accept=".csv" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileUpload}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg transition-colors font-medium text-sm"
          >
            <Icons.Upload className="w-4 h-4" />
            Upload CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/20 text-red-200 p-3 rounded-lg text-sm mb-4 border border-red-500/30">
          {error}
        </div>
      )}

      <div className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700 max-h-48 overflow-y-auto">
        {glossary.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            No glossary loaded. CSV format: <code className="bg-slate-800 px-1 rounded">Term, Translation</code>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800 text-slate-300 font-medium">
              <tr>
                <th className="p-3">Term</th>
                <th className="p-3">Translation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {glossary.map((entry, idx) => (
                <tr key={idx} className="hover:bg-slate-800/50">
                  <td className="p-3 font-mono text-brand-500">{entry.term}</td>
                  <td className="p-3">{entry.translation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default GlossaryManager;