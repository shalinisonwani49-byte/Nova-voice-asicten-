import React from 'react';
import { Personality } from '../types';
import { useTranslation } from '../contexts/LanguageContext';

interface PersonalitySelectorProps {
  selected: Personality;
  onChange: (personality: Personality) => void;
  disabled: boolean;
}

const PersonalitySelector: React.FC<PersonalitySelectorProps> = ({ selected, onChange, disabled }) => {
  const { t } = useTranslation();
  const personalities = Object.values(Personality);

  const getPersonalityName = (p: Personality) => {
    if (p === Personality.NOVA) return p;
    return t('humorous');
  }

  return (
    <div className="p-4 bg-white/60 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-sm w-full">
      <h3 className="text-sm font-semibold text-gray-600 mb-3 text-center">{t('personality')}</h3>
      <div className="grid grid-cols-2 gap-2">
        {personalities.map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            disabled={disabled}
            className={`px-2 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
              selected === p
                ? 'bg-purple-600 text-white shadow focus:ring-purple-500'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:ring-gray-400'
            }`}
          >
            {getPersonalityName(p)}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PersonalitySelector;