import React from 'react';
import { useTranslation } from '../contexts/LanguageContext';
import { translations } from '../translations';

type Language = keyof typeof translations;

interface LanguageSelectorProps {
  disabled: boolean;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ disabled }) => {
  const { language, setLanguage } = useTranslation();
  const availableLanguages = Object.keys(translations) as Language[];

  return (
    <div className="p-4 bg-white/60 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-sm w-full">
      <h3 className="text-sm font-semibold text-gray-600 mb-3 text-center">भाषा / Language</h3>
      <div className="grid grid-cols-2 gap-2">
        {availableLanguages.map((lang) => (
          <button
            key={lang}
            onClick={() => setLanguage(lang)}
            disabled={disabled}
            className={`px-2 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
              language === lang
                ? 'bg-blue-600 text-white shadow focus:ring-blue-500'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:ring-gray-400'
            }`}
          >
            {lang === 'hi' ? 'हिन्दी' : 'English'}
          </button>
        ))}
      </div>
    </div>
  );
};

export default LanguageSelector;
