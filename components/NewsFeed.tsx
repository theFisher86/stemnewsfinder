
import React from 'react';
import { NewsCard } from './NewsCard';
import type { NewsArticle } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { DownloadIcon } from './icons/DownloadIcon';

interface NewsFeedProps {
  articles: NewsArticle[];
  savedArticles: NewsArticle[];
  isLoading: boolean;
  onToggleSave: (article: NewsArticle) => void;
}

const convertToCSV = (articles: NewsArticle[]) => {
  if (articles.length === 0) return '';

  const headers = ['districtName', 'title', 'url', 'sourceName', 'publicationDate', 'summary', 'relevanceScore', 'category', 'contacts'];
  const replacer = (key: string, value: any) => value === null ? '' : value;
  
  const csvRows = articles.map(row => {
    return headers.map(fieldName => {
      let value = (row as any)[fieldName];
      if (fieldName === 'contacts' && Array.isArray(value)) {
        value = value.map(contact => `${contact.name} (${contact.title})`).join(', ');
      }
      let stringified = JSON.stringify(value, replacer);
      if (stringified.startsWith('"')) {
        stringified = stringified.slice(1, -1);
      }
      return `"${stringified.replace(/"/g, '""')}"`;
    }).join(',');
  });

  return [headers.join(','), ...csvRows].join('\r\n');
};

const downloadCSV = (articles: NewsArticle[]) => {
  const csvString = convertToCSV(articles);
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `mi-edu-opportunities-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};


export const NewsFeed: React.FC<NewsFeedProps> = ({ articles, savedArticles, isLoading, onToggleSave }) => {
  return (
    <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Opportunities Found</h2>
        <button
            onClick={() => downloadCSV(articles)}
            disabled={articles.length === 0 || isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-lg text-sm hover:bg-slate-300 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
            title="Export as CSV"
        >
            <DownloadIcon className="w-4 h-4" />
            Export CSV
        </button>
      </div>

      <div className="space-y-4 pr-2 flex-grow max-h-[70vh] overflow-y-auto">
        {isLoading && (
          <div className="flex flex-col items-center justify-center pt-16">
            <LoadingSpinner className="w-12 h-12 text-indigo-500"/>
            <p className="mt-4 text-slate-500 dark:text-slate-400">Searching for the latest news...</p>
          </div>
        )}
        {!isLoading && articles.length === 0 && savedArticles.length === 0 && (
          <div className="text-center pt-16">
            <p className="text-slate-500 dark:text-slate-400">Click "Find Opportunities" to start your research.</p>
          </div>
        )}
        {articles.map((article, index) => (
          <NewsCard key={`${article.url}-${index}`} article={article} onToggleSave={onToggleSave} isSaved={false} />
        ))}

        {savedArticles.length > 0 && (
            <div className="pt-8">
                <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700 pt-4">Saved for Later</h2>
                <div className="space-y-4">
                    {savedArticles.map((article, index) => (
                        <NewsCard key={`${article.url}-saved-${index}`} article={article} onToggleSave={onToggleSave} isSaved={true} />
                    ))}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
