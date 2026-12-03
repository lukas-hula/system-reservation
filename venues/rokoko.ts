import { LabelDef, SeatDef, Venue } from './types';

// Divadlo Rokoko: 16 centred rows with an aisle in front of row 9.
const ROWS = [
  { row: 1, count: 13 },
  { row: 2, count: 12 },
  { row: 3, count: 13 },
  { row: 4, count: 12 },
  { row: 5, count: 13 },
  { row: 6, count: 13 },
  { row: 7, count: 12 },
  { row: 8, count: 12 },
  { row: 9, count: 13 },
  { row: 10, count: 13 },
  { row: 11, count: 13 },
  { row: 12, count: 12 },
  { row: 13, count: 13 },
  { row: 14, count: 14 },
  { row: 15, count: 14 },
  { row: 16, count: 15 },
];

const WIDEST = Math.max(...ROWS.map((r) => r.count));
const AISLE_BEFORE_ROW = 9;
const AISLE = 0.9;

const seats: SeatDef[] = [];
const labels: LabelDef[] = [];

ROWS.forEach(({ row, count }, index) => {
  const y = index + (row >= AISLE_BEFORE_ROW ? AISLE : 0);
  // One column on each side is reserved for the row number.
  const x0 = 1 + (WIDEST - count) / 2;

  labels.push({ text: String(row), x: x0 - 1, y, variant: 'row', align: 'right' });
  labels.push({ text: String(row), x: x0 + count, y, variant: 'row', align: 'left' });

  for (let seat = 1; seat <= count; seat++) {
    // Seat ids keep the original "row-seat" form so existing reservations still match.
    seats.push({
      id: `${row}-${seat}`,
      row,
      seat,
      text: String(seat),
      kind: 'standard',
      x: x0 + seat - 1,
      y,
    });
  }
});

export const ROKOKO: Venue = {
  id: 'rokoko',
  name: 'Divadlo Rokoko',
  locative: 'v divadle Rokoko',
  stageLabel: 'Hlavní scéna',
  density: 'regular',
  cols: WIDEST + 2,
  rows: ROWS.length + AISLE,
  seats,
  labels,
  legend: [],
};
