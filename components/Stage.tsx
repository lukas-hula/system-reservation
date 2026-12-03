import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EventConfig } from '../events';

interface StageProps {
  label: string;
  banner?: EventConfig['banner'];
}

// The stage above the seat map. Events with a poster show it here, lit like a
// stage in a dark hall; the others get a plain stage line.
const Stage: React.FC<StageProps> = ({ label, banner }) => {
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    if (!isZoomed) return;
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomed(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isZoomed]);

  const stageLabel = (
    <div className="mt-6 text-xs font-serif italic text-white/50 tracking-widest uppercase">{label}</div>
  );

  if (!banner) {
    return (
      <div className="w-full max-w-4xl mx-auto mb-20 relative pt-10 text-center">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-[110%] h-40 stage-glow-simple opacity-50"></div>
        <div className="relative z-10 h-1 bg-amber-400/30 rounded-full"></div>
        {stageLabel}
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto mb-16 relative text-center">
      <div className="absolute -inset-x-[12%] -inset-y-12 stage-glow-simple opacity-70"></div>
      <button
        type="button"
        onClick={() => setIsZoomed(true)}
        className="relative z-10 block w-full rounded-2xl overflow-hidden border border-amber-400/20 shadow-2xl shadow-black/50 cursor-zoom-in transition-transform duration-300 hover:scale-[1.01]"
        aria-label="Zvětšit plakát"
      >
        <img src={banner.src} alt={banner.alt} width={banner.width} height={banner.height} className="block w-full h-auto" />
      </button>
      {stageLabel}

      {isZoomed && (
        <div
          className="fixed inset-0 z-[170] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-sm cursor-zoom-out animate-in fade-in duration-200"
          onClick={() => setIsZoomed(false)}
          role="dialog"
          aria-label="Plakát"
        >
          <button
            type="button"
            className="absolute top-4 right-4 p-3 text-white/50 hover:text-white transition-colors"
            aria-label="Zavřít"
          >
            <X size={28} />
          </button>
          <img src={banner.src} alt={banner.alt} className="max-w-full max-h-full rounded-xl shadow-2xl" />
        </div>
      )}
    </div>
  );
};

export default Stage;
