import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface MobileDashboardDrawerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function MobileDashboardDrawer({
  open,
  title,
  onClose,
  children,
}: MobileDashboardDrawerProps) {
  const [rendered, setRendered] = useState(open);

  useEffect(() => {
    if (open) {
      setRendered(true);
      return;
    }
    const timer = window.setTimeout(() => setRendered(false), 220);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!rendered) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      <div
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] ${
          open ? 'luxora-backdrop-in' : 'luxora-backdrop-out'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label={title}
        className={`relative w-[275px] max-w-[85vw] h-full bg-white shadow-2xl flex flex-col ${
          open ? 'luxora-drawer-left-in' : 'luxora-drawer-left-out'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <span className="font-display font-extrabold text-lg text-indigo-600">{title}</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={`Close ${title} menu`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 flex flex-col">{children}</div>
      </aside>
    </div>
  );
}
