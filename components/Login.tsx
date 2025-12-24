
import React, { useState } from 'react';
import { Flame, Lock, User, LogIn, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLogin: (user: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'muhammadyusuf' && password === 'magistrsmm') {
      onLogin('Super Admin');
    } else {
      setError(true);
      setTimeout(() => setError(false), 3000);
    }
  };

  return (
    <div className="glass w-full p-10 rounded-[3rem] border-slate-800/50 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-50">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-600/20 rounded-full blur-[60px]"></div>
      </div>

      <div className="relative z-10">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="p-5 rounded-3xl fire-gradient shadow-2xl shadow-orange-500/30 animate-fire mb-6">
            <Flame className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black text-white italic tracking-tighter">SUPER ADMIN</h1>
          <p className="text-orange-500 text-[9px] font-black uppercase tracking-[0.4em] mt-2">Xavfsiz Kirish</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Login</label>
            <div className="relative">
              <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:border-orange-500 transition-all font-bold"
                placeholder="Login"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Parol</label>
            <div className="relative">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:border-orange-500 transition-all font-bold"
                placeholder="********"
                required
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-500 text-[10px] font-black uppercase justify-center animate-bounce">
              <AlertCircle className="w-4 h-4" /> Noto'g'ri ma'lumotlar!
            </div>
          )}

          <button
            type="submit"
            className="w-full fire-gradient py-5 rounded-2xl text-white font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-orange-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Kirish <LogIn className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
