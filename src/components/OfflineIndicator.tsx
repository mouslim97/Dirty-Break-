import { WifiOff } from 'lucide-react';

interface OfflineIndicatorProps {
  isOnline: boolean;
}

export function OfflineIndicator({ isOnline }: OfflineIndicatorProps) {
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#30124D] text-[#C1FF72] border-b border-[#8C52FF]/40 px-4 py-2 text-center text-xs font-bold flex items-center justify-center gap-2"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Sei offline — Menu e demo locale di Dirty Break restano disponibili.</span>
    </div>
  );
}
