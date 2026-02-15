
import React, { useState } from 'react';
import { X, Send, User, Mail, Landmark, Loader2, AlertCircle } from 'lucide-react';
import { SeatInfo } from '../types';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSeats: SeatInfo[];
  onConfirm: (name: string, email: string) => void;
}

const ReservationModal: React.FC<ReservationModalProps> = ({ isOpen, onClose, selectedSeats, onConfirm }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Prosím vyplňte všechna pole.');
      return;
    }
    if (!email.includes('@')) {
      setError('Zadejte prosím platný email.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    // Příprava dat pro e-mailovou šablonu
    const seatsInfo = selectedSeats.map(s => `Řada ${s.row}, Sedadlo ${s.seat}`).join('; ');

    try {
      /**
       * PRO SKUTEČNÉ ODESÍLÁNÍ:
       * 1. Zaregistrujte se na emailjs.com
       * 2. Nahraďte níže uvedené ID vašimi skutečnými klíči z dashboardu
       */
      const SERVICE_ID = 'YOUR_SERVICE_ID'; // Např. 'service_abc123'
      const TEMPLATE_ID = 'YOUR_TEMPLATE_ID'; // Např. 'template_xyz456'
      const PUBLIC_KEY = 'YOUR_PUBLIC_KEY'; // Např. 'user_7890...'

      // Pokud ještě nemáte klíče, simulujeme odeslání pro vývoj
      if (SERVICE_ID === 'YOUR_SERVICE_ID') {
        console.warn("EmailJS klíče nejsou nastaveny. Simuluji odeslání...");
        await new Promise(resolve => setTimeout(resolve, 1500));
      } else {
        const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: SERVICE_ID,
            template_id: TEMPLATE_ID,
            user_id: PUBLIC_KEY,
            template_params: {
              user_name: name,
              user_email: email,
              seats_info: seatsInfo,
              reply_to: email
            }
          })
        });

        if (!response.ok) throw new Error('E-mail se nepodařilo odeslat.');
      }
      
      onConfirm(name, email);
    } catch (err) {
      setError('Omlouváme se, ale e-mail se nepodařilo odeslat. Zkuste to prosím znovu nebo nás kontaktujte přímo.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 transition-opacity duration-300">
      <div className="bg-[#1e293b] rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden border border-white/5 animate-in fade-in zoom-in duration-200">
        <div className="bg-slate-900 p-8 text-white relative border-b border-white/5">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-1 text-amber-400/60">
              <Landmark size={18} />
              <span className="text-[9px] uppercase tracking-[0.3em] font-black">Potvrzení objednávky</span>
            </div>
            <h2 className="text-2xl font-serif font-bold">Osobní údaje</h2>
          </div>
          <button 
            onClick={onClose} 
            type="button"
            className="absolute top-6 right-6 p-3 hover:bg-white/10 rounded-full transition-all text-white/50 hover:text-white z-50 cursor-pointer flex items-center justify-center"
            aria-label="Zavřít"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-8">
          <div className="mb-6">
            <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 mb-3">Vybraná místa k rezervaci:</h3>
            <div className="flex flex-wrap gap-2">
              {selectedSeats.map((s) => (
                <div key={s.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 text-amber-400 rounded-lg text-xs font-bold border border-white/5">
                  <span className="text-[9px] text-white/30 uppercase">Řada</span> {s.row} 
                  <span className="text-[9px] text-white/30 uppercase ml-1">Sedadlo</span> {s.seat}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Jméno a příjmení</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20 group-focus-within:text-amber-400">
                  <User size={16} />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {setName(e.target.value); setError('');}}
                  disabled={isSubmitting}
                  className="block w-full bg-slate-800 border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-white/10 focus:ring-1 focus:ring-amber-400 focus:border-amber-400 outline-none transition-all text-sm disabled:opacity-50"
                  placeholder="Zadejte své jméno"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">E-mailová adresa</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20 group-focus-within:text-amber-400">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {setEmail(e.target.value); setError('');}}
                  disabled={isSubmitting}
                  className="block w-full bg-slate-800 border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-white/10 focus:ring-1 focus:ring-amber-400 focus:border-amber-400 outline-none transition-all text-sm disabled:opacity-50"
                  placeholder="vas@email.cz"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-medium animate-in fade-in slide-in-from-top-1">
                <AlertCircle size={16} />
                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-6 bg-amber-400 hover:bg-white text-slate-950 py-4 rounded-xl font-black flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg uppercase tracking-widest text-xs disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> ODESÍLÁM POTVRZENÍ...
                </>
              ) : (
                <>
                  DOKONČIT REZERVACI <Send size={16} />
                </>
              )}
            </button>
            {isSubmitting && <p className="text-[9px] text-center text-amber-400/50 uppercase tracking-widest animate-pulse mt-2">Komunikujeme s poštovním serverem</p>}
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReservationModal;
