export interface SeatInfo {
  row: number;
  seat: number;
  id: string;
  /** Full description for venues with sections, e.g. "Balkón, řada 2, sedadlo 5". */
  label?: string;
  /** Compact description, e.g. "Balk. Ř2 S5". */
  shortLabel?: string;
}

export enum SeatStatus {
  AVAILABLE = 'available',
  SELECTED = 'selected',
  OCCUPIED = 'occupied'
}

export interface ReservationData {
  id: string;
  name: string;
  email: string;
  seats: SeatInfo[];
  timestamp: number;
}

// Seats from plain row/seat venues carry no label and fall back to row and seat number.
export const seatLong = (s: SeatInfo) => s.label ?? `Řada ${s.row}, sedadlo ${s.seat}`;
export const seatShort = (s: SeatInfo) => s.shortLabel ?? `Ř${s.row} S${s.seat}`;
