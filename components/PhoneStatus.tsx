import React, { useState, useEffect } from 'react';
import { useTranslation } from '../contexts/LanguageContext';

interface PhoneStatusProps {
  state: {
    battery: number;
    network: 'strong' | 'medium' | 'weak';
  };
}

const PhoneStatus: React.FC<PhoneStatusProps> = ({ state }) => {
  const { language } = useTranslation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  const formattedTime = time.toLocaleTimeString(language === 'hi' ? 'hi-IN' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const getBatteryColor = () => {
    if (state.battery > 50) return '#4ADE80'; // green-400
    if (state.battery > 20) return '#FACC15'; // yellow-400
    return '#F87171'; // red-400
  };

  const NetworkIcon: React.FC<{ strength: PhoneStatusProps['state']['network'] }> = ({ strength }) => {
    const bars = [
      { height: '25%', active: strength === 'strong' || strength === 'medium' || strength === 'weak' },
      { height: '50%', active: strength === 'strong' || strength === 'medium' },
      { height: '75%', active: strength === 'strong' },
      { height: '100%', active: strength === 'strong' },
    ];
    return (
      <div className="w-5 h-4 flex items-end gap-0.5">
        {bars.map((bar, i) => (
          <div
            key={i}
            className="w-1 rounded-sm"
            style={{ height: bar.height, backgroundColor: bar.active ? '#4B5563' : '#D1D5DB' }}
          ></div>
        ))}
      </div>
    );
  };
  
  const BatteryIcon: React.FC<{ level: number }> = ({ level }) => {
    return (
      <div className="w-6 h-3.5 border-2 border-gray-700 rounded-sm flex items-center p-0.5 relative">
        <div style={{ width: `${level}%`, backgroundColor: getBatteryColor(), transition: 'width 0.5s' }} className="h-full rounded-sm"></div>
        <div className="w-0.5 h-1.5 bg-gray-700 absolute -right-1 top-1/2 -translate-y-1/2 rounded-r-sm"></div>
      </div>
    );
  };

  return (
    <div className="p-3 bg-white/60 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-sm w-full flex items-center justify-between text-gray-700">
      <div className="font-semibold text-lg">{formattedTime}</div>
      <div className="flex items-center gap-2">
        <NetworkIcon strength={state.network} />
        <BatteryIcon level={state.battery} />
        <span className="text-xs font-medium tabular-nums">{state.battery}%</span>
      </div>
    </div>
  );
};

export default PhoneStatus;