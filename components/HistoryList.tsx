
import React, { useMemo, useState } from 'react';
import { Search, Filter, ArrowUpRight, Clock, MessageSquare, Edit, Trash2, X, Save } from 'lucide-react';
import { Payment, PaymentType } from '../types';
import { MONTHS, SUGGESTED_COURSES, SUGGESTED_TEACHERS } from '../constants';

interface HistoryListProps {
  payments: Payment[];
  isSuperAdmin?: boolean;
  onDelete?: (id: string) => void;
  onUpdate?: (payment: Payment) => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ payments, isSuperAdmin, onDelete, onUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const filteredPayments = useMemo(() => {
    return payments.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.course.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [payments, searchTerm]);

  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPayment && onUpdate) {
      onUpdate(editingPayment);
      setEditingPayment(null);
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-500 relative">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input 
            type="text"
            placeholder="Ism yoki kurs bo'yicha qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-2xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-slate-800 border border-slate-700 rounded-2xl text-slate-300 font-bold hover:bg-slate-700 transition-colors">
          <Filter className="w-5 h-5" /> Filter
        </button>
      </div>

      <div className="space-y-4">
        {filteredPayments.map((p) => (
          <div key={p.id} className="glass p-5 rounded-3xl hover:bg-slate-800/50 transition-all group relative overflow-hidden">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                    p.type === PaymentType.CASH ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
                  }`}>
                    {p.type === PaymentType.CASH ? <span className="font-black text-xl">N</span> : <span className="font-black text-xl">K</span>}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white group-hover:text-orange-400 transition-colors">{p.name}</h4>
                    <div className="flex items-center gap-3 text-sm text-slate-400 mt-1">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="flex items-center gap-1 underline underline-offset-4 decoration-slate-700">{p.course}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-xl font-black text-white">{p.amount.toLocaleString()} <span className="text-sm font-medium text-slate-500">UZS</span></div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1 flex items-center justify-end gap-1">
                      {p.teacher} <ArrowUpRight className="w-3 h-3" />
                    </div>
                  </div>
                  
                  {isSuperAdmin && (
                    <div className="flex items-center gap-1 ml-4 border-l border-slate-800 pl-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setEditingPayment(p)}
                        className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-xl transition-all"
                        title="Tahrirlash"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => onDelete && onDelete(p.id)}
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                        title="O'chirish"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              {p.comment && (
                <div className="ml-16 flex items-start gap-2 bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                  <MessageSquare className="w-4 h-4 text-slate-600 mt-0.5" />
                  <p className="text-xs text-slate-500 italic font-medium">{p.comment}</p>
                </div>
              )}
            </div>
          </div>
        ))}

        {filteredPayments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900/30 rounded-3xl border-2 border-dashed border-slate-800">
            <Search className="w-16 h-16 text-slate-700 mb-4" />
            <h3 className="text-xl font-bold text-slate-500">Hech narsa topilmadi</h3>
            <p className="text-slate-600">Qidiruv kriteriyalarini o'zgartirib ko'ring</p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingPayment && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="glass w-full max-w-2xl rounded-[3rem] p-10 border-slate-800 relative overflow-hidden">
            <button 
              onClick={() => setEditingPayment(null)}
              className="absolute top-8 right-8 p-3 bg-slate-900 rounded-full text-slate-400 hover:text-white hover:bg-red-500 transition-all"
            >
              <X className="w-6 h-6" />
            </button>
            
            <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-8 flex items-center gap-3">
              <Edit className="w-8 h-8 text-orange-500" /> To'lovni Tahrirlash
            </h2>

            <form onSubmit={handleEditSave} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Talaba Ismi</label>
                  <input 
                    type="text" value={editingPayment.name}
                    onChange={e => setEditingPayment({...editingPayment, name: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-white font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Summa (UZS)</label>
                  <input 
                    type="number" value={editingPayment.amount}
                    onChange={e => setEditingPayment({...editingPayment, amount: parseInt(e.target.value)})}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-white font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Kurs</label>
                  <select 
                    value={editingPayment.course}
                    onChange={e => setEditingPayment({...editingPayment, course: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-white font-bold"
                  >
                    {SUGGESTED_COURSES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">O'qituvchi</label>
                  <select 
                    value={editingPayment.teacher}
                    onChange={e => setEditingPayment({...editingPayment, teacher: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-white font-bold"
                  >
                    {SUGGESTED_TEACHERS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">To'lov Oyi</label>
                  <select 
                    value={editingPayment.month}
                    onChange={e => setEditingPayment({...editingPayment, month: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-white font-bold"
                  >
                    {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">To'lov Turi</label>
                  <select 
                    value={editingPayment.type}
                    onChange={e => setEditingPayment({...editingPayment, type: e.target.value as PaymentType})}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-white font-bold"
                  >
                    <option value={PaymentType.CASH}>Naqd</option>
                    <option value={PaymentType.CARD}>Karta/Click</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Izoh</label>
                <textarea 
                  value={editingPayment.comment}
                  onChange={e => setEditingPayment({...editingPayment, comment: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-6 text-white font-bold resize-none"
                  rows={2}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="submit"
                  className="flex-1 fire-gradient py-5 rounded-2xl text-white font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl"
                >
                  <Save className="w-6 h-6" /> Saqlash
                </button>
                <button 
                  type="button"
                  onClick={() => setEditingPayment(null)}
                  className="px-10 bg-slate-800 py-5 rounded-2xl text-slate-300 font-black uppercase tracking-widest"
                >
                  Bekor qilish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryList;
