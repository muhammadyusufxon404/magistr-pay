
import React, { useState } from 'react';
import { Flame, DollarSign, User, BookOpen, Calendar, MessageSquare, CreditCard, ChevronRight, Briefcase, Sparkles, Send, Quote } from 'lucide-react';
import { Payment, PaymentType } from '../types';
import { SUGGESTED_COURSES, MONTHS, SUGGESTED_TEACHERS, SUGGESTED_ADMINS } from '../constants';

interface PaymentFormProps {
  onSave: (payment: Omit<Payment, 'id' | 'timestamp'>) => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    course: '',
    month: MONTHS[new Date().getMonth()],
    comment: '',
    admin: localStorage.getItem('last_admin_name') || '',
    teacher: '',
    type: PaymentType.CASH
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.amount || !formData.course || !formData.teacher || !formData.admin) {
      alert("Barcha majburiy maydonlarni to'ldiring!");
      return;
    }

    let amount = parseInt(formData.amount);
    if (amount < 1000) amount *= 1000;

    localStorage.setItem('last_admin_name', formData.admin);

    onSave({
      ...formData,
      amount
    });
    
    setFormData({
      name: '', amount: '', course: '',
      month: MONTHS[new Date().getMonth()],
      comment: '', admin: formData.admin, teacher: '',
      type: PaymentType.CASH
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-10 animate-in slide-in-from-bottom-12 duration-1000 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Name */}
        <div className="glass p-8 rounded-[2.5rem] space-y-4 premium-border">
          <label className="text-[11px] font-black text-orange-500 uppercase tracking-[0.3em] flex items-center gap-2">
            <User className="w-4 h-4" /> Talaba Ismi
          </label>
          <input
            required name="name" autoComplete="off"
            value={formData.name} onChange={handleChange}
            placeholder="F.I.O"
            className="w-full bg-transparent border-b border-slate-800 py-4 text-3xl font-black text-white focus:outline-none focus:border-orange-500 transition-all placeholder:text-slate-800"
          />
        </div>

        {/* Amount */}
        <div className="glass p-8 rounded-[2.5rem] space-y-4 border-l-4 border-l-orange-500">
          <label className="text-[11px] font-black text-emerald-500 uppercase tracking-[0.3em] flex items-center gap-2">
            <DollarSign className="w-4 h-4" /> Summa
          </label>
          <div className="flex items-end gap-3">
             <input
              required type="number" name="amount"
              value={formData.amount} onChange={handleChange}
              placeholder="Masalan: 500"
              className="w-full bg-transparent border-b border-slate-800 py-4 text-3xl font-black text-white focus:outline-none focus:border-emerald-500 transition-all placeholder:text-slate-800"
            />
            <span className="text-slate-600 font-black mb-4">UZS</span>
          </div>
        </div>

        {/* Course */}
        <div className="glass p-8 rounded-[2.5rem] space-y-4">
          <label className="text-[11px] font-black text-blue-400 uppercase tracking-[0.3em] flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> Kurs / Fan
          </label>
          <input
            required name="course" list="course-list" autoComplete="off"
            value={formData.course} onChange={handleChange}
            placeholder="Tanlang yoki yozing..."
            className="w-full bg-transparent border-b border-slate-800 py-2 text-xl font-bold text-white focus:outline-none focus:border-blue-400 transition-all"
          />
          <datalist id="course-list">
            {SUGGESTED_COURSES.map(c => <option key={c} value={c} />)}
          </datalist>
        </div>

        {/* Teacher */}
        <div className="glass p-8 rounded-[2.5rem] space-y-4">
          <label className="text-[11px] font-black text-purple-400 uppercase tracking-[0.3em] flex items-center gap-2">
            <Briefcase className="w-4 h-4" /> O'qituvchi
          </label>
          <input
            required name="teacher" list="teacher-list" autoComplete="off"
            value={formData.teacher} onChange={handleChange}
            placeholder="Ustozni yozing..."
            className="w-full bg-transparent border-b border-slate-800 py-2 text-xl font-bold text-white focus:outline-none focus:border-purple-400 transition-all"
          />
          <datalist id="teacher-list">
            {SUGGESTED_TEACHERS.map(t => <option key={t} value={t} />)}
          </datalist>
        </div>

        {/* Admin & Month row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 col-span-1 md:col-span-2">
           <div className="glass p-8 rounded-[2.5rem] space-y-4">
              <label className="text-[11px] font-black text-amber-400 uppercase tracking-[0.3em] flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> Admin
              </label>
              <input
                required name="admin" list="admin-list" autoComplete="off"
                value={formData.admin} onChange={handleChange}
                placeholder="Ismingiz..."
                className="w-full bg-transparent border-b border-slate-800 py-2 text-xl font-bold text-white focus:outline-none focus:border-amber-400 transition-all"
              />
              <datalist id="admin-list">
                {SUGGESTED_ADMINS.map(a => <option key={a} value={a} />)}
              </datalist>
           </div>
           
           <div className="glass p-8 rounded-[2.5rem] space-y-4">
              <label className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.3em] flex items-center gap-2">
                <Calendar className="w-4 h-4" /> To'lov Oyi
              </label>
              <select
                name="month" value={formData.month} onChange={handleChange}
                className="w-full bg-slate-900 border-b border-slate-800 py-2 text-xl font-bold text-white focus:outline-none focus:border-indigo-500 appearance-none"
              >
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
           </div>
        </div>

        {/* Comment (Izoh) - Optional */}
        <div className="glass p-8 rounded-[2.5rem] space-y-4 col-span-1 md:col-span-2">
          <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
            <MessageSquare className="w-4 h-4" /> Izoh (Ixtiyoriy)
          </label>
          <textarea
            name="comment"
            value={formData.comment} onChange={handleChange}
            placeholder="Qo'shimcha ma'lumotlar..."
            rows={2}
            className="w-full bg-transparent border-b border-slate-800 py-2 text-lg font-medium text-white focus:outline-none focus:border-slate-500 transition-all placeholder:text-slate-800 resize-none"
          />
        </div>

        {/* Payment Type */}
        <div className="glass p-10 rounded-[3rem] col-span-1 md:col-span-2">
          <div className="flex flex-col items-center gap-8">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">To'lov Usuli</label>
            <div className="grid grid-cols-2 gap-8 w-full max-w-xl">
              <PaymentTypeBtn 
                selected={formData.type === PaymentType.CASH}
                onClick={() => setFormData(p => ({ ...p, type: PaymentType.CASH }))}
                icon={<DollarSign />} label="Naqd Pul"
              />
              <PaymentTypeBtn 
                selected={formData.type === PaymentType.CARD}
                onClick={() => setFormData(p => ({ ...p, type: PaymentType.CARD }))}
                icon={<CreditCard />} label="Karta / Click"
              />
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-10 rounded-[3rem] fire-gradient text-white text-3xl font-black uppercase tracking-[0.4em] flex items-center justify-center gap-6 shadow-[0_25px_60px_rgba(255,77,0,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all group overflow-hidden relative"
      >
        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <Flame className="w-12 h-12 animate-fire" />
        TASDIQLASH
        <Send className="w-8 h-8 group-hover:translate-x-4 group-hover:-translate-y-4 transition-transform duration-500" />
      </button>
    </form>
  );
};

const PaymentTypeBtn: React.FC<{selected: boolean, onClick: () => void, icon: React.ReactNode, label: string}> = ({ selected, onClick, icon, label }) => (
  <button
    type="button" onClick={onClick}
    className={`group relative py-8 rounded-[2.5rem] flex flex-col items-center gap-4 transition-all duration-500 border-2 ${
      selected 
      ? 'border-orange-500 bg-orange-500/10 text-white shadow-2xl' 
      : 'border-slate-900 bg-slate-950/50 text-slate-600 hover:border-slate-800'
    }`}
  >
    <div className={`p-4 rounded-3xl transition-all duration-500 ${selected ? 'bg-orange-500 text-white scale-110' : 'bg-slate-900 text-slate-500'}`}>
      {React.cloneElement(icon as React.ReactElement, { className: 'w-8 h-8' })}
    </div>
    <span className="font-black uppercase tracking-widest text-[11px]">{label}</span>
  </button>
);

export default PaymentForm;
