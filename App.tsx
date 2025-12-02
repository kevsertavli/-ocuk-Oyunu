
import React, { useState } from 'react';
import { GameState } from './types';
import { speak, startListening } from './services/speechService';
import Mascot from './components/Mascot';
import { Mic, ArrowLeft, Shapes, Brain, Puzzle, Palette } from 'lucide-react';

// Games
import SymbolGame from './components/games/SymbolGame';
import MemoryGame from './components/games/MemoryGame';
import PuzzleGame from './components/games/PuzzleGame';
import DrawingGame from './components/games/DrawingGame';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<GameState>(GameState.MENU);
  const [isMascotSpeaking, setIsMascotSpeaking] = useState(false);

  // Wrapper for speak to handle animation state
  const handleSpeak = (text: string) => {
    speak(
      text, 
      () => setIsMascotSpeaking(true),  // onStart
      () => setIsMascotSpeaking(false)  // onEnd
    );
  };

  const handleMascotClick = () => {
    handleSpeak("Merhaba! Hoş geldin. Benimle hangi oyunu oynamak istersin?");
  };

  const handleMicClick = () => {
    startListening((text) => {
      handleSpeak("Seni duydum!");
    });
  };

  const handleSuccess = () => {
    handleSpeak("Aferin! Başardın!");
  };

  const handleFail = () => {
    handleSpeak("Bir daha deneyelim.");
  };

  const renderContent = () => {
    switch (currentScreen) {
      case GameState.SYMBOL_GAME:
        return <SymbolGame speak={handleSpeak} onSuccess={handleSuccess} onFail={handleFail} />;
      case GameState.MEMORY_GAME:
        return <MemoryGame speak={handleSpeak} onSuccess={handleSuccess} onFail={handleFail} />;
      case GameState.PUZZLE_GAME:
        return <PuzzleGame speak={handleSpeak} onSuccess={handleSuccess} />;
      case GameState.DRAWING_GAME:
        return <DrawingGame speak={handleSpeak} />;
      default:
        return (
          <div className="flex flex-col gap-4 w-full max-w-4xl px-4 h-full justify-center">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
               <MenuButton 
                  title="Sembol Oyunu" 
                  color="bg-pastel-orange" 
                  icon={<Shapes size={48} className="text-white" />} 
                  onClick={() => setCurrentScreen(GameState.SYMBOL_GAME)} 
               />
               <MenuButton 
                  title="Kart Oyunu" 
                  color="bg-pastel-green" 
                  icon={<Brain size={48} className="text-white" />} 
                  onClick={() => setCurrentScreen(GameState.MEMORY_GAME)} 
               />
               <MenuButton 
                  title="Yapboz" 
                  color="bg-pastel-blue" 
                  icon={<Puzzle size={48} className="text-white" />} 
                  onClick={() => setCurrentScreen(GameState.PUZZLE_GAME)} 
               />
               <MenuButton 
                  title="Resim Çizme" 
                  color="bg-pastel-pink" 
                  icon={<Palette size={48} className="text-white" />} 
                  onClick={() => setCurrentScreen(GameState.DRAWING_GAME)} 
               />
             </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-child-bg font-sans overflow-hidden">
      {/* Content Area - Takes maximum space */}
      <main className="flex-1 relative flex flex-col items-center justify-center p-2 min-h-0 z-0">
        {renderContent()}
        
        {/* Floating Back Button (Only in games) */}
        {currentScreen !== GameState.MENU && (
          <button 
            onClick={() => setCurrentScreen(GameState.MENU)}
            className="absolute top-4 left-4 z-50 bg-white p-2 rounded-full text-pastel-blue shadow-md border-2 border-pastel-blue active:scale-95"
          >
            <ArrowLeft size={32} />
          </button>
        )}
      </main>

      {/* Bottom Bar (Compact) */}
      <div className="h-16 shrink-0 bg-white/90 backdrop-blur border-t-4 border-pastel-yellow flex items-center justify-between px-6 z-50 relative">
        {/* Mascot positioned to overlap bottom bar slightly but stay out of game way */}
        <div className="absolute bottom-2 left-4 pointer-events-auto">
           <Mascot isSpeaking={isMascotSpeaking} onClick={handleMascotClick} />
        </div>

        {/* Spacer for mascot */}
        <div className="w-24"></div>

        <button 
          onClick={handleMicClick}
          className="w-12 h-12 bg-pastel-blue rounded-full flex items-center justify-center shadow-lg active:scale-95 transition hover:bg-blue-300 border-4 border-white"
        >
          <Mic size={24} color="white" />
        </button>
      </div>
    </div>
  );
};

// Wide Horizontal Button
const MenuButton = ({ title, color, icon, onClick }: { title: string, color: string, icon: React.ReactNode, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`${color} w-full h-24 md:h-32 rounded-3xl shadow-[0_6px_0_rgba(0,0,0,0.1)] flex items-center px-6 gap-4 active:scale-95 active:shadow-none hover:brightness-105 transition-all border-4 border-white group`}
  >
    <div className="bg-white/20 p-3 rounded-2xl group-hover:rotate-12 transition-transform">
      {icon}
    </div>
    <span className="text-white text-xl md:text-3xl font-bold drop-shadow-sm text-left leading-tight flex-1">
      {title}
    </span>
  </button>
);

export default App;
