
import React from 'react';
import { AssistantState } from '../types';

interface AssistantIconProps {
  state: AssistantState;
  className?: string;
}

const AssistantIcon: React.FC<AssistantIconProps> = ({ state, className = '' }) => {
  const getAnimationState = () => {
    switch (state) {
      case AssistantState.CONNECTING:
        return 'animate-spin';
      case AssistantState.LISTENING:
        return 'animate-pulse scale-105';
      case AssistantState.SPEAKING:
        return 'animate-pulse-strong';
      case AssistantState.ERROR:
        return 'error';
      default:
        return '';
    }
  };

  const animationClass = getAnimationState();

  return (
    <div className={`relative w-full h-full flex items-center justify-center ${className}`}>
        <style>
            {`
            @keyframes pulse-strong {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.15); opacity: 0.9; }
            }
            .animate-pulse-strong {
                animation: pulse-strong 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
            }
            .gemini-gradient {
                background: conic-gradient(from 180deg at 50% 50%, #4285F4 0deg, #9B59B6 120deg, #EA4335 240deg, #FBBC05 300deg, #34A853 340deg, #4285F4 360deg);
            }
            .gemini-gradient-error {
                background: conic-gradient(from 180deg at 50% 50%, #DC2626 0deg, #F87171 180deg, #DC2626 360deg);
            }
            `}
        </style>
      <div
        className={`w-full h-full rounded-full transition-all duration-500 ${animationClass} ${state === AssistantState.ERROR ? 'gemini-gradient-error' : 'gemini-gradient'}`}
      />
    </div>
  );
};

export default AssistantIcon;
