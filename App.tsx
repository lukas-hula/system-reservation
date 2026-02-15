
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Ticket, Theater, Settings, Cloud, CloudOff, Loader2 } from 'lucide-react';
import { THEATER_CONFIG, MAX_TICKETS } from './constants';
import { SeatInfo, SeatStatus, ReservationData } from './types';
import Seat from './components/Seat';
import ReservationModal from './components/ReservationModal';
import AdminDashboard from './components/AdminDashboard';
import SuccessOverlay from './components/SuccessOverlay';
import AdminLoginModal from './components/AdminLoginModal';

// Firebase importy
import { db } from './firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, query, orderBy } from "firebase/firestore";

const App: React.FC = () => {
  const [selectedSeats, setSelectedSeats] = useState<SeatInfo[]>([]);
  const [reservations, setReservations] = useState<ReservationData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [adminSession, setAdminSession] = useState<{ isOpen: boolean; token: string | null }>({
    isOpen: false,
    token: null
  });

  const [showSuccess, setShowSuccess] = useState(false);
  const [lastEmail, setLastEmail] = useState('');

  // NAČÍTÁNÍ DAT Z CLOUDU (Real-time sync)
  useEffect(() => {
    try {
      const q = query(collection(db, "reservations"), orderBy("timestamp", "desc"));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const resList: ReservationData[] = [];
        snapshot.forEach((doc) => {
          resList.push({ id: doc.id, ...doc.data() } as ReservationData);
        });
        setReservations(resList);
        setIsLoading(false);
        setIsOnline(true);
      }, (error) => {
        console.error("Firestore error:", error);
        setIsOnline(false);
        setIsLoading(false);
      });

      return () => unsubscribe();
    } catch (e) {
      console.error("Firebase connection failed:", e);
      setIsOnline(false);
      setIsLoading(false);
    }
  }, []);

  const occupiedSeats = useMemo(() => {
    const occupied = new Set<string>();
    reservations.forEach(res => {
      res.seats.forEach(seat => occupied.add(seat.id));
    });
    return occupied;
  }, [reservations]);

  const handleSeatClick = useCallback((row: number, seat: number) => {
    const seatId = `${row}-${seat}`;
    setSelectedSeats(prev => {
      const isSelected = prev.some(s => s.id === seatId);
      if (isSelected) return prev.filter(s => s.id !== seatId);
      if (prev.length < MAX_TICKETS) return [...prev, { row, seat, id: seatId }];
      return prev;
    });
  }, []);

  const handleConfirmReservation = async (name: string, email: string) => {
    try {
      const newRes = {
        name,
        email,
        seats: [...selectedSeats],
        timestamp: Date.now()
      };
      
      // ZÁPIS DO CLOUDU
      await addDoc(collection(db, "reservations"), newRes);
      
      setLastEmail(email);
      setIsModalOpen(false);
      setSelectedSeats([]);
      setShowSuccess(true);
    } catch (err) {
      alert("Chyba při ukládání do cloudu. Zkuste to prosím znovu.");
    }
  };

  const deleteReservation = async (id: string) => {
    if (!adminSession.token) return;
    try {
      // SMAZÁNÍ Z CLOUDU
      await deleteDoc(doc(db, "reservations", id));
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleAdminSuccess = (generatedToken: string) => {
    setIsAdminLoginOpen(false);
    setAdminSession({ isOpen: true, token: generatedToken });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <Loader2 className="text-amber-400 animate-spin mb-4" size={48} />
        <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.4em]">Navazuji spojení s cloudem...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-40">
      <header className="py-10 px-6 mb-8 border-b border-white/5 bg-slate-900/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-5">
            <div className="bg-amber-400 p-3 rounded-2xl shadow-lg shadow-amber-400/20">
              <Theater size={32} className="text-slate-950" />
            </div>
            <div>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-white tracking-tight">
                Městské <span className="text-amber-400">Divadlo</span>
              </h1>
              <div className="flex items-center gap-2 mt-1">
                {isOnline ? (
                  <Cloud size={12} className="text-emerald-500" />
                ) : (
                  <CloudOff size={12} className="text-rose-500" />
                )}
                <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isOnline ? 'text-amber-400/60' : 'text-rose-500'}`}>
                  {isOnline ? 'Cloud Synchronized' : 'Offline Mode'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsAdminLoginOpen(true)}
              className="p-3 bg-slate-800 border border-white/5 rounded-2xl text-white/30 hover:text-amber-400 transition-colors cursor-pointer"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6">
        <div className="w-full max-w-4xl mx-auto mb-20 relative pt-10 text-center">
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-[110%] h-40 stage-glow-simple opacity-50"></div>
          <div className="relative z-10 h-1 bg-amber-400/30 rounded-full"></div>
          <div className="mt-6 text-xs font-serif italic text-white/50 tracking-widest uppercase">HLAVNÍ SCÉNA</div>
        </div>

        <div className="relative">
          <div className="bg-slate-900/80 border border-white/5 rounded-[2.5rem] p-8 md:p-16 shadow-xl overflow-x-auto">
            <div className="flex justify-center w-full">
              <div className="inline-flex flex-col gap-3 items-start">
                {THEATER_CONFIG.map((row) => (
                  <div key={row.row} className="flex items-center gap-4 group">
                    <div className="w-8 text-right font-serif text-amber-400/20 text-sm font-bold">{row.row}</div>
                    <div className="flex items-center gap-2">
                      {Array.from({ length: row.count }, (_, i) => i + 1).map((seatNum) => {
                        const id = `${row.row}-${seatNum}`;
                        const isSelected = selectedSeats.some(s => s.id === id);
                        const isOccupied = occupiedSeats.has(id);
                        return (
                          <Seat
                            key={id}
                            status={isSelected ? SeatStatus.SELECTED : (isOccupied ? SeatStatus.OCCUPIED : SeatStatus.AVAILABLE)}
                            seatNumber={seatNum}
                            onClick={() => handleSeatClick(row.row, seatNum)}
                            disabled={showSuccess || (selectedSeats.length >= MAX_TICKETS && !isSelected)}
                          />
                        );
                      })}
                    </div>
                    <div className="w-8 text-left font-serif text-amber-400/20 text-sm font-bold">{row.row}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {!showSuccess && selectedSeats.length > 0 && (
        <div className="fixed bottom-10 left-0 right-0 px-6 z-50">
          <div className="max-w-lg mx-auto bg-slate-900 border border-white/10 rounded-3xl p-3 flex items-center justify-between shadow-2xl">
            <div className="flex items-center gap-4 pl-4 overflow-hidden">
              <div className="bg-amber-400 p-3 rounded-xl text-slate-950 shrink-0 shadow-lg shadow-amber-400/20"><Ticket size={20} /></div>
              <div className="truncate">
                <p className="text-white/40 text-[9px] font-black uppercase tracking-widest">Výběr ({selectedSeats.length})</p>
                <div className="text-white font-bold text-sm">
                  {selectedSeats.map(s => <span key={s.id} className="mr-2">Ř{s.row} S{s.seat}</span>)}
                </div>
              </div>
            </div>
            <button onClick={() => setIsModalOpen(true)} className="px-8 py-4 bg-amber-400 text-slate-950 font-black rounded-2xl hover:bg-white transition-all">
              POKRAČOVAT
            </button>
          </div>
        </div>
      )}

      <ReservationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} selectedSeats={selectedSeats} onConfirm={handleConfirmReservation} />
      <AdminLoginModal isOpen={isAdminLoginOpen} onClose={() => setIsAdminLoginOpen(false)} onSuccess={handleAdminSuccess} />

      {adminSession.isOpen && (
        <AdminDashboard 
          reservations={reservations} 
          onDelete={deleteReservation} 
          onClose={() => setAdminSession({ isOpen: false, token: null })}
          authKey={adminSession.token}
        />
      )}

      {showSuccess && <SuccessOverlay email={lastEmail} onClose={() => setShowSuccess(false)} />}
    </div>
  );
};

export default App;
