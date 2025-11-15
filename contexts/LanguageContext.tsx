import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { translations, Language } from '../translations';

type TranslationKey = keyof (typeof translations)['en'];

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, replacements?: Record<string, string>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const getInitialLanguage = (): Language => {
    const savedLang = localStorage.getItem('gemini-language');
    if (savedLang && Object.keys(translations).includes(savedLang)) {
        return savedLang as Language;
    }
    const browserLang = navigator.language.split('-')[0];
    if(Object.keys(translations).includes(browserLang)){
        return browserLang as Language;
    }
    return 'hi'; // Default to Hindi
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    localStorage.setItem('gemini-language', language);
    document.documentElement.lang = language;
    const appName = translations[language]['appName'] || "Nova Advanced Assistant";
    document.title = appName;
  }, [language]);

  const t = (key: TranslationKey, replacements: Record<string, string> = {}): string => {
    let translation = translations[language][key] || translations['en'][key] || key;
    
    Object.keys(replacements).forEach(placeholder => {
        translation = translation.replace(`{${placeholder}}`, replacements[placeholder]);
    });

    return translation;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};
