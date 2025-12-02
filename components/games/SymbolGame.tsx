
import React, { useState, useEffect } from 'react';
import { Star, Circle, Triangle, CheckCircle2, Play } from 'lucide-react';
import { SpeakFunction } from '../../types';

interface SymbolGameProps {
  speak: SpeakFunction;
  onSuccess: () => void;
  onFail: () => void;
}

// Reliable Cute Animal Images
const images = {
  cat: "https://img.icons8.com/color/144/cat.png",
  dog: "https://img.icons8.com/color/144/dog.png",
  bird: "https://img.icons8.com/color/144/bird.png"
};

const SYMBOLS = {
  cat: 'star',
  dog: 'circle',
  bird: 'triangle'
};

const SymbolGame: React.FC<SymbolGameProps> = ({ speak, onSuccess, onFail }) => {
  const [viewMode, setViewMode] = useState<'clues' | 'test'>('clues');
  // Track answers for the 3 test animals: key = animal, value = selected symbol
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [shuffledClues, setShuffledClues] = useState<string[][]>([]);
  const [testAnimals, setTestAnimals] = useState<string[]>(['cat', 'dog', 'bird']);

  useEffect(() => {
    // Generate 3 distinct permutations for the clues so they look different
    const base = ['cat', 'dog', 'bird'];
    const p1 = [...base]; 
    const p2 = [base[1], base[2], base[0]];
    const p3 = [base[2], base[0], base[1]];
    setShuffledClues([p1, p2, p3]);

    // Shuffle test animals for the test phase
    setTestAnimals([...base].sort(() => Math.random() - 0.5));
  }, []);

  useEffect(() => {
    if (viewMode === 'clues') {
      speak("Hayvanlar ve şekillerine iyi bak. Hangisi hangisi?");
      setAnswers({});
    } else {
      speak("Hadi bakalım! Her hayvanın şeklini altından seç.");
    }
  }, [viewMode]);

  const handleChoice = (animal: string, symbol: string) => {
    // Determine if correct instantly for feedback
    const correct = SYMBOLS[animal as keyof typeof SYMBOLS] === symbol;
    
    if (correct) {
        // Play click/success sound or subtle feedback?
        // Let's just set the answer. 
        // If we want immediate feedback per card, we can check here.
    } else {
        onFail(); // Audio feedback "Try again"
        return; // Don't set the answer if wrong, let them try again
    }

    const newAnswers = { ...answers, [animal]: symbol };
    setAnswers(newAnswers);

    // Check if all 3 are done
    if (Object.keys(newAnswers).length === 3) {
        // Check correctness (logic guarantees we only add if correct above, but double check)
        const allCorrect = testAnimals.every(a => newAnswers[a] === SYMBOLS[a as keyof typeof SYMBOLS]);
        
        if (allCorrect) {
            setTimeout(() => {
                onSuccess(); // "Aferin"
            }, 500);
        }
    }
  };

  const renderSymbol = (type: string, size: number) => {
    switch (type) {
      case 'star': return <Star size={size} className="text-yellow-400 fill-yellow-400" />;
      case 'circle': return <Circle size={size} className="text-red-400 fill-red-400" />;
      case 'triangle': return <Triangle size={size} className="text-blue-400 fill-blue-400" />;
      default: return null;
    }
  };

  return (
    <div className="flex flex-col items-center h-full w-full max-w-6xl mx-auto py-2 px-4 gap-4">
      
      {/* CLUE VIEW */}
      {viewMode === 'clues' && (
        <div className="flex-1 w-full flex flex-col items-center justify-center gap-6">
           {/* 3 Horizontal Clue Cards */}
           <div className="flex flex-row flex-wrap justify-center gap-4 w-full">
              {shuffledClues.map((permutation, idx) => (
                <div key={idx} className="bg-white p-4 rounded-3xl border-4 border-pastel-yellow shadow-lg flex flex-col gap-3 w-1/4 min-w-[140px]">
                  <div className="text-center font-bold text-gray-400 text-sm">İpucu {idx + 1}</div>
                  {permutation.map((animal) => (
                    <div key={animal} className="flex items-center justify-between bg-gray-50 p-2 rounded-xl">
                      <img src={images[animal as keyof typeof images]} className="w-10 h-10 object-contain" alt={animal}/>
                      <div className="text-gray-300 mx-1 text-xs">●</div>
                      {renderSymbol(SYMBOLS[animal as keyof typeof SYMBOLS], 24)}
                    </div>
                  ))}
                </div>
              ))}
           </div>

           {/* Play Button */}
           <button 
             onClick={() => setViewMode('test')}
             className="bg-green-400 hover:bg-green-500 text-white w-24 h-24 rounded-full flex items-center justify-center shadow-[0_6px_0_rgba(0,0,0,0.2)] active:shadow-none active:translate-y-2 transition-all animate-bounce-slow"
           >
             <Play size={48} fill="white" className="ml-2" />
           </button>
        </div>
      )}

      {/* TEST VIEW */}
      {viewMode === 'test' && (
        <div className="flex-1 w-full flex flex-col items-center justify-center">
          
          <div className="flex flex-row justify-center gap-4 md:gap-8 w-full">
            {testAnimals.map((animal) => {
              const isSolved = answers[animal] === SYMBOLS[animal as keyof typeof SYMBOLS];

              return (
                <div key={animal} className={`flex flex-col items-center gap-4 transition-opacity ${isSolved ? 'opacity-50' : 'opacity-100'}`}>
                  
                  {/* Animal Card */}
                  <div className="relative">
                      <div className="p-4 bg-white rounded-3xl shadow-lg border-4 border-pastel-blue w-28 h-28 md:w-36 md:h-36 flex items-center justify-center">
                        <img 
                            src={images[animal as keyof typeof images]} 
                            alt={animal}
                            className="w-full h-full object-contain"
                        />
                      </div>
                      {isSolved && (
                          <div className="absolute inset-0 flex items-center justify-center bg-white/50 rounded-3xl">
                              <CheckCircle2 size={64} className="text-green-500 fill-white" />
                          </div>
                      )}
                  </div>

                  {/* Options */}
                  <div className="flex flex-col gap-2">
                     {['star', 'circle', 'triangle'].map(sym => (
                       <button
                         key={sym}
                         onClick={() => !isSolved && handleChoice(animal, sym)}
                         disabled={isSolved}
                         className="w-28 md:w-36 h-12 md:h-14 bg-white rounded-xl shadow-sm border-2 border-gray-100 flex items-center justify-center hover:bg-yellow-50 active:bg-yellow-100 transition-colors"
                       >
                         {renderSymbol(sym, 28)}
                       </button>
                     ))}
                  </div>

                </div>
              );
            })}
          </div>

          <button 
             onClick={() => setViewMode('clues')}
             className="mt-8 text-pastel-purple font-bold text-sm underline opacity-60"
           >
             İpuçlarına Dön
           </button>
        </div>
      )}

    </div>
  );
};

export default SymbolGame;
