import { useEffect } from 'react';
import { ShoppingBag, Trash2, X } from 'lucide-react';

interface ConfirmActionModalProps {
  open: boolean;
  tone?: 'danger' | 'primary';
  title: string;
  description: string;
  cancelLabel?: string;
  confirmLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmActionModal({
  open,
  tone = 'primary',
  title,
  description,
  cancelLabel = 'Cancel',
  confirmLabel = 'OK',
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmActionModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !loading) {
        onCancel();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const isDanger = tone === 'danger';

  return (
    <div
      className="fixed inset-0 z-[1060] flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-action-title"
        className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 text-center animate-luxora-enter relative"
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 cursor-pointer disabled:opacity-50"
          aria-label="Close confirmation dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
            isDanger ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'
          }`}
        >
          {isDanger ? <Trash2 className="w-6 h-6" /> : <ShoppingBag className="w-6 h-6" />}
        </div>

        <h2 id="confirm-action-title" className="text-xl font-bold text-slate-900 mb-2">
          {title}
        </h2>
        <p className="text-sm text-slate-500 leading-relaxed mb-6">{description}</p>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 py-2.5 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-60 ${
              isDanger ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {loading ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
