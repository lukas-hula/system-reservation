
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
        return 'bg-slate-800 border-slate-700 text-white/5 cursor-not-allowed opacity-20';
      case SeatStatus.AVAILABLE:
      default:
        return 'bg-slate-800/40 border-white/10 hover:border-amber-400/50 hover:bg-slate-700 text-white/70 active:scale-90';
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || status === SeatStatus.OCCUPIED}
      className={`
        w-8 h-8 sm:w-11 sm:h-11 text-[9px] sm:text-xs font-bold rounded-lg border flex items-center justify-center 
        transition-all duration-200 ease-out select-none
        ${getStyles()}
        ${disabled && status === SeatStatus.AVAILABLE ? 'opacity-10 cursor-not-allowed' : 'cursor-pointer'}
      `}
      aria-label={`Sedadlo ${seatNumber}`}
    >
      {seatNumber}
    </button>
  );
};

export default Seat;
