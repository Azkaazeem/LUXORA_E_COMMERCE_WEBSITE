import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, ShieldCheck, Store, UploadCloud, User } from 'lucide-react';
import type { AppPage, HealthInfo, SafeUser } from '../types';
import { apiRequest, setAccessToken } from '../utils/api';
import { validateEmailFormat, validatePhoneNumber } from '../utils/validation';
import { WarningBanner } from '../components/WarningBanner';

interface AuthPagesProps {
  mode: 'login' | 'signup' | 'forgot';
  health: HealthInfo | null;
  onAuthSuccess: (user: SafeUser, devVerificationCode?: string) => void;
  onNavigate: (page: AppPage) => void;
  onToast: (title: string, tone: 'success' | 'error' | 'info', description?: string) => void;
}

export function AuthPages({
  mode,
  health,
  onAuthSuccess,
  onNavigate,
  onToast,
}: AuthPagesProps) {
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [errorTone, setErrorTone] = useState<'error' | 'warning'>('error');

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Signup state
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  // Forgot / Reset state
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [devResetHint, setDevResetHint] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // First-run Admin Setup state (only available when zero admins exist in DB)
  const [showClaimAdmin, setShowClaimAdmin] = useState(false);
  const [claimCode, setClaimCode] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: SafeUser }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setAccessToken(res.token);
      onAuthSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClaimAdmin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: SafeUser }>('/api/auth/claim-admin', {
        method: 'POST',
        body: {
          name: name || 'Store Admin',
          email,
          password,
          phone: phone || '03000000000',
          setupCode: claimCode || undefined,
        },
      });
      setAccessToken(res.token);
      onToast('Admin account initialized', 'success', 'Welcome to the Luxora Admin Panel.');
      onAuthSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not initialize admin account.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setErrorTone('error');
    const emailErr = validateEmailFormat(email);
    if (emailErr) {
      setErrorTone('warning');
      setError(emailErr);
      return;
    }
    const phoneErr = validatePhoneNumber(phone);
    if (phoneErr) {
      setErrorTone('warning');
      setError(phoneErr);
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (role === 'seller' && !storeName.trim()) {
      setError('Please enter your store name to apply as a seller.');
      return;
    }
    setSubmitting(true);
    try {
      let res: {
        token: string;
        user: SafeUser;
        verificationWarning?: string;
        devVerificationCode?: string;
      };
      if (avatarFile) {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        formData.append('password', password);
        formData.append('phone', phone);
        formData.append('role', role);
        if (role === 'seller') {
          formData.append('storeName', storeName);
          if (storeDescription) {
            formData.append('storeDescription', storeDescription);
          }
        }
        formData.append('avatar', avatarFile);
        res = await apiRequest('/api/auth/register', {
          method: 'POST',
          formData,
        });
      } else {
        res = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: {
            name,
            email,
            password,
            phone,
            role,
            storeName: role === 'seller' ? storeName : undefined,
            storeDescription: role === 'seller' ? storeDescription : undefined,
          },
        });
      }
      setAccessToken(res.token);
      if (res.verificationWarning) {
        onToast('Verification email warning', 'error', res.verificationWarning);
      }
      onAuthSuccess(res.user, res.devVerificationCode);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not create account.';
      const isContactWarning = /email|domain|phone|number|gmail/i.test(message);
      setErrorTone(isContactWarning ? 'warning' : 'error');
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      onToast('Unsupported format', 'error', 'Please choose a PNG, JPEG, WebP, or GIF image.');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onToast('Image too large', 'error', 'Please choose a photo smaller than 2 MB.');
      e.target.value = '';
      return;
    }
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function handleForgotSend(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string; devResetCode?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: { email: resetEmail },
        }
      );
      if (res.devResetCode) {
        setDevResetHint(res.devResetCode);
      }
      onToast('Reset code requested', 'info', res.message);
      setForgotStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to request reset code.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: { email: resetEmail, code: resetCode, newPassword },
      });
      onToast('Password updated', 'success', res.message);
      setForgotStep(1);
      setDevResetHint('');
      onNavigate('login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen w-full luxora-auth-bg flex flex-col items-center justify-center p-5">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="self-start md:self-center mb-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 bg-white/95 hover:bg-white shadow-sm px-4 py-2 rounded-xl transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Luxora Store</span>
      </button>

      <div className="w-full max-w-[450px] bg-white rounded-[24px] shadow-[0_24px_50px_rgba(15,23,42,0.22)] p-7 sm:p-9 animate-luxora-enter">
        <div className="flex justify-center mb-3">
          <img
            src="/assets/aistudio/logo_8fb9f933.png"
            alt="Luxora"
            className="h-12 w-auto object-contain"
          />
        </div>

        {/* LOGIN */}
        {mode === 'login' && !showClaimAdmin && (
          <>
            <h1 className="font-display text-2xl sm:text-[28px] font-bold text-slate-900 text-center">
              Welcome Back!
            </h1>
            <p className="text-sm text-slate-500 text-center mt-1 mb-6">
              Please enter your login details below
            </p>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-4 py-3 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-4 pr-11 py-3 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    onNavigate('forgot');
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {submitting ? 'Signing in...' : 'Log in'}
              </button>
            </form>

            <p className="text-sm text-slate-500 text-center mt-5">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  onNavigate('signup');
                }}
                className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Sign Up
              </button>
            </p>

            {health && !health.hasAdmin && (
              <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setShowClaimAdmin(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>First-run Admin Setup</span>
                </button>
              </div>
            )}
          </>
        )}

        {/* FIRST-RUN ADMIN SETUP (locked forever once an admin exists in DB) */}
        {mode === 'login' && showClaimAdmin && (
          <>
            <h1 className="font-display text-2xl font-bold text-slate-900 text-center">
              Initialize Admin Account
            </h1>
            <p className="text-xs text-slate-500 text-center mt-1 mb-5 leading-relaxed">
              No admin exists yet. Claim the single Luxora admin account now — this form locks permanently once created.
            </p>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleClaimAdmin} className="space-y-3.5">
              <div>
                <label htmlFor="admin-name" className="block text-xs font-semibold text-slate-600 mb-1">
                  Admin Name
                </label>
                <input
                  id="admin-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Azka Azeem"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                />
              </div>
              <div>
                <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-600 mb-1">
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-600 mb-1">
                  Admin Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                />
              </div>
              {health?.adminSetupCodeConfigured && (
                <div>
                  <label htmlFor="admin-setup-code" className="block text-xs font-semibold text-slate-600 mb-1">
                    Setup Passcode
                  </label>
                  <input
                    id="admin-setup-code"
                    type="password"
                    required
                    value={claimCode}
                    onChange={(e) => setClaimCode(e.target.value)}
                    placeholder="Enter ADMIN_SETUP_CODE"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
              >
                {submitting ? 'Creating Admin...' : 'Claim Admin Account'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setShowClaimAdmin(false);
                }}
                className="w-full py-2.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 cursor-pointer"
              >
                Back to Normal Login
              </button>
            </form>
          </>
        )}

        {/* SIGNUP */}
        {mode === 'signup' && (
          <>
            <h1 className="font-display text-2xl font-bold text-slate-900 text-center">
              Create an account
            </h1>
            <p className="text-xs text-slate-500 text-center mt-1 mb-5">
              Choose whether you want to shop as a Buyer or apply as a Seller
            </p>

            {/* Role Toggle (strictly Buyer / Seller — Admin cannot self-register) */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mb-5">
              <button
                type="button"
                onClick={() => setRole('buyer')}
                className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  role === 'buyer'
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Buyer Account</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('seller')}
                className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  role === 'seller'
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Seller Account</span>
              </button>
            </div>

            {role === 'seller' && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-800 leading-relaxed">
                Sellers must complete <strong>email verification</strong> and wait for{' '}
                <strong>admin approval</strong> before publishing products.
              </div>
            )}

            {error && errorTone === 'warning' ? (
              <WarningBanner message={error} />
            ) : error ? (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700" role="alert">
                {error}
              </div>
            ) : null}

            <form onSubmit={handleSignup} className="space-y-3">
              {/* Avatar preview matching original style.css */}
              <div className="flex justify-center mb-2">
                <label className="w-[74px] h-[74px] rounded-full border-2 border-dashed border-indigo-500 bg-slate-50 hover:bg-indigo-50 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-colors">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar preview" className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <UploadCloud className="w-5 h-5 text-indigo-600" />
                      <span className="text-[10px] font-medium text-indigo-600 mt-0.5">
                        Photo
                      </span>
                    </>
                  )}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleAvatarChange} hidden />
                </label>
              </div>

              <div>
                <label htmlFor="signup-name" className="block text-xs font-semibold text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                />
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-xs font-semibold text-slate-600 mb-1">
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your real email"
                  className={`w-full px-3.5 py-2.5 text-sm border rounded-xl focus:bg-white outline-none ${
                    email && validateEmailFormat(email)
                      ? 'border-amber-400 bg-amber-50/40 focus:border-amber-500'
                      : 'border-slate-200 bg-slate-50 focus:border-indigo-600'
                  }`}
                />
                {email.includes('@') && validateEmailFormat(email) && (
                  <WarningBanner message={validateEmailFormat(email)!} compact />
                )}
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-xs font-semibold text-slate-600 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="signup-phone" className="block text-xs font-semibold text-slate-600 mb-1">
                  Phone Number
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-4829173"
                  className={`w-full px-3.5 py-2.5 text-sm border rounded-xl focus:bg-white outline-none ${
                    phone.replace(/\D/g, '').length >= 10 && validatePhoneNumber(phone)
                      ? 'border-amber-400 bg-amber-50/40 focus:border-amber-500'
                      : 'border-slate-200 bg-slate-50 focus:border-indigo-600'
                  }`}
                />
                {phone.replace(/\D/g, '').length >= 10 && validatePhoneNumber(phone) && (
                  <WarningBanner message={validatePhoneNumber(phone)!} compact />
                )}
              </div>

              {role === 'seller' && (
                <>
                  <div>
                    <label htmlFor="signup-store" className="block text-xs font-semibold text-slate-600 mb-1">
                      Store / Brand Name
                    </label>
                    <input
                      id="signup-store"
                      type="text"
                      required
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="e.g. Modern Craft Studio"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="signup-store-desc" className="block text-xs font-semibold text-slate-600 mb-1">
                      What will you sell? (Optional)
                    </label>
                    <input
                      id="signup-store-desc"
                      type="text"
                      value={storeDescription}
                      onChange={(e) => setStoreDescription(e.target.value)}
                      placeholder="Handcrafted bags, watches, apparel..."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 mt-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Creating account...'
                  : role === 'seller'
                    ? 'Apply as Seller'
                    : 'Sign up'}
              </button>
            </form>

            <p className="text-sm text-slate-500 text-center mt-5">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  onNavigate('login');
                }}
                className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Log in
              </button>
            </p>
          </>
        )}

        {/* FORGOT / UPDATE PASSWORD */}
        {mode === 'forgot' && (
          <>
            <h1 className="font-display text-2xl font-bold text-slate-900 text-center">
              {forgotStep === 1 ? 'Forgot Password' : 'Update Password'}
            </h1>
            <p className="text-sm text-slate-500 text-center mt-1 mb-6">
              {forgotStep === 1
                ? 'Enter your email to receive a 6-digit reset code'
                : 'Enter the 6-digit code and your new password'}
            </p>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700" role="alert">
                {error}
              </div>
            )}

            {forgotStep === 1 ? (
              <form onSubmit={handleForgotSend} className="space-y-4">
                <div>
                  <label htmlFor="reset-email" className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full px-4 py-3 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Send Reset Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetSubmit} className="space-y-3.5">
                {devResetHint && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                    SMTP is not configured yet. Preview reset code:{' '}
                    <strong className="font-mono">{devResetHint}</strong>
                  </div>
                )}
                <div>
                  <label htmlFor="reset-code" className="block text-xs font-semibold text-slate-600 mb-1">
                    6-Digit Reset Code
                  </label>
                  <input
                    id="reset-code"
                    type="text"
                    required
                    maxLength={6}
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3.5 py-2.5 text-sm font-mono tracking-widest border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="new-pass" className="block text-xs font-semibold text-slate-600 mb-1">
                    New Password
                  </label>
                  <input
                    id="new-pass"
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="confirm-pass" className="block text-xs font-semibold text-slate-600 mb-1">
                    Confirm Password
                  </label>
                  <input
                    id="confirm-pass"
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:border-indigo-600 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
                >
                  {submitting ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => {
                setError('');
                setForgotStep(1);
                onNavigate('login');
              }}
              className="block w-full text-center mt-5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Back to Login
            </button>
          </>
        )}
      </div>
    </div>
  );
}
