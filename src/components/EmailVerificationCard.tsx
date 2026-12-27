import { useState } from 'react';
import { AlertTriangle, MailCheck } from 'lucide-react';
import type { SafeUser } from '../types';
import { apiRequest } from '../utils/api';

interface EmailVerificationCardProps {
  user: SafeUser;
  devVerificationCode?: string;
  onUserUpdated: (user: SafeUser) => void;
  onToast: (title: string, tone: 'success' | 'error' | 'info', description?: string) => void;
}

export function EmailVerificationCard({
  user,
  devVerificationCode,
  onUserUpdated,
  onToast,
}: EmailVerificationCardProps) {
  const [code, setCode] = useState('');
  const [previewCode, setPreviewCode] = useState(devVerificationCode || '');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [warning, setWarning] = useState('');

  if (user.emailVerified) return null;

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setWarning('');
    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setWarning('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    setVerifying(true);
    try {
      const res = await apiRequest<{ user: SafeUser; message: string }>('/api/auth/verify-email', {
        method: 'POST',
        body: { code: trimmed },
      });
      setPreviewCode('');
      setCode('');
      onUserUpdated(res.user);
      onToast(
        'Email verified',
        'success',
        res.user.role === 'seller'
          ? 'The admin has been notified to review your seller store.'
          : 'Your email is verified. You can now place orders on Luxora.'
      );
    } catch (err) {
      setWarning(err instanceof Error ? err.message : 'Invalid or expired verification code.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleResend() {
    setWarning('');
    setResending(true);
    try {
      const res = await apiRequest<{ message: string; devVerificationCode?: string }>(
        '/api/auth/resend-verification',
        { method: 'POST' }
      );
      if (res.devVerificationCode) {
        setPreviewCode(res.devVerificationCode);
      }
      onToast('Verification code sent', 'info', res.message);
    } catch (err) {
      setWarning(
        err instanceof Error
          ? err.message
          : 'Could not resend verification email right now. Please try again.'
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <section
      role="status"
      aria-live="polite"
      className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 sm:p-6 shadow-xs"
    >
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
          <MailCheck className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-amber-950">
            Verify your email address to activate your account
          </h2>
          <p className="text-sm text-amber-900/90 mt-1 leading-relaxed">
            We sent a 6-digit verification code to{' '}
            <strong className="font-semibold break-all">{user.email}</strong>. Enter it below to
            confirm this email actually belongs to you before placing orders.
          </p>

          {previewCode && (
            <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-white/80 border border-amber-300 text-xs text-amber-900">
              Local preview code (SMTP not configured in this environment):{' '}
              <strong className="font-mono text-sm tracking-wider">{previewCode}</strong>
            </div>
          )}

          {warning && (
            <div className="mt-3 flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-amber-100 border border-amber-300 text-xs font-medium text-amber-950">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{warning}</span>
            </div>
          )}

          <form onSubmit={handleVerify} className="mt-4 flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              inputMode="numeric"
              required
              maxLength={6}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (warning) setWarning('');
              }}
              placeholder="6-digit code"
              aria-label="Email verification code"
              className="w-40 px-3.5 py-2.5 text-sm font-mono tracking-widest border border-amber-300 rounded-xl bg-white text-slate-900 focus:border-amber-600 outline-none"
            />
            <button
              type="submit"
              disabled={verifying}
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl cursor-pointer transition-colors"
            >
              {verifying ? 'Verifying...' : 'Verify Email'}
            </button>
            <button
              type="button"
              disabled={resending}
              onClick={() => void handleResend()}
              className="px-3.5 py-2.5 text-sm font-semibold text-amber-900 hover:text-amber-950 disabled:opacity-60 cursor-pointer"
            >
              {resending ? 'Sending...' : 'Resend Code'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
