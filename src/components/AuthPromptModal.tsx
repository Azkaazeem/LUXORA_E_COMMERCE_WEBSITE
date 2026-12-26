import { Lock, X } from 'lucide-react';

interface AuthPromptModalProps {
  open: boolean;
  onClose: () => void;
  onLogin: () => void;
  onSignup: () => void;
}

export function AuthPromptModal({ open, onClose, onLogin, onSignup }: AuthPromptModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1050] flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-prompt-title"
        className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 text-center animate-luxora-enter relative"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
          aria-label="Close sign in prompt"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-6 h-6" />
        </div>
        <h2 id="auth-prompt-title" className="text-xl font-bold text-slate-900 mb-2">
          Sign in to continue
        </h2>
        <p className="text-sm text-slate-500 leading-relaxed mb-6">
          You can browse all Luxora products as a guest. Please sign in or create an account to add items to your bag, save wishlist items, or place an order.
        </p>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogin();
            }}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSignup();
            }}
            className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Create Buyer or Seller Account
          </button>
        </div>
      </div>
    </div>
  );
}
