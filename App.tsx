import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Ticket, Theater, Settings, Loader2, Info, User, Mail, Calendar } from 'lucide-react';
import { MAX_TICKETS } from './constants';
import { ACTIVE_EVENT } from './events';
import { SeatInfo, ReservationData, seatLong, seatShort } from './types';
import { SeatDef } from './venues/types';
import SeatMap, { SeatLegend } from './components/SeatMap';
import ReservationModal from './components/ReservationModal';
import AdminDashboard from './components/AdminDashboard';
import SuccessOverlay from './components/SuccessOverlay';
import AdminLoginModal from './components/AdminLoginModal';

// Firebase importy
import { db, auth } from './firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, query, orderBy, getDoc } from "firebase/firestore";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";

const { venue, reservationsCollection } = ACTIVE_EVENT;

const App: React.FC = () => {
  const [selectedSeats, setSelectedSeats] = useState<SeatInfo[]>([]);
  const [reservations, setReservations] = useState<ReservationData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const [occupiedInfo, setOccupiedInfo] = useState<{ seatLabel: string; name: string; email: string; date: number } | null>(null);

  const [showSuccess, setShowSuccess] = useState(false);
  const [lastEmail, setLastEmail] = useState('');

  // NAČÍTÁNÍ DAT Z CLOUDU
  useEffect(() => {
    try {
      const q = query(collection(db, reservationsCollection), orderBy("timestamp", "desc"));
      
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

  const selectedIds = useMemo(() => new Set(selectedSeats.map(s => s.id)), [selectedSeats]);

  const handleSeatClick = useCallback((seat: SeatDef) => {
    const seatId = seat.id;

    // 1. KONTROLA: Je sedadlo obsazené? (Info modal)
    if (occupiedSeats.has(seatId)) {
      const reservation = reservations.find(res => res.seats.some(s => s.id === seatId));
      if (reservation) {
        setOccupiedInfo({
          seatLabel: seatLong(seat),
          name: reservation.name,
          email: reservation.email,
          date: reservation.timestamp
        });
      }
      return;
    }

    // 2. KONTROLA: Výběr sedadla
    setSelectedSeats(prev => {
      const isSelected = prev.some(s => s.id === seatId);
      if (isSelected) return prev.filter(s => s.id !== seatId);
      if (prev.length >= MAX_TICKETS) return prev;
      // Labels are only stored when the venue defines them; Firestore rejects undefined values.
      const picked: SeatInfo = { row: seat.row, seat: seat.seat, id: seatId };
      if (seat.label) picked.label = seat.label;
      if (seat.shortLabel) picked.shortLabel = seat.shortLabel;
      return [...prev, picked];
    });
  }, [occupiedSeats, reservations]);

  const handleConfirmReservation = async (name: string, email: string) => {
    try {
      const newRes = {
        name,
        email,
        seats: [...selectedSeats],
        timestamp: Date.now()
      };
      
      await addDoc(collection(db, reservationsCollection), newRes);
      
      setLastEmail(email);
      setIsModalOpen(false);
      setSelectedSeats([]);
      setShowSuccess(true);
    } catch (err) {
      alert("Chyba při ukládání do cloudu. Zkuste to prosím znovu.");
    }
  };

  const deleteReservation = async (id: string) => {
    if (!isAdminOpen) return;
    try {
      await deleteDoc(doc(db, reservationsCollection, id));
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  // Signs the administrator in with Firebase Auth. Returns an error message, or null on success.
  // Firestore rules only let accounts listed in the "admins" collection delete reservations,
  // so an account that is not listed is signed out again instead of seeing a dashboard it cannot use.
  const handleAdminLogin = async (email: string, password: string): Promise<string | null> => {
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      const adminSnap = await getDoc(doc(db, "admins", user.uid));
      if (!adminSnap.exists()) {
        await signOut(auth);
        return "Tento účet nemá oprávnění správce.";
      }
      setIsAdminLoginOpen(false);
      setIsAdminOpen(true);
      return null;
    } catch (err: any) {
      console.error("Auth error:", err);
      const wrongCredentials = ["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"];
      return wrongCredentials.includes(err?.code)
        ? "Nesprávný e-mail nebo heslo."
        : "Přihlášení se nezdařilo. Zkuste to prosím znovu.";
    }
  };

  const handleAdminClose = () => {
    setIsAdminOpen(false);
    signOut(auth).catch((err) => console.error("Sign-out error:", err));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <Loader2 className="text-amber-400 animate-spin mb-4" size={48} />
        <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.4em]">Navazuji spojení s CRA obsazeností...</p>
      </div>
    );
  }

  // Pomocná proměnná pro zjištění, zda máme plno
  const isLimitReached = selectedSeats.length >= MAX_TICKETS;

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
                CRA <span className="text-amber-400">Divadlo</span>
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isOnline ? 'text-amber-400/60' : 'text-rose-500'}`}>
                  {ACTIVE_EVENT.title} | {ACTIVE_EVENT.dateLabel} | {venue.name} | {ACTIVE_EVENT.organizer} | <a href={ACTIVE_EVENT.organizerUrl}>{ACTIVE_EVENT.organizerUrl.replace('https://', 'www.')}</a>
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsAdminLoginOpen(true)}
              aria-label="Administrace"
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
          <div className="mt-6 text-xs font-serif italic text-white/50 tracking-widest uppercase">{venue.stageLabel}</div>
        </div>

        <div className="relative">
          <div className="bg-slate-900/80 border border-white/5 rounded-[2.5rem] p-4 md:p-16 shadow-xl overflow-x-auto custom-scrollbar">
            <div className="flex justify-center w-full min-w-max">
              <SeatMap
                venue={venue}
                selectedIds={selectedIds}
                occupiedIds={occupiedSeats}
                isLimitReached={isLimitReached}
                locked={showSuccess}
                onSeatClick={handleSeatClick}
              />
            </div>
          </div>
          <SeatLegend venue={venue} />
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
                  {selectedSeats.map(s => <span key={s.id} className="mr-2">{seatShort(s)}</span>)}
                </div>
              </div>
            </div>
            <button onClick={() => setIsModalOpen(true)} className="px-8 py-4 bg-amber-400 text-slate-950 font-black rounded-2xl hover:bg-white transition-all">
              POKRAČOVAT
            </button>
          </div>
        </div>
      )}

      {occupiedInfo && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setOccupiedInfo(null)}>
          <div className="bg-[#1e293b] border border-white/10 rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200 relative" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
              <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-white/50 border border-white/5">
                <Info size={20} />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">Obsazené místo</h3>
                <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold">{occupiedInfo.seatLabel}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-slate-900/50 p-3 rounded-xl border border-white/5">
                <User size={16} className="text-amber-400" />
                <div>
                  <p className="text-[9px] text-white/30 uppercase font-black">Rezervoval</p>
                  <p className="text-white font-medium text-sm">{occupiedInfo.name}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 bg-slate-900/50 p-3 rounded-xl border border-white/5">
                <Mail size={16} className="text-amber-400" />
                <div>
                  <p className="text-[9px] text-white/30 uppercase font-black">E-mail</p>
                  <p className="text-white/80 font-medium text-xs truncate max-w-[200px]">{occupiedInfo.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-slate-900/50 p-3 rounded-xl border border-white/5">
                <Calendar size={16} className="text-amber-400" />
                <div>
                  <p className="text-[9px] text-white/30 uppercase font-black">Datum rezervace</p>
                  <p className="text-white/80 font-medium text-xs">
                    {new Date(occupiedInfo.date).toLocaleDateString('cs-CZ')} {new Date(occupiedInfo.date).toLocaleTimeString('cs-CZ', {hour: '2-digit', minute:'2-digit'})}
                  </p>
                </div>
              </div>
            </div>

            <button 
              onClick={() => setOccupiedInfo(null)}
              className="w-full mt-6 py-3 bg-white text-slate-900 font-bold rounded-xl text-xs uppercase tracking-widest hover:bg-slate-200 transition-colors"
            >
              Zavřít
            </button>
          </div>
        </div>
      )}

      <ReservationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} selectedSeats={selectedSeats} onConfirm={handleConfirmReservation} />
      <AdminLoginModal isOpen={isAdminLoginOpen} onClose={() => setIsAdminLoginOpen(false)} onSubmit={handleAdminLogin} />

      {isAdminOpen && (
        <AdminDashboard 
          reservations={reservations} 
          onDelete={deleteReservation} 
          onClose={handleAdminClose}
        />
      )}

      {showSuccess && <SuccessOverlay email={lastEmail} onClose={() => setShowSuccess(false)} />}
    </div>
  );
};

export default App;