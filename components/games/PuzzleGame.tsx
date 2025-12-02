
import React, { useState, useEffect, useRef } from 'react';
import { SpeakFunction } from '../../types';

interface PuzzleGameProps {
  speak: SpeakFunction;
  onSuccess: () => void;
}

interface Piece {
  id: number;
  currentPos: number | null; // null if in bank
  correctPos: number;
  rotation?: number; // Added for visual flair, default 0
}

const PuzzleGame: React.FC<PuzzleGameProps> = ({ speak, onSuccess }) => {
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [draggingPieceId, setDraggingPieceId] = useState<number | null>(null);
  
  // High quality cartoon park scene
  const puzzleImage = "https://img.freepik.com/free-vector/playground-scene-with-children-playing_1308-55447.jpg";

  const slots = [0, 1, 2, 3]; // 2x2 Grid (TopLeft, TopRight, BottomLeft, BottomRight)

  useEffect(() => {
    speak("Parçaları yukarıdaki boş yere taşı.");
    resetGame();
  }, []);

  const resetGame = () => {
    const initialPieces = slots.map(id => ({
      id,
      currentPos: null,
      correctPos: id,
      rotation: (Math.random() - 0.5) * 10 // Slight random rotation in bank
    })).sort(() => Math.random() - 0.5);
    setPieces(initialPieces);
  };

  // --- Pointer Events for Drag & Drop ---
  const dragItemRef = useRef<HTMLDivElement | null>(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent, pieceId: number) => {
    e.preventDefault();
    const target = e.currentTarget as HTMLDivElement;
    dragItemRef.current = target;
    setDraggingPieceId(pieceId);

    const rect = target.getBoundingClientRect();
    dragOffset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };

    target.setPointerCapture(e.pointerId);
    target.style.zIndex = "100";
    target.style.position = "fixed";
    target.style.left = `${e.clientX - dragOffset.current.x}px`;
    target.style.top = `${e.clientY - dragOffset.current.y}px`;
    target.style.transform = "scale(1.1)"; // Pop effect
    target.style.cursor = "grabbing";
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragItemRef.current) return;
    const target = dragItemRef.current;
    target.style.left = `${e.clientX - dragOffset.current.x}px`;
    target.style.top = `${e.clientY - dragOffset.current.y}px`;
  };

  const handlePointerUp = (e: React.PointerEvent, pieceId: number) => {
    if (!dragItemRef.current) return;
    const target = dragItemRef.current;
    target.releasePointerCapture(e.pointerId);
    target.style.zIndex = "";
    target.style.position = ""; 
    target.style.transform = "";
    target.style.cursor = "grab";
    
    let droppedCorrectly = false;
    const dropZones = document.querySelectorAll('.puzzle-slot');

    dropZones.forEach((zone, index) => {
      const rect = zone.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        // Attempting to drop in slot 'index'
        const piece = pieces.find(p => p.id === pieceId);
        
        if (piece && piece.correctPos === index) {
            // Correct Slot!
            placePiece(pieceId, index);
            droppedCorrectly = true;
        } else {
            // Wrong Slot!
            speak("Bu parça buraya ait değil.");
            // Logic handled by 'droppedCorrectly = false' -> snaps back to bank
        }
      }
    });

    if (!droppedCorrectly) {
        setDraggingPieceId(null); // Triggers re-render, snapping piece back to bank
    }
    
    dragItemRef.current = null;
    setDraggingPieceId(null);
  };

  const placePiece = (id: number, slotIndex: number) => {
    const newPieces = pieces.map(p => p.id === id ? { ...p, currentPos: slotIndex, rotation: 0 } : p);
    setPieces(newPieces);
    
    if (newPieces.every(p => p.currentPos === p.correctPos)) {
      onSuccess();
      speak("Aferin! Yapbozu tamamladın!");
    }
  };

  const getBackgroundStyle = (index: number) => {
    // 2x2 grid math
    // 0(0,0) 1(1,0)
    // 2(0,1) 3(1,1)
    const x = (index % 2) * 100;
    const y = Math.floor(index / 2) * 100;
    return {
      backgroundImage: `url(${puzzleImage})`,
      backgroundSize: '200% 200%',
      backgroundPosition: `${x}% ${y}%`
    };
  };

  return (
    <div className="flex flex-col items-center justify-between h-full w-full py-2 overflow-hidden touch-none gap-2">
      
      {/* AREA 1: Target Grid (Top) */}
      <div className="flex-1 flex items-center justify-center w-full">
        <div className="bg-white p-2 rounded-xl shadow-lg border-4 border-pastel-blue">
          <div className="grid grid-cols-2 w-[min(80vw,40vh)] h-[min(80vw,40vh)] bg-gray-100 border border-gray-200">
            {slots.map((slotIndex) => {
              const piece = pieces.find(p => p.currentPos === slotIndex);
              return (
                <div
                  key={slotIndex}
                  className="puzzle-slot relative w-full h-full border border-gray-300 overflow-hidden"
                >
                  {/* Guide (very faint) */}
                   <div className="absolute inset-0 opacity-10 grayscale" style={getBackgroundStyle(slotIndex)} />
                  
                  {/* Placed Piece */}
                  {piece && (
                    <div
                      style={{...getBackgroundStyle(piece.correctPos)}}
                      className="w-full h-full shadow-inner"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* AREA 2: Piece Bank (Bottom) */}
      <div 
        id="puzzle-bank"
        className="h-[35%] w-full bg-pastel-yellow/30 border-t-4 border-pastel-yellow rounded-t-3xl p-4 flex flex-wrap gap-4 items-center justify-center content-center"
      >
        {pieces.filter(p => p.currentPos === null).map((piece) => (
          <div
            key={piece.id}
            onPointerDown={(e) => handlePointerDown(e, piece.id)}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => handlePointerUp(e, piece.id)}
            style={{
                ...getBackgroundStyle(piece.correctPos), 
                touchAction: 'none',
                transform: `rotate(${piece.rotation}deg)`
            }}
            className="w-[min(35vw,18vh)] h-[min(35vw,18vh)] rounded-lg shadow-md cursor-grab border-2 border-white hover:border-pastel-orange hover:shadow-xl transition-shadow"
          />
        ))}
        {pieces.every(p => p.currentPos !== null) && (
            <button onClick={resetGame} className="bg-pastel-green text-white px-6 py-2 rounded-full font-bold animate-bounce shadow-lg">
                Tekrar Oyna
            </button>
        )}
      </div>
    </div>
  );
};

export default PuzzleGame;
