
import React, { useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
// Added Send icon to the imports
import { TrendingUp, Wallet, CreditCard, Users, Briefcase, FileSpreadsheet, Calendar, Settings, CalendarDays, Send } from 'lucide-react';
import { Payment, PaymentType } from '../types';

interface DashboardProps {
  payments: Payment[];
  onSendDailyReport: (date?: string) => void;
  onSendYearlyReport: () => void;
  onSetupMenu: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ payments, onSendDailyReport, onSendYearlyReport, onSetupMenu }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const stats = useMemo(() => {
    const total = payments.reduce((acc, curr) => acc + curr.amount, 0);
    const cash = payments.filter(p => p.type === PaymentType.CASH).reduce((acc, curr) => acc + curr.amount, 0);
    const card = payments.filter(p => p.type === PaymentType.CARD).reduce((acc, curr) => acc + curr.amount, 0);
    const students = new Set(payments.map(p => p.name)).size;
    
    const last7Days = Array.from({length: 7}, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    const chartData = last7Days.map(date => ({
      date: new Date(date).toLocaleDateString('uz-UZ', { weekday: 'short' }),
      amount: payments
        .filter(p => p.timestamp.startsWith(date))
        .reduce((sum, p) => sum + p.amount, 0)
    }));

    const courseStatsMap = payments.reduce((acc, p) => {
      const current = (acc[p.course] || 0) as number;
      acc[p.course] = current + p.amount;
      return acc;
    }, {} as Record<string, number>);

    const courseStats = Object.entries(courseStatsMap)
      .map(([name, value]) => ({ name, value: value as number }))
      .sort((a, b) => (b.value as number) - (a.value as number))
      .slice(0, 5);

    return { total, cash, card, students, chartData, courseStats };
  }, [payments]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Action Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass p-6 rounded-[2rem] flex flex-col items-center justify-between text-center border-l-8 border-l-orange-500">
          <div className="mb-4">
            <h3 className="text-xl font-black text-white italic uppercase tracking-tight">Bugun</h3>
            <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mt-1">Sana: {new Date().toLocaleDateString('uz-UZ')}</p>
          </div>
          <button 
            onClick={() => onSendDailyReport()}
            className="w-full fire-gradient px-8 py-4 rounded-2xl text-white font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all group"
          >
            <FileSpreadsheet className="w-5 h-5 group-hover:scale-110 transition-transform" />
            Excel Daily
          </button>
        </div>

        <div className="glass p-6 rounded-[2rem] flex flex-col items-center justify-between text-center border-l-8 border-l-amber-500">
          <div className="mb-4 w-full">
            <h3 className="text-xl font-black text-white italic uppercase tracking-tight flex items-center justify-center gap-2">
               Sana tanlash
            </h3>
            <div className="mt-3 relative">
               <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500" />
               <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-xs font-bold text-white focus:outline-none focus:border-amber-500"
               />
            </div>
          </div>
          <button 
            onClick={() => onSendDailyReport(selectedDate)}
            className="w-full bg-amber-600 px-8 py-4 rounded-2xl text-white font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all group"
          >
            <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            Hisobot Olish
          </button>
        </div>

        <div className="glass p-6 rounded-[2rem] flex flex-col items-center justify-between text-center border-l-8 border-l-blue-500">
          <div className="mb-4">
            <h3 className="text-xl font-black text-white italic uppercase tracking-tight">Yillik Hisobot</h3>
            <p className="text-slate-400 text-sm">Joriy yil yakuni.</p>
          </div>
          <button 
            onClick={onSendYearlyReport}
            className="w-full bg-blue-600 px-8 py-4 rounded-2xl text-white font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-blue-500/20 hover:scale-105 active:scale-95 transition-all group"
          >
            <Calendar className="w-5 h-5 group-hover:scale-110 transition-transform" />
            Excel Yearly
          </button>
        </div>

        <div className="glass p-6 rounded-[2rem] flex flex-col items-center justify-between text-center border-l-8 border-l-purple-500">
          <div className="mb-4">
            <h3 className="text-xl font-black text-white italic uppercase tracking-tight">Bot Sozlamasi</h3>
            <p className="text-slate-400 text-sm">Menyuni sozlash.</p>
          </div>
          <button 
            onClick={onSetupMenu}
            className="w-full bg-purple-600 px-8 py-4 rounded-2xl text-white font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-purple-500/20 hover:scale-105 active:scale-95 transition-all group"
          >
            <Settings className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
            Set Bot Menu
          </button>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Jami Kirim" 
          value={`${stats.total.toLocaleString()} so'm`} 
          icon={<Wallet className="w-6 h-6 text-emerald-400" />}
        />
        <StatCard 
          label="Naqd To'lov" 
          value={`${stats.cash.toLocaleString()} so'm`} 
          icon={<TrendingUp className="w-6 h-6 text-blue-400" />}
        />
        <StatCard 
          label="Karta/Click" 
          value={`${stats.card.toLocaleString()} so'm`} 
          icon={<CreditCard className="w-6 h-6 text-purple-400" />}
        />
        <StatCard 
          label="Talabalar" 
          value={stats.students.toString()} 
          icon={<Users className="w-6 h-6 text-orange-400" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-6 rounded-3xl">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-white">
            <TrendingUp className="w-5 h-5 text-emerald-400" /> Oxirgi 7 kunlik oqim
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#fb923c' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-6 rounded-3xl">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-white">
            <Briefcase className="w-5 h-5 text-blue-400" /> Top Kurslar
          </h3>
          <div className="space-y-4">
            {stats.courseStats.map((item, idx) => (
              <div key={item.name} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300 font-medium">{item.name}</span>
                  <span className="text-white font-bold">{stats.total > 0 ? Math.round((item.value / stats.total) * 100) : 0}%</span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${idx === 0 ? 'bg-orange-500' : 'bg-slate-600'}`} 
                    style={{ width: `${stats.total > 0 ? (item.value / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{label: string, value: string, icon: React.ReactNode}> = ({ label, value, icon }) => (
  <div className="glass p-6 rounded-3xl hover:border-slate-700 transition-colors">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-slate-800 rounded-2xl">
        {icon}
      </div>
    </div>
    <h4 className="text-slate-400 font-medium text-sm">{label}</h4>
    <p className="text-2xl font-black text-white mt-1">{value}</p>
  </div>
);

export default Dashboard;
