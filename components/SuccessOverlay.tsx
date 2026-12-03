
import React from 'react';
import { CheckCircle2, MailCheck, ChevronRight } from 'lucide-react';
import { ACTIVE_EVENT } from '../events';

interface SuccessOverlayProps {
  onClose: () => void;
  email: string;
}

const SuccessOverlay: React.FC<SuccessOverlayProps> = ({ onClose, email }) => {
  return (
    <div className="fixed inset-0 z-[150] bg-slate-950/95 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-500">
      <div className="max-w-md w-full bg-slate-900 border border-white/10 rounded-[2.5rem] p-10 text-center shadow-2xl animate-in zoom-in slide-in-from-bottom-10 duration-500">
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-emerald-500 blur-2xl opacity-20 animate-pulse"></div>
            <div className="relative bg-emerald-500 p-6 rounded-full text-white shadow-lg shadow-emerald-500/20">
              <CheckCircle2 size={56} />
            </div>
          </div>
        </div>

        <h3 className="text-3xl font-serif font-bold text-white mb-4">Rezervace hotova!</h3>
        
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-full text-emerald-400 text-xs font-bold uppercase tracking-widest mb-6 border border-emerald-500/20">
          <MailCheck size={16} />
          E-mail byl odeslán
        </div>

        <p className="text-white/50 text-sm leading-relaxed mb-10">
          Potvrzení o rezervaci jsme právě odeslali na adresu <span className="text-white font-medium">{email}</span>. Těšíme se na vaši návštěvu {ACTIVE_EVENT.venue.locative}!
        </p>

        <button 
          onClick={onClose}
          className="w-full py-5 bg-white text-slate-900 font-black rounded-2xl hover:bg-emerald-50 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2 group"
        >
          ZPĚT K PLÁNU HLEDISTĚ <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

export default SuccessOverlay;
