import { AlertTriangle } from 'lucide-react';

interface WarningBannerProps {
  message: string;
  compact?: boolean;
}

export function WarningBanner({ message, compact = false }: WarningBannerProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 ${
        compact ? 'px-3 py-2 text-[11px] mt-1.5' : 'px-4 py-3 text-xs mb-4'
      } font-medium leading-relaxed`}
    >
      <AlertTriangle className={`${compact ? 'w-3.5 h-3.5 mt-0.5' : 'w-4 h-4 mt-0.5'} shrink-0 text-amber-600`} />
      <span>{message}</span>
    </div>
  );
}
