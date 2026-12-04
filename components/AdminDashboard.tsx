import React, { useEffect, useState } from 'react';
import { X, Trash2, Users, Mail, Database, AlertCircle } from 'lucide-react';
import { collection, deleteDoc, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase';
import { ACTIVE_EVENT, EVENTS, EventConfig } from '../events';
import { ReservationData } from '../types';

interface AdminDashboardProps {
  onClose: () => void;
}

// The active event first, then the others.
const ALL_EVENTS: EventConfig[] = [
  ACTIVE_EVENT,
  ...Object.values(EVENTS).filter((event) => event.id !== ACTIVE_EVENT.id),
];

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const [selectedEvent, setSelectedEvent] = useState<EventConfig>(ACTIVE_EVENT);
  const [reservations, setReservations] = useState<ReservationData[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  // The dashboard reads the selected event itself, because past events are
  // visible to administrators only and the public page never loads them.
  useEffect(() => {
    setStatus('loading');
    setReservations([]);
    const q = query(collection(db, selectedEvent.reservationsCollection), orderBy('timestamp', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        setReservations(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as ReservationData));
        setStatus('ready');
      },
      (error) => {
        console.error('Admin reservations error:', error);
        setStatus('error');
      },
    );
  }, [selectedEvent]);

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, selectedEvent.reservationsCollection, id));
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const seatCount = reservations.reduce((sum, res) => sum + res.seats.length, 0);

  return (
    <div className="fixed inset-0 z-[200] bg-[#020617] flex flex-col animate-in fade-in duration-300">
      {/* HLAVIČKA */}
      <header className="p-6 border-b border-white/5 bg-[#0f172a]/50 flex items-center justify-between backdrop-blur-md shrink-0">
        <div className="flex items-center gap-4">
          <div className="bg-amber-400 p-2 rounded-lg text-slate-900 shadow-lg shadow-amber-400/20">
            <Users size={20} />
          </div>
          <div>
            <h2 className="text-xl font-serif font-bold text-white">Správa rezervací</h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <p className="text-[9px] text-emerald-400/70 uppercase tracking-[0.2em] font-black">Backend: Firebase Cloud</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-white/5">
            <Database size={12} className="text-amber-400/50" />
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">{reservations.length} záznamů · {seatCount} míst</span>
          </div>
          <button onClick={onClose} className="p-3 text-white/30 hover:text-white transition-all"><X size={32} /></button>
        </div>
      </header>

      {/* HLAVNÍ OBSAH - SEZNAM REZERVACÍ */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-5xl mx-auto space-y-3">
            {/* PŘEPÍNAČ AKCÍ */}
            <div className="flex flex-wrap gap-2 pb-4" role="tablist" aria-label="Akce">
              {ALL_EVENTS.map((event) => {
                const isSelected = event.id === selectedEvent.id;
                return (
                  <button
                    key={event.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedEvent(event)}
                    className={`px-4 py-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-amber-400 border-amber-300 text-slate-950'
                        : 'bg-slate-800/50 border-white/5 text-white/50 hover:text-white hover:border-white/20'
                    }`}
                  >
                    <div className="text-xs font-black uppercase tracking-widest">{event.title}</div>
                    <div className={`text-[9px] font-bold uppercase tracking-widest ${isSelected ? 'text-slate-950/60' : 'text-white/30'}`}>
                      {event.dateLabel} · {event.venue.name}{event.id === ACTIVE_EVENT.id ? ' · aktuální' : ''}
                    </div>
                  </button>
                );
              })}
            </div>

            {status === 'error' ? (
              <div className="flex items-center justify-center gap-3 py-24 bg-[#0f172a] rounded-[2.5rem] border border-dashed border-rose-500/20 text-rose-400/80 text-sm">
                <AlertCircle size={18} />
                Rezervace této akce se nepodařilo načíst.
              </div>
            ) : status === 'loading' ? (
              <div className="text-center py-24 bg-[#0f172a] rounded-[2.5rem] border border-dashed border-white/5 text-white/20">
                Načítám rezervace…
              </div>
            ) : reservations.length === 0 ? (
              <div className="text-center py-24 bg-[#0f172a] rounded-[2.5rem] border border-dashed border-white/5 text-white/20">
                Seznam rezervací je prázdný.
              </div>
            ) : (
              <div className="grid gap-3 pb-20">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-2 px-2">Poslední transakce</h3>
                {reservations.map((res) => (
                  <div key={res.id} className="bg-[#0f172a]/80 border border-white/5 p-5 rounded-[1.5rem] flex flex-col md:flex-row md:items-center gap-6 group hover:border-white/10 transition-all hover:bg-slate-900/50">
                    
                    {/* Jméno a Email */}
                    <div className="flex items-center gap-4 md:w-64 shrink-0">
                      <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-amber-400 font-black border border-white/10 text-xs uppercase">
                        {res.name.charAt(0)}
                      </div>
                      <div className="overflow-hidden text-left">
                        <h4 className="text-white font-bold text-sm truncate">{res.name}</h4>
                        <div className="flex items-center gap-2 text-white/30 text-[10px] mt-0.5"><Mail size={10} /> <span className="truncate">{res.email}</span></div>
                      </div>
                    </div>

                    {/* Sedadla */}
                    <div className="flex flex-wrap gap-1.5 flex-1">
                      {res.seats.map(s => (
                        <div key={s.id} className="px-3 py-1 bg-[#1e293b]/50 border border-amber-400/5 rounded-lg text-amber-400 text-[9px] font-black">
                          {s.shortLabel ?? `R${s.row} S${s.seat}`}
                        </div>
                      ))}
                    </div>

                    {/* Datum a Akce */}
                    <div className="flex items-center gap-4 md:pl-4 justify-between md:justify-end shrink-0">
                      <div className="text-right">
                        <div className="text-white/80 text-[11px] font-medium">
                          {new Date(res.timestamp).toLocaleDateString('cs-CZ')}
                        </div>
                        <div className="text-white/20 text-[9px] uppercase tracking-widest font-bold">
                           {new Date(res.timestamp).toLocaleTimeString('cs-CZ', {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDelete(res.id)} 
                        className="p-3 text-rose-400/40 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all active:scale-90"
                        title="Smazat rezervaci"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;