
import React, { useMemo, useState } from 'react';
import { Download, Calendar, Send, ChevronRight, Calculator, PlusCircle } from 'lucide-react';
import { Payment, PaymentType } from '../types';
import { MONTHS } from '../constants';

interface ReportsProps {
  payments: Payment[];
  onSendMonthlyReport: (month: string) => void;
}

const Reports: React.FC<ReportsProps> = ({ payments, onSendMonthlyReport }) => {
  const [selectedMonth, setSelectedMonth] = useState(MONTHS[new Date().getMonth()]);
  const [extraIncomes, setExtraIncomes] = useState<Record<string, number>>({});
  const [showAddExtra, setShowAddExtra] = useState(false);
  const [extraAmount, setExtraAmount] = useState('');

  const monthlyReport = useMemo(() => {
    const filtered = payments.filter(p => p.month === selectedMonth);
    const cash = filtered.filter(p => p.type === PaymentType.CASH).reduce((s, p) => s + p.amount, 0);
    const card = filtered.filter(p => p.type === PaymentType.CARD).reduce((s, p) => s + p.amount, 0);
    const extra = extraIncomes[selectedMonth] || 0;
    const total = cash + card + extra;
    
    return { cash, card, extra, total, count: filtered.length };
  }, [payments, selectedMonth, extraIncomes]);

  const handleAddExtra = () => {
    const val = parseInt(extraAmount);
    if (!isNaN(val)) {
      setExtraIncomes(prev => ({ ...prev, [selectedMonth]: val }));
      setShowAddExtra(false);
      setExtraAmount('');
    }
  };

  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-500">
      {/* Selector */}
      <div className="flex overflow-x-auto pb-4 gap-2 no-scrollbar">
        {MONTHS.map(m => (
          <button
            key={m}
            onClick={() => setSelectedMonth(m)}
            className={`px-6 py-3 rounded-2xl whitespace-nowrap font-bold transition-all ${
              selectedMonth === m 
              ? 'fire-gradient text-white shadow-lg scale-105' 
              : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Main Stats Card */}
        <div className="glass p-8 rounded-3xl border-t-4 border-t-orange-500 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
            <Calculator className="w-32 h-32" />
          </div>
          
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-orange-500" />
              <h3 className="text-2xl font-black text-white">{selectedMonth} Oyi</h3>
            </div>
            <button 
              onClick={() => onSendMonthlyReport(selectedMonth)}
              className="p-3 bg-orange-500/10 text-orange-500 rounded-xl hover:bg-orange-500 hover:text-white transition-all shadow-lg"
              title="Telegramga yuborish"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            <ReportRow label="💵 Naqd Kirim" value={monthlyReport.cash} />
            <ReportRow label="💳 Karta/Click" value={monthlyReport.card} />
            <ReportRow label="➕ Qo'shimcha Summa" value={monthlyReport.extra} highlight />
            
            <div className="pt-6 mt-6 border-t border-slate-700 flex justify-between items-center">
              <div>
                <span className="text-slate-400 text-sm font-bold block mb-1">Jami Daromad</span>
                <span className="text-3xl font-black text-emerald-400">{monthlyReport.total.toLocaleString()} <small className="text-sm">UZS</small></span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 text-sm font-bold block mb-1">To'lovlar soni</span>
                <span className="text-xl font-bold text-white">{monthlyReport.count} ta</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-3xl">
             <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
               <Send className="w-5 h-5 text-orange-500" /> Telegram Hisobot
             </h4>
             <p className="text-slate-400 text-sm mb-6">{selectedMonth} oyi uchun yakuniy statistikani barcha rahbarlarga yuboring.</p>
             <button 
              onClick={() => onSendMonthlyReport(selectedMonth)}
              className="w-full py-4 fire-gradient text-white rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-orange-500/20"
             >
               Oylik Hisobotni Yuborish
             </button>
          </div>

          <div className="glass p-6 rounded-3xl">
             <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
               <PlusCircle className="w-5 h-5 text-emerald-400" /> Qo'shimcha Summa
             </h4>
             {showAddExtra ? (
               <div className="space-y-4 animate-in slide-in-from-top-2">
                 <input 
                   type="number"
                   value={extraAmount}
                   onChange={(e) => setExtraAmount(e.target.value)}
                   placeholder="Summani kiriting..."
                   className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                 />
                 <div className="flex gap-2">
                   <button onClick={handleAddExtra} className="flex-1 bg-emerald-600 p-3 rounded-xl font-bold text-white">Saqlash</button>
                   <button onClick={() => setShowAddExtra(false)} className="px-4 bg-slate-700 p-3 rounded-xl font-bold text-slate-300">Bekor qilish</button>
                 </div>
               </div>
             ) : (
               <button 
                 onClick={() => setShowAddExtra(true)}
                 className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors border border-slate-700 border-dashed"
               >
                 Summa Kiritish <ChevronRight className="w-4 h-4" />
               </button>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ReportRow: React.FC<{label: string, value: number, highlight?: boolean}> = ({ label, value, highlight }) => (
  <div className="flex justify-between items-center group">
    <span className={`font-bold transition-colors ${highlight ? 'text-orange-400' : 'text-slate-400 group-hover:text-white'}`}>{label}</span>
    <span className="text-lg font-black text-white">{value.toLocaleString()} <small className="text-[10px] text-slate-500 font-bold ml-1">UZS</small></span>
  </div>
);

export default Reports;
