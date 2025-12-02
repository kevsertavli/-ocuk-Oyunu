
import React, { useState, useEffect } from 'react';
import { SpeakFunction } from '../../types';
import { Sparkles, Trophy, RotateCcw } from 'lucide-react';

interface MemoryGameProps {
  speak: SpeakFunction;
  onSuccess: () => void;
  onFail: () => void;
}

interface Card {
  id: number;
  image: string;
  isFlipped: boolean;
  isMatched: boolean;
}

// Reliable Cute Animal Icons (Icons8 Color)
const ANIMAL_IMAGES = [
  "https://img.icons8.com/color/96/elephant.png",
  "https://img.icons8.com/color/96/giraffe.png",
  "https://img.icons8.com/color/96/lion.png",
  "https://img.icons8.com/color/96/zebra.png",
  "https://img.icons8.com/color/96/monkey.png",
  "https://img.icons8.com/color/96/panda.png",
];

const MemoryGame: React.FC<MemoryGameProps> = ({ speak, onSuccess, onFail }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  // Track failed image loads by card ID to render fallback safely
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  useEffect(() => {
    resetGame();
  }, []);

  const resetGame = () => {
    setGameComplete(false);
    setFailedImages(new Set()); // Reset errors
    speak("Kartları eşleştirme zamanı! Hazır mısın?");
    
    // Always 3 pairs (6 cards)
    const pairCount = 3;

    const selectedImages = ANIMAL_IMAGES.slice(0, pairCount);
    const deck = [...selectedImages, ...selectedImages]
      .sort(() => Math.random() - 0.5)
      .map((image, index) => ({
        id: index,
        image,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(deck);
    setFlippedCards([]);
  };

  const handleCardClick = (id: number) => {
    if (isProcessing) return;
    const clickedCard = cards.find(c => c.id === id);
    if (!clickedCard || clickedCard.isMatched || clickedCard.isFlipped) return;

    // Flip
    const newCards = cards.map(c => c.id === id ? { ...c, isFlipped: true } : c);
    setCards(newCards);
    
    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setIsProcessing(true);
      checkForMatch(newFlipped, newCards);
    }
  };

  const checkForMatch = (currentFlipped: number[], currentCards: Card[]) => {
    const card1 = currentCards.find(c => c.id === currentFlipped[0]);
    const card2 = currentCards.find(c => c.id === currentFlipped[1]);

    if (card1 && card2 && card1.image === card2.image) {
      // Match
      onSuccess(); // Sound effect or mascot praise
      setTimeout(() => {
        const matchedCards = currentCards.map(c => 
          currentFlipped.includes(c.id) ? { ...c, isMatched: true } : c
        );
        setCards(matchedCards);
        setFlippedCards([]);
        setIsProcessing(false);
        
        // Check Win
        if (matchedCards.every(c => c.isMatched)) {
           speak("Harika! Hepsini buldun!");
           setGameComplete(true);
        }
      }, 500);
    } else {
      // No Match
      onFail(); // "Try again" sound
      setTimeout(() => {
        setCards(prev => prev.map(c => 
          currentFlipped.includes(c.id) ? { ...c, isFlipped: false } : c
        ));
        setFlippedCards([]);
        setIsProcessing(false);
      }, 1000);
    }
  };

  const handleImageError = (id: number) => {
      setFailedImages(prev => {
          const newSet = new Set(prev);
          newSet.add(id);
          return newSet;
      });
  };

  return (
    <div className="flex flex-col items-center h-full w-full justify-center relative px-2 py-4">
      
      {/* Cards Grid - Always 3x2 */}
      <div className="grid grid-cols-3 gap-6 max-w-2xl transition-all duration-500">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            className={`
              h-32 w-24 md:h-40 md:w-32
              rounded-xl shadow-md transition-all duration-300 transform
              ${card.isFlipped || card.isMatched ? 'rotate-y-180 bg-white border-2 border-pastel-blue' : 'bg-pastel-orange border-4 border-white'}
              flex items-center justify-center overflow-hidden active:scale-95
            `}
          >
            {card.isFlipped || card.isMatched ? (
              failedImages.has(card.id) ? (
                  <span className="text-4xl select-none">🦁</span>
              ) : (
                  <img 
                    src={card.image} 
                    alt="animal" 
                    className="w-3/4 h-3/4 object-contain select-none pointer-events-none"
                    onError={() => handleImageError(card.id)}
                  />
              )
            ) : (
              <Sparkles className="text-white opacity-60 w-1/2 h-1/2" />
            )}
          </button>
        ))}
      </div>

      {/* Game Complete Overlay */}
      {gameComplete && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-in fade-in duration-300">
           <div className="bg-white p-6 rounded-3xl shadow-2xl border-4 border-pastel-purple flex flex-col items-center gap-4 max-w-sm mx-4">
              <Trophy size={64} className="text-yellow-400 fill-yellow-400 animate-bounce" />
              <h3 className="text-2xl font-bold text-gray-700 text-center">
                AFERİN SANA!
              </h3>
              <button 
                onClick={resetGame}
                className="flex items-center gap-2 bg-pastel-green text-white px-8 py-3 rounded-full text-xl font-bold shadow-lg active:scale-95 transition hover:bg-green-400"
              >
                <RotateCcw />
                Tekrar Oyna
              </button>
           </div>
        </div>
      )}

    </div>
  );
};

export default MemoryGame;
