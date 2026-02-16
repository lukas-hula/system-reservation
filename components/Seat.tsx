import React from 'react';
import { SeatStatus } from '../types';

interface SeatProps {
  status: SeatStatus;
  seatNumber: number;
  onClick: () => void;
  disabled: boolean;
}

const Seat: React.FC<SeatProps> = ({ status, seatNumber, onClick, disabled }) => {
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
        return 'bg-slate-800/40 border-white/10 hover:border-amber-400/50 hover:bg-slate-700 text-white/70 active:scale-90 cursor-pointer';
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-8 h-8 sm:w-11 sm:h-11 text-[9px] sm:text-xs font-bold rounded-lg border flex items-center justify-center 
        transition-all duration-200 ease-out select-none
        ${getStyles()}
        ${disabled ? 'opacity-20 cursor-not-allowed grayscale' : ''} 
      `}
      aria-label={`Sedadlo ${seatNumber}`}
    >
      {seatNumber}
    </button>
  );
};

export default Seat;