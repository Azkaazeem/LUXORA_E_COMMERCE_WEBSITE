import { useEffect, useState } from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { DOUBLE_CONFIRM_PHRASE, isConfirmPhraseValid } from '../utils/commerce';

export interface DoubleConfirmRequest {
  title: string;
  targetLabel: string;
  description: string;
  confirmButtonText: string;
  tone?: 'danger' | 'primary';
  expectedPhrase?: string;
  onConfirm: (phrase: string) => Promise<void> | void;
}

interface DoubleConfirmModalProps {
  request: DoubleConfirmRequest | null;
  onClose: () => void;
}

export function DoubleConfirmModal({ request, onClose }: DoubleConfirmModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [typedPhrase, setTypedPhrase] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (request) {
      setStep(1);
      setTypedPhrase('');
      setSubmitting(false);
      setError('');
    }
  }, [request]);

  useEffect(() => {
    if (!request) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [request, submitting, onClose]);

  if (!request) return null;

  const expected = request.expectedPhrase || DOUBLE_CONFIRM_PHRASE;
  const isDanger = (request.tone || 'danger') === 'danger';
  const phraseOk = isConfirmPhraseValid(typedPhrase, expected);

  async function handleFinalConfirm() {
    if (!phraseOk || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      await request!.onConfirm(expected);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action could not be completed.');
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[2px]"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="double-confirm-title"
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 animate-luxora-enter"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                step === 1
                  ? isDanger
                    ? 'bg-red-50 text-red-600'
                    : 'bg-indigo-50 text-indigo-600'
                  : 'bg-amber-50 text-amber-600'
              }`}
            >
              {step === 1 ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Step {step} of 2 · {step === 1 ? 'Initial Confirmation' : 'Final Verification'}
              </p>
              <h2
                id="double-confirm-title"
                className="text-lg font-bold text-slate-900 leading-tight"
              >
                {step === 1 ? request.title : 'Confirm this action'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
            aria-label="Close confirmation dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 1 ? (
          <>
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 mb-4">
              <p className="text-xs font-medium text-slate-500">Target</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5 break-words">
                {request.targetLabel}
              </p>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">{request.description}</p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className={`px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors cursor-pointer ${
                  isDanger
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                Yes, Proceed
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              To finalize <strong className="text-slate-900">{request.title}</strong> for{' '}
              <strong className="text-slate-900">{request.targetLabel}</strong>, please type{' '}
              <code className="font-mono font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                {expected}
              </code>{' '}
              below.
            </p>
            <label
              htmlFor="double-confirm-input"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Confirmation phrase
            </label>
            <input
              id="double-confirm-input"
              type="text"
              autoFocus
              value={typedPhrase}
              onChange={(e) => setTypedPhrase(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && phraseOk) {
                  e.preventDefault();
                  void handleFinalConfirm();
                }
              }}
              placeholder={expected}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 font-mono mb-3"
            />
            {error && (
              <p className="text-xs font-medium text-red-600 mb-3" role="alert">
                {error}
              </p>
            )}
            <div className="flex items-center justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={submitting}
                className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => void handleFinalConfirm()}
                disabled={!phraseOk || submitting}
                className={`px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors ${
                  !phraseOk || submitting
                    ? 'bg-slate-300 cursor-not-allowed'
                    : isDanger
                      ? 'bg-red-600 hover:bg-red-700 cursor-pointer'
                      : 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer'
                }`}
              >
                {submitting ? 'Processing...' : request.confirmButtonText}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
