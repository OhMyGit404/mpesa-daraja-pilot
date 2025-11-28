import React, { useState } from 'react';
import { DarajaConfig, TransactionDetails } from '../types';
import { generateBackendCode } from '../services/geminiService';
import { Icons } from './Icons';

interface CodeGeneratorProps {
  config: DarajaConfig;
  transaction: TransactionDetails;
}

export const CodeGenerator: React.FC<CodeGeneratorProps> = ({ config, transaction }) => {
  const [code, setCode] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<'node' | 'python' | 'php'>('node');

  const handleGenerate = async () => {
    setLoading(true);
    const generated = await generateBackendCode(config, transaction, language);
    // Strip markdown backticks if present
    const cleanCode = generated.replace(/```(javascript|python|php|node)?/g, '').replace(/```/g, '');
    setCode(cleanCode.trim());
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-lg border border-slate-800 overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
        <div className="flex items-center gap-2">
          <Icons.Code className="text-mpesa" size={18} />
          <h3 className="font-semibold text-white">Integration Assistant</h3>
        </div>
        <div className="flex gap-2">
           <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-slate-800 text-xs text-white border border-slate-700 rounded px-2 py-1 focus:ring-1 focus:ring-mpesa outline-none"
          >
            <option value="node">Node.js</option>
            <option value="python">Python</option>
            <option value="php">PHP</option>
          </select>
          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-1 bg-mpesa hover:bg-mpesa-dark text-white text-xs px-3 py-1 rounded transition-colors disabled:opacity-50"
          >
            {loading ? <Icons.Activity className="animate-spin" size={12} /> : <Icons.Play size={12} />}
            Generate Code
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden relative group">
        {code ? (
          <div className="absolute inset-0 overflow-auto custom-scrollbar">
             <pre className="p-4 text-xs font-mono text-blue-100 leading-relaxed">
              <code>{code}</code>
            </pre>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 p-8 text-center">
            <Icons.Code size={48} className="mb-4 opacity-20" />
            <p>Ready to build.</p>
            <p className="text-sm">Click generate to get production-ready backend code powered by Gemini.</p>
          </div>
        )}
      </div>
    </div>
  );
};