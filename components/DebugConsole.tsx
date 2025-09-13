
import React from 'react';
import { TrashIcon } from './icons/TrashIcon';
import { XMarkIcon } from './icons/XMarkIcon';

interface DebugConsoleProps {
  isOpen: boolean;
  logs: string[];
  onClear: () => void;
  onClose: () => void;
}

export const DebugConsole: React.FC<DebugConsoleProps> = ({ isOpen, logs, onClear, onClose }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 h-1/3 bg-slate-900/90 backdrop-blur-sm text-white border-t border-slate-700 z-40 flex flex-col">
      <div className="flex justify-between items-center p-2 bg-slate-800 flex-shrink-0">
        <h3 className="font-mono text-sm font-bold pl-2">Debug Log</h3>
        <div className="flex items-center gap-2">
          <button onClick={onClear} className="text-slate-400 hover:text-red-500" title="Clear Log">
            <TrashIcon className="w-4 h-4" />
          </button>
          <button onClick={onClose} className="text-slate-400 hover:text-white" title="Close Console">
              <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="overflow-y-auto p-3 font-mono text-xs flex-grow">
        {logs.map((log, index) => (
          <p key={index} className="whitespace-pre-wrap">{log}</p>
        ))}
      </div>
    </div>
  );
};
