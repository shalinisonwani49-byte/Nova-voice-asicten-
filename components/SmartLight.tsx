import React from 'react';
import { useTranslation } from '../contexts/LanguageContext';
import { LightState } from '../types';

interface SmartLightProps {
  state: LightState;
}

const SmartLight: React.FC<SmartLightProps> = ({ state }) => {
  const { t } = useTranslation();

  const lightStyle: React.CSSProperties = {
    backgroundColor: state.on ? state.color : '#4A5568', // gray-700
    opacity: state.on ? state.brightness / 100 : 1,
    boxShadow: state.on ? `0 0 25px 5px ${state.color}` : 'none',
    transition: 'all 0.5s ease-in-out',
  };

  const getStatusText = () => {
    if (!state.on) {
      return t('lightOff');
    }
    return `${t('lightOn')} - ${state.brightness}%`;
  }

  return (
    <div className="p-4 bg-white/60 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-sm w-full flex flex-col items-center">
      <h3 className="text-sm font-semibold text-gray-600 mb-3 text-center">{t('smartLight')}</h3>
      <div className="w-24 h-24 rounded-full flex items-center justify-center mb-2" style={{ backgroundColor: '#1F2937', padding: '1rem' }}>
        <div 
          className="w-full h-full rounded-full"
          style={lightStyle}
        />
      </div>
      <p className="text-xs text-gray-600">{getStatusText()}</p>
    </div>
  );
};

export default SmartLight;
