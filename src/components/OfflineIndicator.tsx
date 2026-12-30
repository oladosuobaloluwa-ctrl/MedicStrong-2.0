import React from 'react';
import { WifiOff, Database } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-4 z-50 flex items-center gap-2.5 rounded-2xl bg-[#1E2922] border border-[#B45309]/50 px-3.5 py-2.5 text-xs font-semibold text-[#FDE68A] shadow-lg">
      <WifiOff className="w-4 h-4 text-[#F59E0B] shrink-0" />
      <div>
        <p className="leading-tight font-bold text-[#F1F5F9] text-xs">Offline Study Mode</p>
        <p className="text-[11px] text-[#C7D7CD] font-normal">Using saved offline library</p>
      </div>
      <div className="ml-1 pl-2 border-l border-[#334155] flex items-center gap-1 text-[11px] text-[#60A5FA]">
        <Database className="w-3.5 h-3.5" />
        <span>Cached</span>
      </div>
    </div>
  );
};
