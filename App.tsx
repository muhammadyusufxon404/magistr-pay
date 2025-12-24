
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  PieChart, 
  Flame,
  CheckCircle2,
  AlertCircle,
  Radio,
  Users,
  LogOut,
  Lock,
  ShieldCheck,
  XCircle
} from 'lucide-react';
import * as XLSX from 'xlsx';
import Dashboard from './components/Dashboard';
import PaymentForm from './components/PaymentForm';
import HistoryList from './components/HistoryList';
import Reports from './components/Reports';
import AdminManagement from './components/AdminManagement';
import Login from './components/Login';
import LoadingOverlay from './components/LoadingOverlay';
import { Payment } from './types';
import { TELEGRAM_BOT_TOKEN, MONTHS } from './constants';

const App: React.FC = () => {
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'form' | 'history' | 'reports' | 'admins'>('dashboard');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("Yuklanmoqda...");
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBotListening, setIsBotListening] = useState(false);
  
  const lastUpdateId = useRef<number>(0);
  const pollingInterval = useRef<number | null>(null);

  const getAdminChatIds = (): number[] => {
    const saved = localStorage.getItem('crm_admins_config');
    if (saved) {
      try {
        return JSON.parse(saved).map((a: any) => a.chatId);
      } catch {
        return [6855997739, 266123144, 1657599027, 1725877539];
      }
    }
    return [6855997739, 266123144, 1657599027, 1725877539];
  };

  useEffect(() => {
    const savedAuth = localStorage.getItem('crm_super_admin');
    if (savedAuth === 'true') {
      setIsSuperAdmin(true);
    }

    const saved = localStorage.getItem('crm_payments');
    if (saved) {
      setPayments(JSON.parse(saved));
    }
    
    startPolling();
    return () => stopPolling();
  }, []);

  const handleLoginSuccess = () => {
    setIsSuperAdmin(true);
    setShowLoginModal(false);
    localStorage.setItem('crm_super_admin', 'true');
    setActiveTab('admins');
  };

  const handleLogout = () => {
    setIsSuperAdmin(false);
    localStorage.removeItem('crm_super_admin');
    if (activeTab === 'admins') setActiveTab('dashboard');
  };

  const sendTelegramMessage = async (chatId: number, message: string) => {
    try {
      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'Markdown'
        })
      });
      return true;
    } catch (err) {
      console.error('Telegram error:', err);
      return false;
    }
  };

  const sendExcelToTelegram = async (data: any[], fileName: string, caption: string, targetChatId?: number) => {
    try {
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Hisobot");
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

      const chatIds = targetChatId ? [targetChatId] : getAdminChatIds();

      const sendPromises = chatIds.map(async (chatId) => {
        const formData = new FormData();
        formData.append('chat_id', chatId.toString());
        formData.append('document', blob, `${fileName}.xlsx`);
        formData.append('caption', caption);
        formData.append('parse_mode', 'Markdown');

        return fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendDocument`, {
          method: 'POST',
          body: formData
        });
      });

      const results = await Promise.all(sendPromises);
      const allSuccess = results.every(res => res.ok);
      return allSuccess;
    } catch (err) {
      console.error('Excel export error:', err);
      return false;
    }
  };

  const generateReport = async (type: 'daily' | 'monthly' | 'yearly', filterValue?: string, targetChatId?: number) => {
    setError(null);
    if (!targetChatId) {
        setIsLoading(true);
        setLoadingMsg("Excel fayl tayyorlanmoqda...");
    }
    
    let filtered = [];
    let title = "";
    const now = new Date();
    const currentPayments = JSON.parse(localStorage.getItem('crm_payments') || '[]');

    if (type === 'daily') {
      const dateToFilter = filterValue || now.toISOString().split('T')[0];
      filtered = currentPayments.filter((p: Payment) => p.timestamp.startsWith(dateToFilter));
      title = `KUNLIK_HISOBOT_${dateToFilter}`;
    } else if (type === 'monthly') {
      const month = filterValue || MONTHS[now.getMonth()];
      filtered = currentPayments.filter((p: Payment) => p.month === month);
      title = `${month.toUpperCase()}_OYI_HISOBOTI`;
    } else {
      const year = now.getFullYear().toString();
      filtered = currentPayments.filter((p: Payment) => p.timestamp.startsWith(year));
      title = `${year}_YILLIK_HISOBOT`;
    }

    if (filtered.length === 0) {
      if (targetChatId) {
        await sendTelegramMessage(targetChatId, "❌ Kechirasiz, ushbu davr uchun ma'lumot topilmadi.");
      } else {
        setError("Ushbu muddat uchun hali to'lovlar kiritilmagan!");
        setIsLoading(false);
      }
      return;
    }

    const excelData = filtered.map((p: any, index: number) => ({
      '#': index + 1,
      'Sana': new Date(p.timestamp).toLocaleString('uz-UZ'),
      'Talaba': p.name,
      'Summa (so\'m)': p.amount,
      'Kurs': p.course,
      'Oy': p.month,
      'To\'lov turi': p.type,
      'O\'qituvchi': p.teacher,
      'Admin': p.admin,
      'Izoh': p.comment || ''
    }));

    const caption = `📊 *MAGISTR CRM: Excel Hisobot*\n\n📁 Fayl: \`${title}\`\n✅ Jami tranzaksiyalar: ${filtered.length} ta`;
    const success = await sendExcelToTelegram(excelData, title, caption, targetChatId);
    
    if (!targetChatId) {
        setIsLoading(false);
        if (success) {
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 2000);
        } else {
            setError("Telegramga yuborishda xatolik yuz berdi! Internetni tekshiring.");
        }
    }
  };

  const startPolling = () => {
    setIsBotListening(true);
    pollingInterval.current = window.setInterval(async () => {
      try {
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?offset=${lastUpdateId.current + 1}&timeout=2`);
        const data = await response.json();
        
        if (data.ok && data.result.length > 0) {
          const adminIds = getAdminChatIds();
          for (const update of data.result) {
            lastUpdateId.current = update.update_id;
            const message = update.message;
            if (!message || !message.text) continue;

            const text = message.text;
            const chatId = message.chat.id;

            if (!adminIds.includes(chatId)) {
              await sendTelegramMessage(chatId, "⛔ Sizda ushbu CRM botdan foydalanish huquqi yo'q.");
              continue;
            }

            if (text === "💰 Bugungi To'lovlar") {
              await generateReport('daily', undefined, chatId);
            } else if (text === "📊 Oylik Hisobot") {
              const currentMonth = MONTHS[new Date().getMonth()];
              await generateReport('monthly', currentMonth, chatId);
            } else if (text === "📅 Yillik Hisobot") {
              await generateReport('yearly', undefined, chatId);
            } else if (text === "🏠 CRM-ga Kirish" || text === "/start") {
              await sendTelegramMessage(chatId, "👋 Xush kelibsiz! CRM boshqaruv panelidan tugmalarni ishlating.");
            }
          }
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    }, 3000);
  };

  const stopPolling = () => {
    if (pollingInterval.current) {
      clearInterval(pollingInterval.current);
      setIsBotListening(false);
    }
  };

  const setupBotMenu = async () => {
    setError(null);
    setIsLoading(true);
    setLoadingMsg("Bot menyusi sozlanmoqda...");
    
    const keyboard = {
      keyboard: [
        ["💰 Bugungi To'lovlar", "📊 Oylik Hisobot"],
        ["📅 Yillik Hisobot", "🏠 CRM-ga Kirish"]
      ],
      resize_keyboard: true,
      persistent: true
    };

    const adminIds = getAdminChatIds();
    try {
      const promises = adminIds.map(chatId => 
        fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: "✅ Bot menyusi yangilandi! Endi tugmalarni bosib Excel hisobotlarni olishingiz mumkin.",
            reply_markup: keyboard,
            parse_mode: 'Markdown'
          })
        })
      );
      const results = await Promise.all(promises);
      if (results.every(r => r.ok)) {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
      } else {
        setError("Ba'zi adminlarga menyu yuborilmadi.");
      }
    } catch (err) {
      setError("Menyuni sozlashda xatolik!");
    } finally {
      setIsLoading(false);
    }
  };

  const savePayment = useCallback(async (newPayment: Omit<Payment, 'id' | 'timestamp'>) => {
    setIsLoading(true);
    setLoadingMsg("To'lov amalga oshirilmoqda...");
    setError(null);
    
    const payment: Payment = {
      ...newPayment,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString()
    };

    const timeStr = new Date(payment.timestamp).toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' });
    let msg = `🔥 *MAGISTR CRM: Yangi to‘lov!*\n\n👤 *Talaba:* ${payment.name}\n💰 *Summa:* ${payment.amount.toLocaleString()} so‘m\n📚 *Kurs:* ${payment.course}\n💳 *Turi:* ${payment.type}\n🕒 *Sana:* ${timeStr}\n✍️ *Admin:* ${payment.admin}`;
    
    if (payment.comment) {
      msg += `\n\n💬 *Izoh:* _${payment.comment}_`;
    }
    
    const adminIds = getAdminChatIds();
    await Promise.all(adminIds.map(cid => sendTelegramMessage(cid, msg)));

    const updated = [payment, ...payments];
    setPayments(updated);
    localStorage.setItem('crm_payments', JSON.stringify(updated));

    await new Promise(r => setTimeout(r, 1000));
    setIsLoading(false);
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      setActiveTab('history');
    }, 2000);
  }, [payments]);

  const deletePayment = (id: string) => {
    if (!window.confirm("Haqiqatdan ham ushbu to'lovni o'chirmoqchimisiz?")) return;
    const updated = payments.filter(p => p.id !== id);
    setPayments(updated);
    localStorage.setItem('crm_payments', JSON.stringify(updated));
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 1500);
  };

  const updatePayment = (updatedPayment: Payment) => {
    const updatedList = payments.map(p => p.id === updatedPayment.id ? updatedPayment : p);
    setPayments(updatedList);
    localStorage.setItem('crm_payments', JSON.stringify(updatedList));
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 1500);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return (
        <Dashboard 
          payments={payments} 
          onSendDailyReport={(date) => generateReport('daily', date)} 
          onSendYearlyReport={() => generateReport('yearly')}
          onSetupMenu={setupBotMenu}
        />
      );
      case 'form': return <PaymentForm onSave={savePayment} />;
      case 'history': return (
        <HistoryList 
          payments={payments} 
          isSuperAdmin={isSuperAdmin}
          onDelete={deletePayment}
          onUpdate={updatePayment}
        />
      );
      case 'reports': return (
        <Reports 
          payments={payments} 
          onSendMonthlyReport={(month) => generateReport('monthly', month)} 
        />
      );
      case 'admins': return isSuperAdmin ? <AdminManagement /> : <div className="text-center p-20 text-slate-500 font-bold">Ushbu bo'limga faqat Super Admin kira oladi.</div>;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pl-72 transition-all duration-700 bg-[#02040a]">
      <aside className="fixed left-0 top-0 hidden h-full w-72 border-r border-slate-900/50 bg-[#050810] md:block p-8 z-40">
        <div className="flex items-center gap-3 mb-12">
          <div className="p-3 rounded-2xl fire-gradient shadow-[0_0_20px_rgba(255,77,0,0.3)] animate-fire">
            <Flame className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter text-white italic">MAGISTR</h1>
            <p className="text-[10px] text-orange-500 font-bold uppercase tracking-widest -mt-1">Management CRM</p>
          </div>
        </div>
        
        <nav className="space-y-4">
          <NavButton active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setError(null); }} icon={<LayoutDashboard />} label="Dashboard" />
          <NavButton active={activeTab === 'form'} onClick={() => { setActiveTab('form'); setError(null); }} icon={<PlusCircle />} label="To'lov Qabul" />
          <NavButton active={activeTab === 'history'} onClick={() => { setActiveTab('history'); setError(null); }} icon={<History />} label="Tranzaksiyalar" />
          <NavButton active={activeTab === 'reports'} onClick={() => { setActiveTab('reports'); setError(null); }} icon={<PieChart />} label="Hisobotlar" />
          {isSuperAdmin && (
            <NavButton active={activeTab === 'admins'} onClick={() => { setActiveTab('admins'); setError(null); }} icon={<Users />} label="Adminlar" />
          )}
        </nav>

        <div className="absolute bottom-8 left-8 right-8 space-y-4">
          {isSuperAdmin ? (
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-[10px] font-black uppercase text-red-500 hover:bg-red-500 hover:text-white transition-all"
            >
              <LogOut className="w-4 h-4" /> Super Admin Chiqish
            </button>
          ) : (
            <button 
              onClick={() => setShowLoginModal(true)}
              className="w-full flex items-center gap-3 p-4 bg-slate-900/50 border border-slate-800 rounded-2xl text-[10px] font-black uppercase text-slate-500 hover:text-white hover:border-orange-500 transition-all"
            >
              <Lock className="w-4 h-4 text-orange-500" /> Super Admin Kirish
            </button>
          )}
        </div>
      </aside>

      <nav className="fixed bottom-0 left-0 flex w-full items-center justify-around border-t border-slate-900 bg-black/80 p-4 backdrop-blur-3xl md:hidden z-40">
        <MobileNavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard />} />
        <MobileNavButton active={activeTab === 'form'} onClick={() => setActiveTab('form')} icon={<PlusCircle />} />
        <MobileNavButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<History />} />
        <MobileNavButton active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} icon={<PieChart />} />
        {isSuperAdmin && <MobileNavButton active={activeTab === 'admins'} onClick={() => setActiveTab('admins')} icon={<Users />} />}
      </nav>

      <main className="mx-auto max-w-6xl p-6 pt-10 md:p-12">
        <header className="mb-12 flex justify-between items-start">
          <div>
            <h2 className="text-5xl font-black text-white tracking-tight italic">
                {activeTab === 'dashboard' ? 'Dashboard' : 
                activeTab === 'form' ? 'To\'lov Qabul' :
                activeTab === 'history' ? 'Tarix' : 
                activeTab === 'reports' ? 'Hisobot' : 'Adminlar'}
            </h2>
            <div className="h-1 w-20 fire-gradient mt-4 rounded-full"></div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {isBotListening && (
              <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live Bot Sync</span>
              </div>
            )}
            {isSuperAdmin && (
              <div className="flex items-center gap-2 px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-full">
                <ShieldCheck className="w-4 h-4 text-orange-500" />
                <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Super Admin Mode</span>
              </div>
            )}
          </div>
        </header>

        {error && (
          <div className="mb-8 glass border-red-500/30 p-6 rounded-3xl flex items-center gap-4 animate-in slide-in-from-top-4">
            <XCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
            <div>
              <h4 className="font-black text-white uppercase text-xs">Xatolik yuz berdi</h4>
              <p className="text-slate-400 text-sm font-bold">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="ml-auto p-2 hover:bg-slate-800 rounded-xl">
              <span className="text-slate-500 text-xs">Yopish</span>
            </button>
          </div>
        )}

        {renderContent()}
      </main>

      {isLoading && <LoadingOverlay message={loadingMsg} />}
      
      {showLoginModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
           <div className="w-full max-w-md relative">
             <button 
               onClick={() => setShowLoginModal(false)}
               className="absolute -top-4 -right-4 w-10 h-10 bg-slate-900 border border-slate-800 rounded-full flex items-center justify-center text-white hover:bg-red-500 transition-all z-10"
             >
               ✕
             </button>
             <Login onLogin={handleLoginSuccess} />
           </div>
        </div>
      )}

      {showSuccess && (
        <div className="fixed inset-0 flex items-center justify-center z-[110] p-6 bg-black/40 backdrop-blur-sm">
          <div className="glass border-emerald-500/50 p-12 rounded-[3rem] shadow-[0_0_100px_rgba(16,185,129,0.2)] flex flex-col items-center gap-6 animate-in fade-in zoom-in duration-500 max-w-md w-full text-center">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 animate-bounce" />
            <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">Bajarildi!</h3>
          </div>
        </div>
      )}
    </div>
  );
};

const NavButton: React.FC<{active: boolean, onClick: () => void, icon: React.ReactNode, label: string}> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick} 
    className={`flex w-full items-center gap-4 rounded-2xl px-6 py-5 transition-all duration-300 ${
      active 
      ? 'fire-gradient text-white shadow-2xl scale-105 font-black uppercase italic tracking-widest text-xs' 
      : 'text-slate-500 hover:bg-slate-900 hover:text-white font-bold text-sm'
    }`}
  >
    {React.cloneElement(icon as React.ReactElement, { className: 'w-5 h-5' })}
    <span>{label}</span>
  </button>
);

const MobileNavButton: React.FC<{active: boolean, onClick: () => void, icon: React.ReactNode}> = ({ active, onClick, icon }) => (
  <button 
    onClick={onClick} 
    className={`flex flex-col items-center gap-1 rounded-2xl p-4 transition-all duration-300 ${
      active ? 'fire-gradient text-white scale-110 shadow-xl' : 'text-slate-500'
    }`}
  >
    {React.cloneElement(icon as React.ReactElement, { className: 'w-6 h-6' })}
  </button>
);

export default App;
