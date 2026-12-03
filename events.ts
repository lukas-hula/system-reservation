import { Venue } from './venues/types';
import { ROKOKO } from './venues/rokoko';
import { MANA } from './venues/mana';
import tikTikBanner from './assets/tik-tik-2027-01-15.webp';

export interface EventConfig {
  id: string;
  title: string;
  /** Shown as written, e.g. "15.01.2027 19:00". */
  dateLabel: string;
  venue: Venue;
  organizer: string;
  organizerUrl: string;
  /** Firestore collection holding this event's reservations, so events never share seats. */
  reservationsCollection: string;
  /** Optional poster shown in place of the stage above the seat map. */
  banner?: { src: string; alt: string; width: number; height: number };
}

export const EVENTS = {
  blbecKVeceri: {
    id: 'blbec-k-veceri-2026-03-30',
    title: 'Blbec k večeři',
    dateLabel: '30.03.2026 19:00',
    venue: ROKOKO,
    organizer: 'Pípa Platí',
    organizerUrl: 'https://pipaplati.cz',
    // The original collection, kept so the existing reservations stay readable.
    reservationsCollection: 'reservations',
  },
  tikTik: {
    id: 'tik-tik-2027-01-15',
    title: 'Tik Tik',
    dateLabel: '15.01.2027 19:00',
    venue: MANA,
    organizer: 'Pípa Platí',
    organizerUrl: 'https://pipaplati.cz',
    reservationsCollection: 'reservations_tik-tik-2027-01-15',
    banner: {
      src: tikTikBanner,
      alt: 'Plakát: Divadelní spolek Pípa platí uvádí francouzskou komedii Tik Tik, 15. 1. 2027 v 19:00, Vršovické divadlo MANA',
      width: 2000,
      height: 1125,
    },
  },
} satisfies Record<string, EventConfig>;

// Switch the whole app to another event by changing this line.
// firestore.rules opens only the active event's collection to visitors, so update
// isActiveEventCollection() there and deploy the rules together with this change.
export const ACTIVE_EVENT: EventConfig = EVENTS.tikTik;
