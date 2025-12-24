
import React, { useState, useEffect } from 'react';
import { UserPlus, Trash2, ShieldCheck, Hash, User, Send } from 'lucide-react';

interface AdminMember {
  name: string;
  chatId: number;
}

const AdminManagement: React.FC = () => {
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [newName, setNewName] = useState('');
  const [newChatId, setNewChatId] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('crm_admins_config');
    if (saved) {
      setAdmins(JSON.parse(saved));
    } else {
      // Fallback initial admins
      const initial = [
        { name: "Admin 1", chatId: 6855997739 },
        { name: "Admin 2", chatId: 266123144 }
      ];
      setAdmins(initial);
      localStorage.setItem('crm_admins_config', JSON.stringify(initial));
    }
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newChatId) return;

    const newAdmin = { name: newName, chatId: parseInt(newChatId) };
    const updated = [...admins, newAdmin];
    setAdmins(updated);
    localStorage.setItem('crm_admins_config', JSON.stringify(updated));
    setNewName('');
    setNewChatId('');
    window.location.reload(); // Refresh to update globals/hooks
  };

  const handleDelete = (chatId: number) => {
    const updated = admins.filter(a => a.chatId !== chatId);
    setAdmins(updated);
    localStorage.setItem('crm_admins_config', JSON.stringify(updated));
    window.location.reload();
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      <div className="glass p-10 rounded-[3rem] border-t-4 border-t-orange-500">
        <h3 className="text-2xl font-black text-white italic uppercase tracking-tight flex items-center gap-3 mb-8">
          <UserPlus className="w-6 h-6 text-orange-500" /> Yangi Admin Qo'shish
        </h3>
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Admin Ismi</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text" value={newName} onChange={e => setNewName(e.target.value)}
                placeholder="Masalan: Jasur"
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-4 pl-12 pr-4 text-white font-bold focus:outline-none focus:border-orange-500"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Telegram Chat ID</label>
            <div className="relative">
              <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="number" value={newChatId} onChange={e => setNewChatId(e.target.value)}
                placeholder="Masalan: 685599..."
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-4 pl-12 pr-4 text-white font-bold focus:outline-none focus:border-orange-500"
                required
              />
            </div>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full fire-gradient py-4 rounded-xl text-white font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg"
            >
              Admin Qo'shish
            </button>
          </div>
        </form>
      </div>

      <div className="glass p-10 rounded-[3rem]">
        <h3 className="text-2xl font-black text-white italic uppercase tracking-tight flex items-center gap-3 mb-8">
          <ShieldCheck className="w-6 h-6 text-emerald-500" /> Mavjud Adminlar
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {admins.map(admin => (
            <div key={admin.chatId} className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl flex items-center justify-between group hover:border-orange-500/50 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h4 className="font-bold text-white uppercase text-xs">{admin.name}</h4>
                  <p className="text-[10px] text-slate-500 font-mono tracking-tighter">ID: {admin.chatId}</p>
                </div>
              </div>
              <button 
                onClick={() => handleDelete(admin.chatId)}
                className="p-2 text-slate-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminManagement;
