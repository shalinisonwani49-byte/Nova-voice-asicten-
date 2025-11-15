import React, { useState, useEffect } from 'react';
import { useTranslation } from '../contexts/LanguageContext';
import { Timer } from '../types';

interface TimersDisplayProps {
  timers: Timer[];
}

const TimersDisplay: React.FC<TimersDisplayProps> = ({ timers }) => {
  const { t } = useTranslation();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const intervalId = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  const formatTime = (ms: number) => {
    if (ms <= 0) return '00:00';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  return (
    <div className="p-4 bg-white/60 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-sm w-full">
      <h3 className="text-sm font-semibold text-gray-600 mb-3 text-center">{t('activeTimers')}</h3>
      <div className="space-y-2">
        {timers.length > 0 ? (
          timers
            .sort((a, b) => a.endTime - b.endTime)
            .map((timer) => {
              const remainingTime = timer.endTime - now;
              return (
                <div key={timer.id} className="flex justify-between items-center text-xs">
                  <span className="text-gray-700 truncate pr-2">{timer.name}</span>
                  <span className="font-mono font-semibold text-gray-800 bg-gray-200/80 px-1.5 py-0.5 rounded">
                    {formatTime(remainingTime)}
                  </span>
                </div>
              );
            })
        ) : (
          <p className="text-xs text-gray-500 text-center">{t('noTimersSet')}</p>
        )}
      </div>
    </div>
  );
};

export default TimersDisplay;
