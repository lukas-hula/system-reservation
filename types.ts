
export interface SeatInfo {
  row: number;
  seat: number;
  id: string;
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
