import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Icons } from './Icons';

interface LoggerProps {
  logs: LogEntry[];
}

export const Logger: React.FC<LoggerProps> = ({ logs }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-slate-950 rounded-lg border border-slate-800 overflow-hidden font-mono text-sm">
      <div className="flex items-center px-4 py-2 bg-slate-900 border-b border-slate-800">
        <Icons.Terminal size={16} className="text-slate-400 mr-2" />
        <span className="text-slate-400 font-semibold">Live Logs</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {logs.length === 0 && (
          <div className="text-slate-600 text-center italic mt-10">Waiting for events...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 animate-fade-in">
            <div className="flex-shrink-0 w-16 text-xs text-slate-500 pt-0.5">
              {log.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div className="flex-1 break-words">
              <div className={`flex items-center gap-2 ${
                log.type === 'error' ? 'text-red-400' : 
                log.type === 'success' ? 'text-green-400' : 
                log.type === 'incoming' ? 'text-blue-400' :
                log.type === 'outgoing' ? 'text-purple-400' :
                'text-slate-300'
              }`}>
                {log.type === 'outgoing' && <span className="text-xs bg-purple-500/10 border border-purple-500/20 px-1 rounded">OUT</span>}
                {log.type === 'incoming' && <span className="text-xs bg-blue-500/10 border border-blue-500/20 px-1 rounded">IN</span>}
                <span className="font-medium">{log.message}</span>
              </div>
              {log.payload && (
                <pre className="mt-1 text-xs text-slate-500 bg-slate-900/50 p-2 rounded overflow-x-auto border border-slate-800/50">
                  {JSON.stringify(log.payload, null, 2)}
                </pre>
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
};