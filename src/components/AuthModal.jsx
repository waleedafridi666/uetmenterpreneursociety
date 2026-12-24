import { useState } from 'react';
import { X, Lock, Mail, User, Building2, Phone, IdCard, ShieldCheck, Loader2 } from 'lucide-react';
import { api, setStoredToken } from '../lib/api.js';
import { DEPARTMENTS } from '../data/societyData.js';
import ForwardBanner from './ForwardBanner.jsx';

export default function AuthModal({ open, initialMode = 'login', onClose, onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [signupResult, setSignupResult] = useState(null);

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [regForm, setRegForm] = useState({
    fullName: '',
    username: '',
    email: '',
    regNo: '',
    department: DEPARTMENTS[0],
    phone: '',
    password: '',
  });

  if (!open) return null;

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setSignupResult(null);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.login(loginForm);
      setStoredToken(res.token);
      onAuthSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSignupResult(null);

    if (!/^[^\s@]+@gmail\.com$/i.test(regForm.email.trim())) {
      setError('A valid Gmail address (@gmail.com) is required to create an account.');
      return;
    }

    setBusy(true);
    try {
      const res = await api.register(regForm);
      setStoredToken(res.token);
      onAuthSuccess(res.user);
      setSignupResult({ message: res.message, forward: res.forward });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel rounded-3xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 sm:p-8 relative "
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/60  flex items-center justify-center text-black cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2A900]/15 border border-[#F2A900]/35 text-[#8A5A00] font-display text-[10px] font-bold   mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            ES UETM
          </div>
          <h2 className="font-display text-2xl font-extrabold text-black">
            {mode === 'login' ? 'Sign In to Your Account' : 'Create Student Account'}
          </h2>
          <p className="text-xs text-neutral-800 mt-1">
            {mode === 'login'
              ? 'Sign in with your username/Gmail and password (Admins & Students).'
              : 'Gmail required. New registrations stay pending until Admin approves.'}
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white/60 border border-black/10 mb-5">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-2.5 rounded-xl font-display text-xs font-bold tracking-wider  cursor-pointer transition-colors ${
              mode === 'login'
                ? 'bg-[#F2A900] text-black'
                : 'text-neutral-800 '
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`py-2.5 rounded-xl font-display text-xs font-bold tracking-wider  cursor-pointer transition-colors ${
              mode === 'register'
                ? 'bg-[#F2A900] text-black'
                : 'text-neutral-800 '
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-800">
            {error}
          </div>
        )}

        {signupResult ? (
          <div className="space-y-4">
            <ForwardBanner message={signupResult.message} forward={signupResult.forward} />
            <button
              type="button"
              onClick={onClose}
              className="btn-gold w-full py-3 rounded-full text-xs  cursor-pointer"
            >
              Continue to Website
            </button>
          </div>
        ) : mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-display font-semibold  tracking-wider text-neutral-800 mb-1.5">
                Username or Gmail
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-800 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={loginForm.identifier}
                  onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                  placeholder="Enter username or yourname@gmail.com"
                  className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none pl-10 pr-4 py-3 text-sm text-black placeholder:text-neutral-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-display font-semibold  tracking-wider text-neutral-800 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-800 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter your password"
                  className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none pl-10 pr-4 py-3 text-sm text-black placeholder:text-neutral-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="btn-gold w-full py-3.5 rounded-full text-xs  cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-display font-semibold  tracking-wider text-neutral-800 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={regForm.fullName}
                  onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                  placeholder="Muhammad Ali"
                  className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-display font-semibold  tracking-wider text-neutral-800 mb-1">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  value={regForm.username}
                  onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                  placeholder="ali.uetm"
                  className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-display font-semibold  tracking-wider text-neutral-800 mb-1">
                Gmail Address (@gmail.com) *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8A5A00] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  placeholder="yourname@gmail.com"
                  className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none pl-10 pr-4 py-2.5 text-sm text-black placeholder:text-neutral-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-display font-semibold  tracking-wider text-neutral-800 mb-1">
                  Registration No. *
                </label>
                <div className="relative">
                  <IdCard className="w-4 h-4 text-neutral-800 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={regForm.regNo}
                    onChange={(e) => setRegForm({ ...regForm, regNo: e.target.value })}
                    placeholder="22MDSWE001"
                    className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none pl-9 pr-3 py-2.5 text-sm text-black placeholder:text-neutral-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-display font-semibold  tracking-wider text-neutral-800 mb-1">
                  WhatsApp / Phone
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-neutral-800 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    placeholder="03XX XXXXXXX"
                    className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none pl-9 pr-3 py-2.5 text-sm text-black placeholder:text-neutral-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-display font-semibold  tracking-wider text-neutral-800 mb-1">
                  Department *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-neutral-800 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={regForm.department}
                    onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
                    className="w-full rounded-xl bg-white/70 border border-black/10 focus:border-[#FBBF24] focus:outline-none pl-9 pr-3 py-2.5 text-sm text-black"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-display font-semibold  tracking-wider text-neutral-800 mb-1">
                  Password (min 6) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="btn-gold w-full py-3.5 rounded-full text-xs  cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 mt-1"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Account (Pending Approval)
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
