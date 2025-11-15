import React from 'react';
import { useTranslation } from '../contexts/LanguageContext';

interface NotesDisplayProps {
  notes: string[];
}

const NotesDisplay: React.FC<NotesDisplayProps> = ({ notes }) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col p-4 bg-white/60 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-sm w-full h-full">
      <h3 className="text-sm font-semibold text-gray-600 mb-3 text-center flex-shrink-0">{t('memory')}</h3>
      <div className="overflow-y-auto flex-grow min-h-0">
        {notes.length > 0 ? (
          <ul className="space-y-2 text-xs text-gray-700 list-disc list-inside">
            {notes.map((note, index) => (
              <li key={index} className="break-words">{note}</li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-gray-500 text-center">{t('nothingRemembered')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesDisplay;