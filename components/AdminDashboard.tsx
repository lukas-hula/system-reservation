
import React, { useState } from 'react';
import { X, Trash2, Users, Mail, ShieldAlert, Sparkles, Send, Loader2, Database, Zap } from 'lucide-react';
import { ReservationData } from '../types';
import { analyzeReservations } from '../services/aiService';

interface AdminDashboardProps {
  reservations: ReservationData[];
  onDelete: (id: string) => void;
  onClose: () => void;
  authKey: string | null;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ reservations, onDelete, onClose, authKey }) => {
  const EXPECTED_TOKEN = "ZGl2YWRsbzEyMw==";
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  if (!authKey || authKey !== EXPECTED_TOKEN) {
    return (
      <div className="fixed inset-0 z-[250] bg-rose-950 flex flex-col items-center justify-center p-8 text-center animate-in fade-in">
        <ShieldAlert size={64} className="text-rose-400 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Nepovolený přístup</h2>
        <p className="text-rose-200/60 text-sm max-w-md">Relace nebyla autorizována.</p>
        <button onClick={onClose} className="mt-8 px-8 py-4 bg-white text-rose-950 font-black rounded-xl uppercase text-xs tracking-widest">Zpět</button>
      </div>
    );
  }

  const handleAiAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim() || isAiLoading) return;

    setIsAiLoading(true);
    const result = await analyzeReservations(reservations, aiQuery);
    setAiResponse(result || "Žádný výsledek.");
    setIsAiLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#020617] flex flex-col animate-in fade-in duration-300">
      <header className="p-6 border-b border-white/5 bg-[#0f172a]/50 flex items-center justify-between backdrop-blur-md">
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
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">{reservations.length} záznamů</span>
          </div>
          <button onClick={onClose} className="p-3 text-white/30 hover:text-white transition-all"><X size={32} /></button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Seznam rezervací */}
        <div className="flex-1 overflow-auto p-4 md:p-8 border-r border-white/5">
          <div className="max-w-4xl mx-auto space-y-3">
            {reservations.length === 0 ? (
              <div className="text-center py-24 bg-[#0f172a] rounded-[2.5rem] border border-dashed border-white/5 text-white/20">
                Seznam rezervací je prázdný.
              </div>
            ) : (
              <div className="grid gap-3 pb-20">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-2 px-2">Poslední transakce</h3>
                {reservations.sort((a, b) => b.timestamp - a.timestamp).map((res) => (
                  <div key={res.id} className="bg-[#0f172a]/80 border border-white/5 p-5 rounded-[1.5rem] flex flex-col md:flex-row md:items-center gap-6 group hover:border-white/10 transition-all hover:bg-slate-900/50">
                    <div className="flex items-center gap-4 md:w-56 shrink-0">
                      <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-amber-400 font-black border border-white/10 text-xs uppercase">
                        {res.name.charAt(0)}
                      </div>
                      <div className="overflow-hidden text-left">
                        <h4 className="text-white font-bold text-sm truncate">{res.name}</h4>
                        <div className="flex items-center gap-2 text-white/30 text-[10px] mt-0.5"><Mail size={10} /> <span className="truncate">{res.email}</span></div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 flex-1">
                      {res.seats.map(s => (
                        <div key={s.id} className="px-3 py-1 bg-[#1e293b]/50 border border-amber-400/5 rounded-lg text-amber-400 text-[9px] font-black">
                          R{s.row} S{s.seat}
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 md:pl-4 justify-between md:justify-end shrink-0">
                      <div className="text-right">
                        <div className="text-white/80 text-[11px] font-medium">
                          {new Date(res.timestamp).toLocaleDateString('cs-CZ')}
                        </div>
                      </div>
                      <button onClick={() => onDelete(res.id)} className="p-3 text-rose-400/40 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all active:scale-90"><Trash2 size={20} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AI Analytik Panel */}
        <div className="w-full lg:w-96 bg-slate-900/50 backdrop-blur-xl border-l border-white/5 flex flex-col p-6 lg:p-8 shrink-0">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg shadow-lg">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">AI Backend Analytik</h3>
              <p className="text-[9px] text-white/30 uppercase tracking-widest font-black">Powered by Gemini 3 Pro</p>
            </div>
          </div>

          <div className="flex-1 overflow-auto mb-6 space-y-4 pr-2 custom-scrollbar">
            {!aiResponse && !isAiLoading && (
              <div className="text-center py-10 px-4">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-white/20">
                  <Zap size={24} />
                </div>
                <p className="text-white/30 text-xs leading-relaxed italic">
                  Zeptejte se na cokoliv ohledně rezervací. Např.: "Kdo si objednal nejvíc míst?" nebo "Jaká je obsazenost v %?"
                </p>
              </div>
            )}

            {isAiLoading && (
              <div className="flex flex-col items-center justify-center py-10 animate-pulse">
                <Loader2 size={32} className="text-indigo-400 animate-spin mb-4" />
                <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Analyzuji data...</p>
              </div>
            )}

            {aiResponse && !isAiLoading && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-sm text-white/80 leading-relaxed animate-in slide-in-from-right-4 duration-300">
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/5">
                   <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Odpověď asistenta</span>
                   <button onClick={() => setAiResponse(null)} className="text-white/20 hover:text-white"><X size={14} /></button>
                </div>
                <div className="whitespace-pre-wrap font-medium">
                  {aiResponse}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleAiAnalysis} className="relative">
            <input
              type="text"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              placeholder="Zeptejte se asistenta..."
              className="w-full bg-slate-800 border border-white/10 rounded-2xl pl-4 pr-12 py-4 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
            <button 
              type="submit" 
              disabled={!aiQuery.trim() || isAiLoading}
              className="absolute right-2 top-2 p-3 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-30 text-white rounded-xl transition-all active:scale-95"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
