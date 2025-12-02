import React from 'react';
import { Cat } from 'lucide-react';

interface MascotProps {
  isSpeaking: boolean;
  onClick: () => void;
}

const Mascot: React.FC<MascotProps> = ({ isSpeaking, onClick }) => {
  return (
    <div className="relative flex items-end">
      {/* Mascot Avatar */}
      <button 
        onClick={onClick}
        className={`
          w-20 h-20 md:w-28 md:h-28 bg-pastel-orange rounded-full flex items-center justify-center 
          border-4 border-white shadow-xl transition-transform transform active:scale-90 hover:scale-105
          ${isSpeaking ? 'animate-wiggle ring-4 ring-yellow-300' : ''}
        `}
      >
        <Cat size={56} className="text-white" strokeWidth={2.5} />
      </button>
      
      {/* Visual cue for speaking (optional small icon instead of text) */}
      {isSpeaking && (
        <div className="absolute -top-2 -right-2 bg-white rounded-full p-2 shadow-md animate-bounce">
           <span className="text-xl">🔊</span>
        </div>
      )}
    </div>
  );
};

export default Mascot;