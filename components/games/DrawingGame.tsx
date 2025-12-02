
import React, { useRef, useState, useEffect } from 'react';
import { SpeakFunction } from '../../types';
import { Eraser, Save, Trash2, ArrowLeft } from 'lucide-react';

interface DrawingGameProps {
  speak: SpeakFunction;
}

const COLORS = ['#000000', '#FF5252', '#448AFF', '#FFD740', '#69F0AE', '#E040FB'];
const STICKERS = [
  '⭐', '❤️', '🌞', '☁️', '🌸', '🐱', '🐶', '🦋'
];

const DrawingGame: React.FC<DrawingGameProps> = ({ speak }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(12);
  const [activeTool, setActiveTool] = useState<'brush' | 'eraser' | 'sticker'>('brush');
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const [savedImages, setSavedImages] = useState<string[]>([]);
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const isDrawing = useRef(false);

  useEffect(() => {
    speak("Resim yapabilirsin. Kaydedince yeni sayfa açılır!");
    const saved = localStorage.getItem('kid_drawings');
    if (saved) setSavedImages(JSON.parse(saved));
    
    // Defer init slightly to ensure container size is ready
    setTimeout(initCanvas, 100);
    window.addEventListener('resize', initCanvas);
    return () => window.removeEventListener('resize', initCanvas);
  }, []);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas && canvas.parentElement) {
        const parent = canvas.parentElement;
        if(canvas.width !== parent.clientWidth || canvas.height !== parent.clientHeight) {
            canvas.width = parent.clientWidth;
            canvas.height = parent.clientHeight;
            const ctx = canvas.getContext('2d');
            if(ctx) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
            }
        }
    }
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    const { x, y } = getCoordinates(e);
    
    if (activeTool === 'sticker' && selectedSticker) {
      stampSticker(x, y);
      return;
    }

    isDrawing.current = true;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.strokeStyle = activeTool === 'eraser' ? '#ffffff' : color;
      ctx.lineWidth = brushSize;
    }
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current) return;
    if (e.type === 'touchmove') e.preventDefault(); 
    
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const handlePointerUp = () => {
    isDrawing.current = false;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) ctx.closePath();
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const stampSticker = (x: number, y: number) => {
    if (!selectedSticker || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
        ctx.font = "60px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(selectedSticker, x, y);
    }
  };

  const saveDrawing = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL();
      // Add to gallery
      const newSaved = [dataUrl, ...savedImages].slice(0, 8); // Keep last 8
      setSavedImages(newSaved);
      localStorage.setItem('kid_drawings', JSON.stringify(newSaved));
      
      speak("Kaydedildi! Yeni sayfa açıldı.");
      
      // Clear canvas immediately
      clearCanvas();
    }
  };

  const clearCanvas = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if(ctx && canvas) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
  };

  return (
    <div className="flex w-full h-full bg-pastel-yellow p-2 gap-2 overflow-hidden">
      
      {/* LEFT: Toolbar + Canvas */}
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        
        {/* Toolbar */}
        <div className="bg-white p-2 rounded-2xl shadow-sm flex items-center justify-between gap-2 overflow-x-auto scrollbar-hide shrink-0">
             {/* Colors */}
             <div className="flex gap-2">
                {COLORS.map(c => (
                    <button key={c} onClick={() => {setColor(c); setActiveTool('brush')}} 
                        style={{backgroundColor: c}} 
                        className={`w-8 h-8 rounded-full border-2 ${color === c && activeTool === 'brush' ? 'border-gray-800 scale-110' : 'border-white'}`} 
                    />
                ))}
             </div>
             <div className="w-px h-8 bg-gray-200" />
             {/* Stickers */}
             <div className="flex gap-1">
                 {STICKERS.map(s => (
                     <button key={s} onClick={() => {setSelectedSticker(s); setActiveTool('sticker')}}
                        className={`text-2xl hover:scale-110 transition ${activeTool === 'sticker' && selectedSticker === s ? 'bg-purple-100 rounded-lg' : ''}`}
                     >{s}</button>
                 ))}
             </div>
             <div className="w-px h-8 bg-gray-200" />
             {/* Actions */}
             <div className="flex gap-2">
                 <button onClick={() => setActiveTool('eraser')} className={`p-2 rounded-lg ${activeTool === 'eraser' ? 'bg-blue-100' : ''}`}><Eraser size={20}/></button>
                 <button onClick={clearCanvas} className="p-2 rounded-lg text-red-500 hover:bg-red-50"><Trash2 size={20}/></button>
                 <button onClick={saveDrawing} className="p-2 rounded-lg bg-green-100 text-green-600 font-bold flex items-center gap-1 pr-3"><Save size={20}/> <span className="text-sm">Kaydet</span></button>
             </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 bg-white rounded-2xl shadow-inner border-4 border-white relative cursor-crosshair overflow-hidden touch-none">
            <canvas
                ref={canvasRef}
                onMouseDown={handlePointerDown}
                onMouseMove={handlePointerMove}
                onMouseUp={handlePointerUp}
                onMouseLeave={handlePointerUp}
                onTouchStart={handlePointerDown}
                onTouchMove={handlePointerMove}
                onTouchEnd={handlePointerUp}
                className="w-full h-full block"
            />
        </div>
      </div>

      {/* RIGHT: Gallery Sidebar */}
      <div className="w-20 md:w-24 bg-white/80 rounded-2xl flex flex-col items-center py-2 gap-2 overflow-y-auto shadow-inner border-l-2 border-white shrink-0">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Galeri</h3>
        {savedImages.map((img, i) => (
            <button key={i} onClick={() => setViewingImage(img)} className="w-16 h-16 bg-white rounded-lg border border-gray-200 shadow-sm hover:scale-105 transition overflow-hidden shrink-0">
                <img src={img} className="w-full h-full object-cover" alt="saved" />
            </button>
        ))}
      </div>

      {/* VIEW OVERLAY (Only for viewing old ones) */}
      {viewingImage && (
          <div className="absolute inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 animate-in fade-in duration-200">
              <img src={viewingImage} className="max-w-full max-h-[80vh] rounded-xl shadow-2xl border-4 border-white" alt="Full View" />
              <button 
                onClick={() => setViewingImage(null)}
                className="mt-6 bg-white text-gray-800 px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-gray-100 active:scale-95"
              >
                <ArrowLeft /> Çizime Dön
              </button>
          </div>
      )}
    </div>
  );
};

export default DrawingGame;
