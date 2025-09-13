
import React, { useState, useEffect } from 'react';
import type { Source } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { LinkIcon } from './icons/LinkIcon';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sources: Source[];
  onUpdateSources: (sources: Source[]) => void;
  customKeywords: string;
  onUpdateCustomKeywords: (keywords: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  sources,
  onUpdateSources,
  customKeywords,
  onUpdateCustomKeywords
}) => {
  const [localKeywords, setLocalKeywords] = useState(customKeywords);

  useEffect(() => {
    setLocalKeywords(customKeywords);
  }, [customKeywords]);

  if (!isOpen) {
    return null;
  }

  const handleSaveKeywords = () => {
    onUpdateCustomKeywords(localKeywords);
    onClose();
  };

  const handleDeleteSource = (uriToDelete: string) => {
    onUpdateSources(sources.filter(source => source.uri !== uriToDelete));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">&times;</button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8">
          {/* Custom Keywords Section */}
          <div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Search Priorities</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Add keywords or topics to help the AI prioritize certain types of news.
            </p>
            <textarea
              value={localKeywords}
              onChange={(e) => setLocalKeywords(e.target.value)}
              rows={4}
              className="mt-3 w-full bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., robotics grants, new manufacturing programs, esports equipment funding"
            />
          </div>

          {/* Sources Section */}
          <div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Managed News Sources</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Review and remove sources the AI has found. Removing a source will prevent it from being used in future searches.
            </p>
            <div className="mt-3 border border-slate-200 dark:border-slate-700 rounded-lg max-h-60 overflow-y-auto">
              <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                {sources.length > 0 ? sources.map(source => (
                  <li key={source.uri} className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-indigo-500">
                        <LinkIcon className="w-4 h-4 flex-shrink-0" />
                      </a>
                      <span className="text-sm text-slate-700 dark:text-slate-300 truncate" title={source.uri}>
                        {source.title || source.uri}
                      </span>
                    </div>
                    <button onClick={() => handleDeleteSource(source.uri)} className="text-slate-400 hover:text-red-500" title="Remove Source">
                      <TrashIcon className="w-4 h-4 flex-shrink-0" />
                    </button>
                  </li>
                )) : (
                    <li className="p-4 text-center text-sm text-slate-500 dark:text-slate-400">No sources found yet.</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 p-6 border-t border-slate-200 dark:border-slate-700">
          <button onClick={onClose} className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600">
            Cancel
          </button>
          <button onClick={handleSaveKeywords} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700">
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
