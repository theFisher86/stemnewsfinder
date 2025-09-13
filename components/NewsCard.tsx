
import React from 'react';
import type { NewsArticle } from '../types';
import { ArticleCategory } from '../types';
import { LinkIcon } from './icons/LinkIcon';
import { UserGroupIcon } from './icons/UserGroupIcon';
import { SaveIcon } from './icons/SaveIcon';


const categoryStyles: Record<ArticleCategory, string> = {
  [ArticleCategory.GRANT]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  [ArticleCategory.NEW_PROGRAM]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  [ArticleCategory.FUNDING]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  [ArticleCategory.AWARD]: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  [ArticleCategory.OTHER]: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300',
};

const RelevanceMeter: React.FC<{ score: number }> = ({ score }) => {
    const width = `${score * 10}%`;
    let colorClass = 'bg-slate-400';
    if (score >= 8) colorClass = 'bg-emerald-500';
    else if (score >= 5) colorClass = 'bg-amber-500';
    else if (score >= 1) colorClass = 'bg-rose-500';

    return (
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
            <div className={`${colorClass} h-2.5 rounded-full`} style={{ width }}></div>
        </div>
    );
};

interface NewsCardProps {
    article: NewsArticle;
    onToggleSave: (article: NewsArticle) => void;
    isSaved: boolean;
}

export const NewsCard: React.FC<NewsCardProps> = ({ article, onToggleSave, isSaved }) => {
  const isValidUrl = article.url && (article.url.startsWith('http://') || article.url.startsWith('https://'));

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-300 border border-slate-200 dark:border-slate-700">
      <div className="flex justify-between items-start">
        <div className="flex-grow">
            <span className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full ${categoryStyles[article.category] || categoryStyles.Other}`}>
                {article.category}
            </span>
            <h3 className="text-lg font-bold mt-2 text-slate-900 dark:text-white">{article.title}</h3>
            <p className="text-sm font-medium text-indigo-500 dark:text-indigo-400">{article.districtName}</p>
        </div>
        <div className="flex items-center gap-2 ml-4 flex-shrink-0">
            <button
                onClick={() => onToggleSave(article)}
                title={isSaved ? "Unsave Opportunity" : "Save for Later"}
                className={`p-2 rounded-full ${isSaved ? 'text-indigo-500 bg-indigo-100 dark:bg-indigo-900/50' : 'text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:text-indigo-400 dark:hover:bg-slate-700'}`}
            >
                <SaveIcon className="w-5 h-5" />
            </button>
            {isValidUrl && (
                <a href={article.url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:text-indigo-400 dark:hover:bg-slate-700">
                  <LinkIcon className="w-5 h-5" />
                </a>
            )}
        </div>
      </div>
      <p className="text-slate-600 dark:text-slate-300 mt-3 text-sm">{article.summary}</p>
      
      {article.contacts && article.contacts.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-2">
                <UserGroupIcon className="w-4 h-4" />
                Key Contacts
            </h4>
            <div className="mt-2 text-sm text-slate-700 dark:text-slate-300">
            {article.contacts.map(contact => (
                <p key={contact.name}><strong>{contact.name}</strong> - <em>{contact.title}</em></p>
            ))}
            </div>
        </div>
      )}

      <div className="mt-4 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
        <div className="w-2/5">
            <span className="font-semibold">Relevance: {article.relevanceScore}/10</span>
            <RelevanceMeter score={article.relevanceScore} />
        </div>
        <div className="text-right">
            {article.publicationDate && <span className="block font-medium">{article.publicationDate}</span>}
            <span className="block truncate max-w-[150px] sm:max-w-[200px]" title={article.sourceName}>{article.sourceName}</span>
        </div>
      </div>
    </div>
  );
};
