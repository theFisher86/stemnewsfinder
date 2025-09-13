
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { NewsFeed } from './components/NewsFeed';
import { ChatPanel } from './components/ChatPanel';
import { SettingsModal } from './components/SettingsModal';
import { DebugConsole } from './components/DebugConsole';
import { findNewsOpportunities, continueChat } from './services/geminiService';
import type { NewsArticle, ChatMessage, Source } from './types';
import { MessageRole } from './types';
import { LoadingSpinner } from './components/LoadingSpinner';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { CodeBracketIcon } from './components/icons/CodeBracketIcon';
import { useLocalStorage } from './hooks/useLocalStorage';

const App: React.FC = () => {
  const [articles, setArticles] = useLocalStorage<NewsArticle[]>('foundArticles', []);
  const [savedArticles, setSavedArticles] = useLocalStorage<NewsArticle[]>('savedArticles', []);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useLocalStorage<ChatMessage[]>('chatHistory', []);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [sources, setSources] = useLocalStorage<Source[]>('knownSources', []);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [customKeywords, setCustomKeywords] = useLocalStorage<string>('customKeywords', 'CTE grants, STEM labs, new technology funding, career tech education programs, vocational training facilities');
  const [isDebugOpen, setIsDebugOpen] = useState(false);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);

  const handleLog = useCallback((message: string, isStatus: boolean = false) => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setDebugLogs(prev => [`[${timestamp}] ${message}`, ...prev]);
    if (isStatus) {
        setStatusMessage(message);
    }
  }, []);

  const handleFetchNews = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setStatusMessage('');
    setDebugLogs([]);
    handleLog("Starting new opportunity search...", true);

    try {
      const { newArticles, newSources } = await findNewsOpportunities(customKeywords, sources, handleLog);
      
      setArticles(prevArticles => {
        const existingUrls = new Set([...prevArticles, ...savedArticles].map(a => a.url));
        const uniqueNewArticles = newArticles.filter(a => a.url && !existingUrls.has(a.url));
        const combined = [...uniqueNewArticles, ...prevArticles];
        combined.sort((a, b) => {
            if (b.relevanceScore !== a.relevanceScore) {
                return b.relevanceScore - a.relevanceScore;
            }
            if (a.publicationDate && b.publicationDate) {
                return new Date(b.publicationDate).getTime() - new Date(a.publicationDate).getTime();
            }
            return 0;
        });
        return combined;
      });

      setSources(prevSources => {
        const existingUris = new Set(prevSources.map(s => s.uri));
        const uniqueNewSources = newSources.filter(s => s.uri && !existingUris.has(s.uri));
        return [...prevSources, ...uniqueNewSources];
      });
      
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.message || 'Failed to fetch news. Please ensure your API key is configured correctly.';
      setError(errorMessage);
      handleLog(`ERROR: ${errorMessage}`, true);
    } finally {
      setIsLoading(false);
      setStatusMessage('');
    }
  }, [setArticles, setSources, customKeywords, handleLog, savedArticles, sources]);

  const handleSendMessage = useCallback(async (message: string) => {
    const userMessage: ChatMessage = { role: MessageRole.USER, parts: [{ text: message }] };
    setChatHistory(prev => [...prev, userMessage]);
    setIsChatLoading(true);

    try {
      const modelResponse = await continueChat([...articles, ...savedArticles], chatHistory, message);
      const modelMessage: ChatMessage = { role: MessageRole.MODEL, parts: [{ text: modelResponse }] };
      setChatHistory(prev => [...prev, modelMessage]);
    } catch (err) {
      console.error(err);
      const errorMessage: ChatMessage = { role: MessageRole.MODEL, parts: [{ text: 'Sorry, I encountered an error. Please try again.' }] };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  }, [articles, savedArticles, chatHistory, setChatHistory]);

  const handleClearChat = useCallback(() => {
    setChatHistory([]);
  }, [setChatHistory]);

  const handleUpdateSources = (updatedSources: Source[]) => {
    setSources(updatedSources);
  };
  
  const handleToggleSaveArticle = useCallback((articleToToggle: NewsArticle) => {
    const isAlreadySaved = savedArticles.some(a => a.url === articleToToggle.url);
    
    if (isAlreadySaved) {
        // UN-SAVING: Move from savedArticles back to articles
        setSavedArticles(prev => prev.filter(a => a.url !== articleToToggle.url));
        setArticles(prev => [articleToToggle, ...prev]);
    } else {
        // SAVING: Move from articles to savedArticles
        setArticles(prev => prev.filter(a => a.url !== articleToToggle.url));
        setSavedArticles(prev => [articleToToggle, ...prev]);
    }
  }, [savedArticles, setArticles, setSavedArticles]);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      <Header onOpenSettings={() => setIsSettingsOpen(true)} />
      <main className="p-4 md:p-8">
        <div className="max-w-7xl mx-auto bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 md:p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">Sales Opportunity Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">AI-powered insights for Michigan's CTE & STEM landscape.</p>
            <button
              onClick={handleFetchNews}
              disabled={isLoading}
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all duration-300"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner />
                  <span>Researching...</span>
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5" />
                  <span>Find Opportunities</span>
                </>
              )}
            </button>
            {isLoading && statusMessage && (
              <p className="text-center mt-4 text-sm text-slate-500 dark:text-slate-400 animate-pulse">
                {statusMessage}
              </p>
            )}
          </div>
          
          {error && <div className="text-center my-4 p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
            <div className="lg:col-span-2">
              <NewsFeed 
                articles={articles}
                savedArticles={savedArticles}
                isLoading={isLoading}
                onToggleSave={handleToggleSaveArticle}
              />
            </div>
            <div className="lg:col-span-1">
              <ChatPanel 
                messages={chatHistory} 
                onSendMessage={handleSendMessage} 
                onClearChat={handleClearChat}
                isLoading={isChatLoading} 
              />
            </div>
          </div>
        </div>
      </main>
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        sources={sources}
        onUpdateSources={handleUpdateSources}
        customKeywords={customKeywords}
        onUpdateCustomKeywords={setCustomKeywords}
      />
      <button 
        onClick={() => setIsDebugOpen(prev => !prev)}
        className="fixed bottom-4 right-4 bg-slate-800 text-white p-3 rounded-full shadow-lg hover:bg-slate-700 transition-colors z-50"
        aria-label="Toggle Debug Console"
        title="Toggle Debug Console"
        >
        <CodeBracketIcon className="w-6 h-6" />
      </button>
      <DebugConsole 
        isOpen={isDebugOpen}
        logs={debugLogs}
        onClear={() => setDebugLogs([])}
        onClose={() => setIsDebugOpen(false)}
      />
    </div>
  );
};

export default App;
