import { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Loader2,
  CalendarDays,
  MapPin,
  Clock,
  Search,
  LogOut,
  AlertCircle,
  ArrowRight,
  Users,
} from 'lucide-react';
import { api, setStoredToken } from '../lib/api.js';
import { DEPARTMENTS } from '../data/societyData.js';
import ForwardBanner from './ForwardBanner.jsx';

/* ===== 1. Join Society / Become a Member Modal ===== */
export function JoinModal({ open, user, onClose, onSubmitted, onOpenAuth }) {
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    regNo: user?.regNo || '',
    department: user?.department || DEPARTMENTS[0],
    semester: '1st–2nd',
    phone: user?.phone || '',
    interestTrack: 'Innovate',
    motivation: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (open && user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || '',
        email: prev.email || user.email || '',
        regNo: prev.regNo || user.regNo || '',
        department: user.department || prev.department,
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [open, user]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!/^[^\s@]+@gmail\.com$/i.test(form.email.trim())) {
      setError('Please enter a valid Gmail address (@gmail.com).');
      return;
    }
    setBusy(true);
    try {
      const res = await api.submitMembership(form);
      setResult(res);
      onSubmitted?.();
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
        className="glass-panel rounded-3xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6 sm:p-8 relative "
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/60  flex items-center justify-center text-black cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2A900]/15 border border-[#F2A900]/40 text-[#8A5A00] font-display text-[10px] font-bold   mb-3">
          <Users className="w-3.5 h-3.5" />
          Become a Member
        </span>
        <h2 className="font-display text-2xl font-extrabold text-black">
          Join Entrepreneurship Society
        </h2>
        <p className="text-xs text-neutral-800 mt-1 mb-5">
          All registrations stay <span className="text-[#8A5A00] font-semibold">PENDING</span> until
          approved by the society Admin. Use your Gmail address.
        </p>

        {!user && (
          <div className="mb-4 rounded-xl bg-sky-500/10 border border-black/10 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-neutral-800">
            <span>Want to track your approval status? Create an account first.</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth('register');
              }}
              className="text-[#8A5A00] font-display font-bold underline shrink-0 cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-800">
            {error}
          </div>
        )}

        {result ? (
          <div className="space-y-4">
            <ForwardBanner message={result.message} forward={result.forward} />
            <button
              type="button"
              onClick={() => {
                setResult(null);
                onClose();
              }}
              className="btn-gold w-full py-3 rounded-full text-xs  cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Full Name *"
                className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-4 py-2.5 text-sm text-black placeholder:text-neutral-500"
              />
              <input
                type="text"
                required
                value={form.regNo}
                onChange={(e) => setForm({ ...form, regNo: e.target.value })}
                placeholder="Registration No. *"
                className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-4 py-2.5 text-sm text-black placeholder:text-neutral-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Gmail (you@gmail.com) *"
                className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-4 py-2.5 text-sm text-black placeholder:text-neutral-500"
              />
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Phone / WhatsApp"
                className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-4 py-2.5 text-sm text-black placeholder:text-neutral-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-xl bg-white/70 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3.5 py-2.5 text-sm text-black"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={form.interestTrack}
                onChange={(e) => setForm({ ...form, interestTrack: e.target.value })}
                className="w-full rounded-xl bg-white/70 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3.5 py-2.5 text-sm text-black"
              >
                <option value="Innovate">Track: Innovate (Ideas)</option>
                <option value="Build">Track: Build (Tech & Teams)</option>
                <option value="Grow">Track: Grow (Pitch & Launch)</option>
              </select>
            </div>

            <textarea
              rows={3}
              value={form.motivation}
              onChange={(e) => setForm({ ...form, motivation: e.target.value })}
              placeholder="Optional: Do you have a startup idea or skills you want to learn?"
              className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-4 py-2.5 text-sm text-black placeholder:text-neutral-500 resize-none"
            />

            <button
              type="submit"
              disabled={busy}
              className="btn-gold w-full py-3.5 rounded-full text-xs  cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Application (Pending Admin Approval)
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ===== 2. Pillar Detail Modal (Innovate / Build / Grow) ===== */
export function PillarModal({ pillar, onClose, onJoin }) {
  if (!pillar) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel rounded-3xl w-full max-w-lg p-6 sm:p-8 relative "
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/60  flex items-center justify-center text-black cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-4 mb-5">
          <img
            src={pillar.image}
            alt={pillar.title}
            className="w-16 h-16 rounded-full object-cover border-2 border-[#F2A900]"
          />
          <div>
            <span className="text-[10px] font-display   text-[#8A5A00]">
              {pillar.tagline}
            </span>
            <h3 className="font-display text-2xl font-black text-black">{pillar.title}</h3>
          </div>
        </div>

        <p className="text-sm text-neutral-800 leading-relaxed mb-5">{pillar.shortDesc}</p>

        <ul className="space-y-2.5 mb-6">
          {pillar.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm text-neutral-800">
              <CheckCircle2 className="w-4 h-4 text-[#8A5A00] shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => {
            onClose();
            onJoin();
          }}
          className="btn-gold w-full py-3 rounded-full text-xs  cursor-pointer inline-flex items-center justify-center gap-2"
        >
          Join This Track <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ===== 3. Event / Seminar Detail & RSVP Modal (with Breadcrumbs!) ===== */
export function EventModal({ event, user, onClose }) {
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    regNo: user?.regNo || '',
    department: user?.department || DEPARTMENTS[0],
    phone: user?.phone || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  if (!event) return null;

  const handleRsvp = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.registerForEvent(event.id, form);
      setResult(res);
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
        className="glass-panel rounded-3xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6 sm:p-8 relative "
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/60  flex items-center justify-center text-black cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Breadcrumbs */}
        <div className="text-[11px] font-display tracking-wider text-neutral-800 mb-3 flex flex-wrap items-center gap-1.5">
          <span>Home</span>
          <span>&gt;</span>
          <span>Events</span>
          <span>&gt;</span>
          <span className="text-[#8A5A00] font-semibold">{event.title}</span>
        </div>

        <div className="rounded-2xl overflow-hidden h-44 mb-4 relative border border-black/10">
          <img
            src={event.image_url || '/images/pillar-build.jpg'}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-transparent to-transparent" />
          <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#F2A900] text-black font-display text-[10px] font-extrabold  tracking-wider">
            {event.category}
          </span>
        </div>

        <h3 className="font-display text-2xl font-extrabold text-black mb-2">{event.title}</h3>
        <div className="flex flex-wrap gap-3 text-xs text-neutral-800 mb-3">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="w-3.5 h-3.5 text-[#8A5A00]" /> {event.event_date}
          </span>
          {event.event_time && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#8A5A00]" /> {event.event_time}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#8A5A00]" /> {event.location}
          </span>
        </div>
        <p className="text-sm text-neutral-800 leading-relaxed mb-5">{event.summary}</p>

        {error && (
          <div className="mb-3 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-800">
            {error}
          </div>
        )}

        {result ? (
          <ForwardBanner message={result.message} forward={result.forward} />
        ) : (
          <form onSubmit={handleRsvp} className="space-y-3 pt-4 border-t border-black/10">
            <h4 className="font-display text-xs font-bold  tracking-widest text-[#8A5A00]">
              Reserve Your Seat
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Full Name *"
                className="rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-500"
              />
              <input
                type="text"
                required
                value={form.regNo}
                onChange={(e) => setForm({ ...form, regNo: e.target.value })}
                placeholder="Reg No. *"
                className="rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-500"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email / Gmail *"
                className="rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-500"
              />
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="WhatsApp / Phone"
                className="rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-500"
              />
            </div>
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full rounded-xl bg-white/70 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3.5 py-2.5 text-sm text-black"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={busy}
              className="btn-gold w-full py-3 rounded-full text-xs  cursor-pointer inline-flex items-center justify-center gap-2"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm Registration
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ===== 4. Live Search Events & News Modal ===== */
export function SearchModal({ open, events, news, onClose, onSelectEvent }) {
  const [query, setQuery] = useState('');
  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matchedEvents = q
    ? events.filter((e) =>
        `${e.title} ${e.summary} ${e.category} ${e.location}`.toLowerCase().includes(q)
      )
    : events;
  const matchedNews = q
    ? news.filter((n) => `${n.title} ${n.summary} ${n.category}`.toLowerCase().includes(q))
    : news;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-24 bg-black/20 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel rounded-3xl w-full max-w-2xl p-6 relative  max-h-[75vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 pb-4 border-b border-black/10">
          <Search className="w-5 h-5 text-[#8A5A00] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, seminars, workshops, and news..."
            className="w-full bg-transparent text-black text-sm placeholder:text-neutral-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/60  flex items-center justify-center text-black cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <h4 className="font-display text-[11px] font-bold  tracking-widest text-[#8A5A00] mb-2.5">
              Events &amp; Seminars ({matchedEvents.length})
            </h4>
            {matchedEvents.length === 0 ? (
              <p className="text-xs text-neutral-800">No matching events found.</p>
            ) : (
              <div className="space-y-2">
                {matchedEvents.map((evt) => (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectEvent(evt);
                    }}
                    className="w-full text-left rounded-2xl bg-white/60  border border-black/10 p-3.5 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-black">{evt.title}</span>
                      <span className="text-[10px] font-display px-2 py-0.5 rounded-full bg-[#F2A900]/20 text-[#8A5A00]">
                        {evt.category}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-800 mt-1 line-clamp-1">{evt.summary}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="font-display text-[11px] font-bold  tracking-widest text-neutral-800 mb-2.5">
              News &amp; Announcements ({matchedNews.length})
            </h4>
            {matchedNews.length === 0 ? (
              <p className="text-xs text-neutral-800">No matching news found.</p>
            ) : (
              <div className="space-y-2">
                {matchedNews.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-2xl bg-white/60 border border-black/10 p-3.5"
                  >
                    <div className="text-xs font-display font-bold text-black">{n.title}</div>
                    <p className="text-xs text-neutral-800 mt-1">{n.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== 5. Member Account Portal Modal ===== */
export function MemberPortalModal({ open, user, onClose, onLogout, onOpenJoin }) {
  const [details, setDetails] = useState(null);

  useEffect(() => {
    if (open && user) {
      api.me().then(setDetails).catch(() => {});
    }
  }, [open, user]);

  if (!open || !user) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel rounded-3xl w-full max-w-lg max-h-[88vh] overflow-y-auto p-6 sm:p-8 relative "
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/60  flex items-center justify-center text-black cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="font-display text-2xl font-extrabold text-black">{user.fullName}</h3>
        <p className="text-xs text-neutral-800 mb-4">
          {user.email} • {user.regNo || 'No Reg No'} • {user.department || 'UET Mardan'}
        </p>

        <div
          className={`rounded-2xl p-4 mb-5 border flex items-start gap-3 ${
            user.status === 'approved'
              ? 'bg-emerald-500/12 border-emerald-400/40 text-emerald-800'
              : user.status === 'rejected'
                ? 'bg-rose-500/12 border-rose-400/40 text-rose-800'
                : 'bg-amber-500/12 border-amber-400/40 text-amber-800'
          }`}
        >
          {user.status === 'approved' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
          )}
          <div className="text-xs leading-relaxed">
            <strong className="font-display  tracking-wider block mb-0.5">
              Account Status: {user.status || 'pending'}
            </strong>
            {user.status === 'approved'
              ? 'Your student account is approved by Admin! Welcome to Entrepreneurship Society, UET Mardan.'
              : user.status === 'rejected'
                ? 'Your request was declined. Please contact the society on WhatsApp or Gmail.'
                : 'Your registration is saved in our database and waiting for Admin approval.'}
          </div>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <h4 className="font-display  tracking-wider text-[#8A5A00] mb-2">
              Membership Applications ({details?.myMemberships?.length || 0})
            </h4>
            {details?.myMemberships?.length ? (
              details.myMemberships.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl bg-white/60 border border-black/10 p-3 mb-2 flex justify-between items-center"
                >
                  <span>{m.interest_track} Track</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/60  font-display text-[10px]">
                    {m.status}
                  </span>
                </div>
              ))
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenJoin();
                }}
                className="text-neutral-800 underline cursor-pointer"
              >
                Submit a Membership Application →
              </button>
            )}
          </div>

          <div>
            <h4 className="font-display  tracking-wider text-neutral-800 mb-2">
              My Registered Events ({details?.myEvents?.length || 0})
            </h4>
            {details?.myEvents?.length ? (
              details.myEvents.map((ev) => (
                <div key={ev.id} className="rounded-xl bg-white/60 border border-black/10 p-3 mb-2">
                  <div className="font-semibold text-black">{ev.event_title}</div>
                  <div className="text-neutral-800">{ev.event_date}</div>
                </div>
              ))
            ) : (
              <p className="text-neutral-800">No event RSVPs yet.</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setStoredToken('');
            onLogout();
            onClose();
          }}
          className="mt-6 w-full btn-glass py-2.5 rounded-full text-xs font-display font-bold  tracking-wider text-rose-800 inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );
}
