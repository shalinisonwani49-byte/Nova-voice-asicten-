import React, { useRef, useEffect, useState } from 'react';
import { useGeminiLive } from './hooks/useGeminiLive';
import { AssistantState, Transcript, Source, Personality } from './types';
import AssistantIcon from './components/AssistantIcon';
import CameraView from './components/CameraView';
import MapDisplay from './components/MapDisplay';
import PersonalitySelector from './components/PersonalitySelector';
import VoiceVisualizer from './components/VoiceVisualizer';
import NotesDisplay from './components/NotesDisplay';
import LanguageSelector from './components/LanguageSelector';
import SmartLight from './components/SmartLight';
import TimersDisplay from './components/TimersDisplay';
import PhoneStatus from './components/PhoneStatus';
import { useTranslation } from './contexts/LanguageContext';

// Basic markdown-to-React parser
const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
    const elements = text.split(/(\*\*.*?\*\*|`.*?`|\n)/g).map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
            return <code key={index} className="bg-gray-200 text-red-600 font-mono text-sm px-1 py-0.5 rounded">{part.slice(1, -1)}</code>;
        }
        if (part === '\n') {
            return <br key={index} />;
        }
        return part;
    });
    return <>{elements}</>;
};

const App: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { t } = useTranslation();
  const { 
    startSession, stopSession, assistantState, transcripts, currentInput, currentOutput, 
    errorMessage, clearHistory, setCameraStreaming, analyserNode,
    personality, setPersonality, notes, lightState, timers, phoneState
  } = useGeminiLive(videoRef, { t });
  
  const [isCameraEnabled, setIsCameraEnabled] = useState(() => {
    try {
      const stored = localStorage.getItem('gemini-camera-enabled');
      return stored ? JSON.parse(stored) : false;
    } catch {
      return false;
    }
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts, currentInput, currentOutput]);

  useEffect(() => {
    localStorage.setItem('gemini-camera-enabled', JSON.stringify(isCameraEnabled));
  }, [isCameraEnabled]);

  useEffect(() => {
    const shouldStream = isCameraEnabled && (assistantState === AssistantState.LISTENING || assistantState === AssistantState.SPEAKING);
    setCameraStreaming?.(shouldStream);
  }, [isCameraEnabled, assistantState, setCameraStreaming]);

  const handleClearHistory = () => {
    if (window.confirm(t('clearHistoryConfirm'))) {
        clearHistory();
        setIsCameraEnabled(false);
    }
  };

  const getStatusText = () => {
    switch (assistantState) {
      case AssistantState.CONNECTING:
        return t('connecting');
      case AssistantState.LISTENING:
        return t('listening');
      case AssistantState.SPEAKING:
        return t('speaking');
      case AssistantState.ERROR:
        return errorMessage || t('errorOccurred');
      case AssistantState.IDLE:
      default:
        return "";
    }
  };

  const SourceIcon: React.FC<{ type: Source['type'] }> = ({ type }) => {
    if (type === 'map') {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    }
    return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m0 18a9 9 0 009-9m-9 9a9 9 0 00-9-9" />
      </svg>
    );
  };
  
  const renderSources = (sources: Source[]) => (
     <div className="mt-2 text-sm">
        <h4 className="font-semibold text-gray-600 flex items-center gap-1.5 mb-1 text-xs">
          {t('sources')}
        </h4>
        <ul className="list-none space-y-1.5">
          {sources.map((source, index) => (
            <li key={index} className="truncate flex items-start gap-2">
               <SourceIcon type={source.type} />
              <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 hover:underline break-all" title={source.uri}>
                {source.title || source.uri}
              </a>
            </li>
          ))}
        </ul>
      </div>
  );

  const renderTranscriptItem = (transcript: Transcript) => {
    const hasContent = transcript.user || transcript.model || transcript.action || (transcript.sources && transcript.sources.length > 0);
    if (!hasContent) return null;
    const canBeEmbedded = (source: Source): boolean => {
      if (source.type !== 'map') return false;
      try {
        const url = new URL(source.uri);
        return url.searchParams.has('query') || url.pathname.includes('/place/');
      } catch { return false; }
    };
    const allSources = transcript.sources || [];
    const embeddableMapSources = allSources.filter(canBeEmbedded);
    const sourcesAsLinks = allSources.filter(s => !canBeEmbedded(s));

    return (
      <div key={transcript.id} className="space-y-4">
        {transcript.user && (
          <div className="flex justify-end">
            <div className="bg-blue-100 rounded-2xl rounded-br-none p-3 max-w-lg">
                <p className="break-words text-gray-800">{transcript.user}</p>
            </div>
          </div>
        )}
        { (transcript.model || transcript.action || allSources.length > 0) && (
          <div className="flex justify-start">
             <div className="bg-gray-100 rounded-2xl rounded-bl-none p-3 max-w-lg">
                {transcript.action && (
                  <p className="text-sm text-yellow-700 italic break-words mb-2">
                    [{t('actionTaken', { action: transcript.action })}]
                  </p>
                )}
                {transcript.model && (
                  <p className="break-words text-gray-800 whitespace-pre-wrap"><SimpleMarkdown text={transcript.model} /></p>
                )}
                {embeddableMapSources.map(source => <MapDisplay key={source.uri} source={source} />)}
                {sourcesAsLinks.length > 0 && renderSources(sourcesAsLinks)}
            </div>
          </div>
        )}
      </div>
    );
  };
  
  const handleMainButtonClick = () => {
    const isActive = assistantState !== AssistantState.IDLE && assistantState !== AssistantState.ERROR;
    if (isActive) stopSession();
    else startSession();
  };

  const isSessionActive = assistantState !== AssistantState.IDLE && assistantState !== AssistantState.ERROR;

  return (
    <main className="bg-gray-100 min-h-screen text-gray-800 flex flex-col items-center justify-center p-2 sm:p-4" style={{fontFamily: "'Inter', sans-serif"}}>
      <div className="w-full max-w-4xl mx-auto flex flex-col lg:flex-row gap-4 h-[calc(100vh-2rem)] sm:h-[calc(100vh-3rem)]">
        
        <aside className="hidden lg:flex lg:flex-col lg:w-1/4 space-y-4">
            <PhoneStatus state={phoneState} />
            <LanguageSelector disabled={isSessionActive} />
            <PersonalitySelector selected={personality} onChange={setPersonality} disabled={isSessionActive} />
            <SmartLight state={lightState} />
            <TimersDisplay timers={timers} />
            <div className="flex-grow min-h-0">
              <NotesDisplay notes={notes} />
            </div>
        </aside>

        <div className="flex-1 flex flex-col bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="flex-1 flex flex-col min-h-0 relative">
                {isCameraEnabled && <CameraView ref={videoRef} className="absolute inset-0" />}
                <div ref={scrollRef} className={`flex-1 overflow-y-auto p-4 space-y-4 ${isCameraEnabled ? 'bg-black/50 backdrop-blur-sm' : ''}`}>
                    {transcripts.length === 0 && !currentInput && !currentOutput && assistantState === AssistantState.IDLE && (
                        <div className={`flex flex-col items-center justify-center h-full text-center ${isCameraEnabled ? 'text-white' : 'text-gray-500'}`}>
                            <h2 className="text-xl font-medium">{t('hello')}</h2>
                            <p className="mt-1">{t('clickToStart')}</p>
                        </div>
                    )}
                    {transcripts.map(renderTranscriptItem)}
                    {currentInput && (
                        <div className="flex justify-end">
                            <div className={`bg-blue-100 rounded-2xl rounded-br-none p-3 max-w-lg ${isCameraEnabled ? 'bg-blue-300/80' : ''}`}>
                                <p className="break-words text-gray-800 italic">{currentInput}</p>
                            </div>
                        </div>
                    )}
                    {currentOutput && (
                        <div className="flex justify-start">
                            <div className={`bg-gray-100 rounded-2xl rounded-bl-none p-3 max-w-lg ${isCameraEnabled ? 'bg-gray-300/80' : ''}`}>
                                <p className="break-words text-gray-800 italic whitespace-pre-wrap"><SimpleMarkdown text={currentOutput} /></p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <div className="p-4 border-t border-gray-200 flex flex-col items-center justify-center gap-2 flex-shrink-0">
                <div className="flex items-center justify-center w-full gap-4">
                    <button 
                        title={t('clearHistory')}
                        onClick={handleClearHistory}
                        disabled={isSessionActive}
                        className="p-2 text-gray-500 hover:text-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                    <div className="relative w-20 h-20">
                        <button
                            onClick={handleMainButtonClick}
                            className="w-full h-full rounded-full transition-transform duration-200 active:scale-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            aria-label={isSessionActive ? t('stopConversation') : t('startConversation')}
                            >
                            <AssistantIcon state={assistantState} />
                        </button>
                        <VoiceVisualizer analyserNode={analyserNode} isAnimating={assistantState === AssistantState.LISTENING} />
                    </div>
                    <button
                        title={t('toggleCamera')}
                        onClick={() => setIsCameraEnabled(prev => !prev)}
                        disabled={isSessionActive}
                        className={`p-2 rounded-full transition-colors ${isCameraEnabled ? 'text-blue-500 bg-blue-100' : 'text-gray-500 hover:bg-gray-200'} disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.55a1 1 0 011.45.89V14.1a1 1 0 01-1.45.89L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    </button>
                </div>
                <p className={`text-sm h-5 text-center ${assistantState === AssistantState.ERROR ? 'text-red-500' : 'text-gray-500'}`}>
                    {getStatusText()}
                </p>
            </div>
        </div>
      </div>
    </main>
  );
};

export default App;