import React from 'react';
import { SeatStatus } from '../types';
import { SeatKind } from '../venues/types';

interface SeatProps {
  status: SeatStatus;
  text: string;
  title: string;
  kind: SeatKind;
  onClick: () => void;
  disabled: boolean;
}

// Colours of a free seat by kind; shared with the legend under the seat map.
export const KIND_STYLES: Record<SeatKind, string> = {
  standard: 'bg-slate-800/40 border-white/10 hover:border-amber-400/50 hover:bg-slate-700 text-white/70',
  extra: 'bg-yellow-400/10 border-yellow-400/40 hover:border-yellow-300 hover:bg-yellow-400/25 text-yellow-200/80',
  bar: 'bg-emerald-400/10 border-emerald-400/40 hover:border-emerald-300 hover:bg-emerald-400/25 text-emerald-200/80',
  legroom: 'bg-rose-500/10 border-rose-400/40 hover:border-rose-300 hover:bg-rose-500/25 text-rose-200/80',
};

const Seat: React.FC<SeatProps> = ({ status, text, title, kind, onClick, disabled }) => {
  const getStyles = () => {
    switch (status) {
      case SeatStatus.SELECTED:
        return 'bg-amber-400 border-amber-300 text-slate-950 scale-105 shadow-lg shadow-amber-400/30 z-10';
      case SeatStatus.OCCUPIED:
        // ZMĚNA: Vrátil jsem tmavý vzhled (opacity-30, text-white/5), aby nerušily.
        // PŘIDÁNO: hover:opacity-100, aby se zvýraznila, když na ně chceš kliknout pro info.
        return 'bg-slate-800 border-slate-700 text-white/5 opacity-30 hover:opacity-100 hover:border-white/30 hover:text-white/50 cursor-pointer';
      case SeatStatus.AVAILABLE:
      default:
        return `${KIND_STYLES[kind]} active:scale-90 cursor-pointer`;
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        seatmap__seat text-[9px] sm:text-xs font-bold rounded-lg border flex items-center justify-center
        transition-all duration-200 ease-out select-none
        ${getStyles()}
        ${disabled ? 'opacity-20 cursor-not-allowed grayscale' : ''}
      `}
      aria-label={title}
      title={title}
    >
      {text}
    </button>
  );
};

export default Seat;
