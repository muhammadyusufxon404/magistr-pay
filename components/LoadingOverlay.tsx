
import React from 'react';
import { Flame, Loader2, FileSpreadsheet } from 'lucide-react';

interface LoadingOverlayProps {
  message: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message }) => {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#02040a]/95 backdrop-blur-2xl animate-in fade-in duration-500">
      <div className="relative mb-16">
        {/* Intense Glow */}
        <div className="absolute inset-0 fire-gradient rounded-full blur-[80px] opacity-30 animate-pulse scale-150"></div>
        
        {/* Center Logo/Icon */}
        <div className="relative w-40 h-40 rounded-[2.5rem] border-2 border-orange-500/30 flex items-center justify-center bg-slate-900/40 rotate-12 group">
          <div className="absolute inset-4 border border-orange-500/20 rounded-2xl animate-spin-slow"></div>
          {message.includes("Excel") ? (
            <FileSpreadsheet className="w-20 h-20 text-emerald-500 animate-bounce -rotate-12" />
          ) : (
            <Flame className="w-20 h-20 text-orange-500 animate-fire -rotate-12" />
          )}
          
          <div className="absolute -bottom-4 -right-4 p-4 bg-black rounded-3xl border-2 border-orange-500/50 shadow-2xl animate-bounce">
            <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
          </div>
        </div>
      </div>
      
      <div className="text-center space-y-4 px-8 max-w-md">
        <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic flex items-center justify-center gap-3">
          {message}
        </h2>
        <p className="text-slate-400 font-medium text-lg">
          Ma'lumotlar qayta ishlanmoqda va Telegram tarmog'iga yuborilmoqda...
        </p>
      </div>

      <div className="mt-16 w-64 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
        <div className="h-full fire-gradient w-full animate-loading-progress"></div>
      </div>
      
      <style>{`
        @keyframes loading-progress {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(0); }
          100% { transform: translateX(100%); }
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-loading-progress {
          animation: loading-progress 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
};

export default LoadingOverlay;
