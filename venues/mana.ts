import { LabelDef, SeatDef, SeatKind, Venue } from './types';

// Vršovické divadlo MANA, transcribed from the theatre's seating plan
// (plan-hlediste-VDM.pdf). Positions are measured from the plan in seat widths.
//
// The plan does not number the add-on seats, box seats or bar stools, so they
// are numbered here front to back (add-on seats: right wall, then row 9, then row 10).

const seats: SeatDef[] = [];
const labels: LabelDef[] = [];
const outlines: string[] = [];

// Left edge of the stalls block; the boxes sit to the left of it.
const G = 1.5;

const rowLabel = (text: string, x: number, y: number) =>
  labels.push({ text, x: x - 1, y, variant: 'row', align: 'right' });

interface Run {
  section: 'P' | 'B';
  row: number;
  from: number;
  to: number;
  x: number;
  y: number;
  kind?: SeatKind;
}

const SECTION = {
  P: { name: 'Přízemí', short: 'Příz.' },
  B: { name: 'Balkón', short: 'Balk.' },
};

const run = ({ section, row, from, to, x, y, kind = 'standard' }: Run) => {
  const { name, short } = SECTION[section];
  for (let seat = from; seat <= to; seat++) {
    const note = kind === 'legroom' ? ' – zmenšený prostor na nohy' : '';
    seats.push({
      id: `${section}-${row}-${seat}`,
      row,
      seat,
      text: String(seat),
      kind,
      x: x + seat - from,
      y,
      label: `${name}, řada ${row}, sedadlo ${seat}${note}`,
      shortLabel: `${short} Ř${row} S${seat}`,
    });
  }
};

let extraCount = 0;
const extra = (x: number, y: number, where: string, row = 0) => {
  const n = ++extraCount;
  seats.push({
    id: `PR-${n}`,
    row,
    seat: n,
    text: String(n),
    kind: 'extra',
    x,
    y,
    label: `Přístavek ${n} (přízemí, ${where})`,
    shortLabel: `Přístavek ${n}`,
  });
};

// --- Přízemí -----------------------------------------------------------------

// Rows 1–6 are staggered by half a seat; rows 7–9 step out to the left.
const STALLS_X = [4.5, 4, 4.5, 4, 4.5, 4, 3];
STALLS_X.forEach((offset, i) => {
  const row = i + 1;
  run({ section: 'P', row, from: 1, to: 14, x: G + offset, y: row });
  rowLabel(String(row), G + offset, row);
});

run({ section: 'P', row: 8, from: 1, to: 7, x: G + 2, y: 8 });
rowLabel('8', G + 2, 8);

run({ section: 'P', row: 9, from: 1, to: 7, x: G + 1, y: 9 });
rowLabel('9', G + 1, 9);

// Seven add-on seats along the right wall, spread over rows 1–8.
for (let i = 0; i < 7; i++) {
  extra(G + 19.4, 1 + (i * 7) / 6, 'u pravé stěny');
}
// Three add-on seats continuing row 9.
for (let i = 0; i < 3; i++) {
  extra(G + 8.45 + i * 1.27, 9, 'řada 9', 9);
}
// Row 10 stands apart behind the stalls and starts with two add-on seats.
const ROW_10_Y = 10.9;
extra(G, ROW_10_Y, 'řada 10', 10);
extra(G + 1.28, ROW_10_Y, 'řada 10', 10);
run({ section: 'P', row: 10, from: 1, to: 12, x: G + 2.55, y: ROW_10_Y });
rowLabel('10', G, ROW_10_Y);

// --- Lóže --------------------------------------------------------------------

// Side seats are packed tighter than hall rows, as in the plan.
const BOX_PITCH = 0.8;

labels.push({ text: 'Lóže balkón', x: 0.05, y: 0.35, variant: 'caption' });
// The box front bows out towards the hall, as in the plan.
outlines.push('M 2.45 0.8 Q 4.15 3.375 2.45 5.95');
// Six seats along the curved front of the balcony box.
[0, 0.35, 0.55, 0.55, 0.35, 0].forEach((bulge, i) => {
  const n = i + 1;
  seats.push({
    id: `LB-${n}`,
    row: 0,
    seat: n,
    text: String(n),
    kind: 'standard',
    x: 1.5 + bulge,
    y: 1 + i * BOX_PITCH,
    label: `Lóže balkón, místo ${n}`,
    shortLabel: `Lóže balk. ${n}`,
  });
});
// Four raised bar stools behind them.
for (let i = 0; i < 4; i++) {
  const n = i + 1;
  seats.push({
    id: `BAR-${n}`,
    row: 0,
    seat: n,
    text: String(n),
    kind: 'bar',
    x: 0.3,
    y: 1.8 + i * BOX_PITCH,
    label: `Lóže balkón, zvýšená barová židle ${n}`,
    shortLabel: `Bar. židle ${n}`,
  });
}

labels.push({ text: 'Lóže přízemí', x: 0.05, y: 6.03, variant: 'caption' });
// The stalls box is bounded by a line that rounds its top corner and runs down its hall side.
outlines.push('M 0.1 6.38 L 0.85 6.38 Q 1.4 6.38 1.4 7 L 1.4 10.65');
for (let i = 0; i < 5; i++) {
  const n = i + 1;
  seats.push({
    id: `LP-${n}`,
    row: 0,
    seat: n,
    text: String(n),
    kind: 'standard',
    x: 0.3,
    y: 6.5 + i * BOX_PITCH,
    label: `Lóže přízemí, místo ${n}`,
    shortLabel: `Lóže příz. ${n}`,
  });
}

// --- Balkón ------------------------------------------------------------------

const BALCONY_Y = 13.2;
labels.push({ text: 'Balkón', x: 0, y: BALCONY_Y - 0.8, variant: 'divider' });

// Each balcony row is split by aisles: [first seat, last seat, x].
const BALCONY: { row: number; kind?: SeatKind; blocks: [number, number, number][] }[] = [
  { row: 1, blocks: [[1, 8, 1.5], [9, 16, 11]] },
  { row: 2, blocks: [[1, 7, 2], [8, 16, 10.5]] },
  { row: 3, blocks: [[1, 4, 0], [5, 6, 7], [7, 8, 11.05], [9, 13, 15.7]] },
  { row: 4, kind: 'legroom', blocks: [[1, 5, 1], [6, 11, 14.45]] },
];
BALCONY.forEach(({ row, kind, blocks }, i) => {
  const y = BALCONY_Y + i;
  blocks.forEach(([from, to, x]) => run({ section: 'B', row, from, to, x: G + x, y, kind }));
  rowLabel(String(row), G + blocks[0][2], y);
});

export const MANA: Venue = {
  id: 'mana',
  name: 'Divadlo Mana',
  locative: 'v divadle Mana',
  stageLabel: 'Jeviště',
  density: 'compact',
  cols: 22,
  rows: BALCONY_Y + BALCONY.length,
  seats,
  labels,
  outlines,
  legend: [
    { kind: 'extra', text: 'Přístavek' },
    { kind: 'bar', text: 'Zvýšená barová židle' },
    { kind: 'legroom', text: 'Zmenšený prostor na nohy' },
  ],
};
