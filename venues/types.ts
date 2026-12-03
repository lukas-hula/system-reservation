// A venue is a flat list of seats and labels placed on a grid. Coordinates are
// in grid units: x in seat widths (seat + horizontal gap), y in row heights
// (seat + vertical gap). Fractions are allowed, so staggered rows, aisles and
// side boxes can follow the theatre's real plan.

export type SeatKind = 'standard' | 'extra' | 'bar' | 'legroom';

export interface SeatDef {
  /** Unique within the venue; stored with the reservation. */
  id: string;
  row: number;
  seat: number;
  /** Text shown inside the seat button. */
  text: string;
  kind: SeatKind;
  x: number;
  y: number;
  /** Full description, e.g. "Balkón, řada 2, sedadlo 5". Omit for plain row/seat venues. */
  label?: string;
  /** Compact description for tight spaces, e.g. "Balk. Ř2 S5". */
  shortLabel?: string;
}

export interface LabelDef {
  text: string;
  x: number;
  y: number;
  /** row: row number next to a row; caption: small heading; divider: full-width section line. */
  variant: 'row' | 'caption' | 'divider';
  align?: 'left' | 'right';
}

export interface Venue {
  id: string;
  name: string;
  /** Used in sentences such as "Těšíme se na vaši návštěvu …". */
  locative: string;
  stageLabel: string;
  /** Seat size preset; compact fits wider halls on screen. */
  density: 'regular' | 'compact';
  cols: number;
  rows: number;
  seats: SeatDef[];
  labels: LabelDef[];
  /** Decorative lines such as the edge of a box, as SVG path data in grid units. */
  outlines?: string[];
  legend: { kind: SeatKind; text: string }[];
}
