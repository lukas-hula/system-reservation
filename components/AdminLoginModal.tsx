
import React, { useState } from 'react';
import { Lock, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string) => void;
}

const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  /**
   * Pro heslo: divadlo123
   * Base64 verze pro bezpečné porovnání
   */
  const EXPECTED_TOKEN = "ZGl2YWRsbzEyMw=="; 

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setError(false);

    // Krátká vizuální prodleva
    await new Promise(resolve => setTimeout(resolve, 300));

    try {
      // Převedeme vstup na Base64 (trimování odstraní nechtěné mezery)
      const inputToken = btoa(password.trim());

      if (inputToken === EXPECTED_TOKEN) {
        onSuccess(inputToken);
        setPassword('');
      } else {
        setError(true);
      }
    } catch (err) {
      // V případě chyby kódování (např. speciální znaky)
      setError(true);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[180] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-[#1e293b] rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden border border-white/10 p-8 text-center animate-in zoom-in duration-200">
        <div className="mb-6 flex justify-center">
          <div className="w-16 h-16 bg-amber-400/10 rounded-2xl flex items-center justify-center text-amber-400 border border-amber-400/20">
            <Lock size={32} />
          </div>
        </div>
        
        <h2 className="text-2xl font-serif font-bold text-white mb-2">Administrace</h2>
        <p className="text-white/30 text-[9px] uppercase tracking-widest font-black mb-8">Zadejte přístupové heslo</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(false); }}
            className={`
              w-full bg-slate-800 border rounded-xl px-4 py-4 text-center text-white outline-none transition-all text-lg tracking-widest
              ${error ? 'border-rose-500 ring-4 ring-rose-500/10' : 'border-white/5 focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10'}
            `}
            placeholder="••••••••"
            autoFocus
            disabled={isVerifying}
          />

          {error && (
            <div className="flex items-center justify-center gap-2 text-rose-400 text-[10px] font-black uppercase tracking-widest animate-in shake">
              <AlertCircle size={14} /> Neplatné heslo
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 py-4 bg-slate-800 text-white/50 font-bold rounded-xl text-[10px] uppercase tracking-widest hover:bg-slate-700 transition-colors"
            >
              Zrušit
            </button>
            <button 
              type="submit" 
              disabled={isVerifying || !password} 
              className="flex-[1.5] py-4 bg-amber-400 text-slate-950 font-black rounded-xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-amber-400/20"
            >
              {isVerifying ? <Loader2 size={16} className="animate-spin" /> : "Vstoupit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginModal;
