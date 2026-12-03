import React from 'react';
import { SeatStatus, seatLong } from '../types';
import { LabelDef, SeatDef, Venue } from '../venues/types';
import Seat, { KIND_STYLES } from './Seat';

interface SeatMapProps {
  venue: Venue;
  selectedIds: Set<string>;
  occupiedIds: Set<string>;
  /** No more seats can be added to the selection. */
  isLimitReached: boolean;
  /** Blocks the whole map, e.g. while the success screen is shown. */
  locked: boolean;
  onSeatClick: (seat: SeatDef) => void;
}

const position = (x: number, y: number) => ({ '--x': x, '--y': y }) as React.CSSProperties;

const Label: React.FC<{ label: LabelDef }> = ({ label }) => {
  switch (label.variant) {
    case 'row':
      return (
        <div
          className={`seatmap__item seatmap__row-label font-serif text-amber-400/20 text-xs md:text-sm font-bold ${
            label.align === 'left' ? 'justify-start pl-1 md:pl-2' : 'justify-end pr-1 md:pr-2'
          }`}
          style={position(label.x, label.y)}
        >
          {label.text}
        </div>
      );
    case 'divider':
      return (
        <div className="seatmap__item seatmap__divider" style={position(0, label.y)}>
          <div className="flex-1 h-px bg-amber-400/20"></div>
          <div className="text-xs font-serif italic text-white/50 tracking-widest uppercase">{label.text}</div>
          <div className="flex-1 h-px bg-amber-400/20"></div>
        </div>
      );
    case 'caption':
    default:
      return (
        <div
          className="seatmap__item text-[8px] sm:text-[9px] text-white/30 uppercase tracking-[0.2em] font-black whitespace-nowrap pointer-events-none"
          style={position(label.x, label.y)}
        >
          {label.text}
        </div>
      );
  }
};

const SeatMap: React.FC<SeatMapProps> = ({ venue, selectedIds, occupiedIds, isLimitReached, locked, onSeatClick }) => {
  return (
    <div
      className={`seatmap seatmap--${venue.density}`}
      style={{ '--cols': venue.cols, '--rows': venue.rows } as React.CSSProperties}
    >
      {venue.outlines && (
        // The viewBox is in grid units and stretches with the map; strokes keep their pixel width.
        <svg
          className="absolute inset-0 w-full h-full overflow-visible pointer-events-none text-amber-400/20"
          viewBox={`0 0 ${venue.cols} ${venue.rows}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {venue.outlines.map((d) => (
            <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      )}

      {venue.labels.map((label) => (
        <Label key={`${label.variant}-${label.text}-${label.x}-${label.y}`} label={label} />
      ))}

      {venue.seats.map((seat) => {
        const isSelected = selectedIds.has(seat.id);
        const isOccupied = occupiedIds.has(seat.id);

        // Zde je klíčová logika pro zamykání (dimming)
        // Zamkneme jen pokud:
        // 1. Je hotovo (locked)
        // 2. NEBO (Je limit && Není to moje vybrané && Není to obsazené cizí)
        //    - Obsazené cizí nezamykáme, aby na ně šlo kliknout pro Info.
        const shouldDisable = locked || (isLimitReached && !isSelected && !isOccupied);

        return (
          <div key={seat.id} className="seatmap__item" style={position(seat.x, seat.y)}>
            <Seat
              status={isSelected ? SeatStatus.SELECTED : isOccupied ? SeatStatus.OCCUPIED : SeatStatus.AVAILABLE}
              text={seat.text}
              title={seatLong(seat)}
              kind={seat.kind}
              onClick={() => onSeatClick(seat)}
              disabled={shouldDisable}
            />
          </div>
        );
      })}
    </div>
  );
};

/** Colour key for the venue's special seat kinds; renders nothing for plain venues. */
export const SeatLegend: React.FC<{ venue: Venue }> = ({ venue }) => {
  if (venue.legend.length === 0) return null;
  return (
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 mt-8">
      {venue.legend.map(({ kind, text }) => (
        <div key={kind} className="flex items-center gap-2">
          <span className={`w-4 h-4 rounded border ${KIND_STYLES[kind]}`}></span>
          <span className="text-[10px] text-white/50 uppercase tracking-widest font-bold">{text}</span>
        </div>
      ))}
    </div>
  );
};

export default SeatMap;
