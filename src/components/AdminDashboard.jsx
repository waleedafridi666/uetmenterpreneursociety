import { useState, useEffect, useCallback } from 'react';
import {
  X,
  Bell,
  Users,
  CalendarPlus,
  Image as ImageIcon,
  MessageSquare,
  Mail,
  Settings,
  Check,
  Trash2,
  Upload,
  LogOut,
  Plus,
  Loader2,
  Newspaper,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { api, readFileAsDataUrl, setStoredToken } from '../lib/api.js';

const TABS = [
  { id: 'notifications', label: 'Inbox', icon: Bell },
  { id: 'users', label: 'Accounts & Approvals', icon: Users },
  { id: 'memberships', label: 'Memberships', icon: ShieldCheck },
  { id: 'events', label: 'Events & Seminars', icon: CalendarPlus },
  { id: 'team', label: 'Team Photos', icon: Upload },
  { id: 'content', label: 'Gallery / News / FAQ', icon: Newspaper },
  { id: 'messages', label: 'Messages & Subs', icon: MessageSquare },
  { id: 'settings', label: 'Edit Website & Links', icon: Settings },
];

export default function AdminDashboard({ open, onClose, onLogout, onDataChanged }) {
  const [tab, setTab] = useState('notifications');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Forms
  const [settingsDraft, setSettingsDraft] = useState({});
  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'SEMINAR',
    event_date: '',
    event_time: '',
    location: 'Main Auditorium, UET Mardan',
    seats_label: 'Open Registration',
    summary: '',
    image_url: '/images/pillar-build.jpg',
  });
  const [newsForm, setNewsForm] = useState({
    category: 'ANNOUNCEMENT',
    publish_date: '',
    title: '',
    summary: '',
  });
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'EVENT PHOTO',
    caption: '',
    image_url: '/images/hero-bg.jpg',
  });
  const [faqForm, setFaqForm] = useState({ question: '', answer: '' });
  const [testimonialForm, setTestimonialForm] = useState({
    quote: '',
    author_name: '',
    department: '',
  });
  const [newTeamForm, setNewTeamForm] = useState({
    name: '',
    role: '',
    department: 'UET Mardan',
    division: 'Executive',
    bio: '',
  });
  const [uploadingKey, setUploadingKey] = useState('');

  const flash = (text, type = 'success') => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback({ text: '', type: '' }), 3500);
  };

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.adminOverview();
      setData(res);
      setSettingsDraft(res.settings || {});
    } catch (err) {
      flash(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) loadOverview();
  }, [open, loadOverview]);

  if (!open) return null;

  const unreadCount = data?.notifications?.filter((n) => !n.is_read).length || 0;
  const pendingUsersCount =
    data?.users?.filter((u) => u.role === 'member' && u.status === 'pending').length || 0;
  const pendingMembersCount =
    data?.memberships?.filter((m) => m.status === 'pending').length || 0;

  const refreshAll = async () => {
    await loadOverview();
    onDataChanged?.();
  };

  const handleImageUpload = async (file, key, onUploaded) => {
    if (!file) return;
    setUploadingKey(key);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await api.uploadImage(dataUrl);
      await onUploaded(res.url);
      flash('Image uploaded successfully!');
      await refreshAll();
    } catch (err) {
      flash(err.message, 'error');
    } finally {
      setUploadingKey('');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.updateSettings(settingsDraft);
      flash('Live website content & links updated!');
      await refreshAll();
    } catch (err) {
      flash(err.message, 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white/70 backdrop-blur-xl flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-black/10 bg-white/70">
        <div>
          <div className="text-[10px] font-display   text-[#8A5A00]">
            Home &gt; Admin Panel
          </div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-black">
            Entrepreneurship Society — Admin Command Center
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refreshAll}
            className="btn-glass px-3.5 py-2 rounded-full text-xs font-display font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setStoredToken('');
              onLogout();
              onClose();
            }}
            className="btn-glass px-3.5 py-2 rounded-full text-xs font-display font-semibold text-rose-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin panel"
            className="w-9 h-9 rounded-full bg-white/60  flex items-center justify-center text-black cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback.text && (
        <div
          className={`px-6 py-2.5 text-xs font-display font-semibold tracking-wider text-center ${
            feedback.type === 'error'
              ? 'bg-rose-500/25 text-rose-800 border-b border-rose-400/40'
              : 'bg-emerald-500/20 text-emerald-800 border-b border-emerald-400/40'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto px-4 sm:px-6 py-3 border-b border-black/10 bg-white/70">
        {TABS.map((t) => {
          const Icon = t.icon;
          const badge =
            t.id === 'notifications'
              ? unreadCount
              : t.id === 'users'
                ? pendingUsersCount
                : t.id === 'memberships'
                  ? pendingMembersCount
                  : 0;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full font-display text-[11px] font-bold tracking-wider  cursor-pointer transition-colors ${
                tab === t.id
                  ? 'bg-[#F2A900] text-black'
                  : 'bg-white/60 text-neutral-800  '
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
              {badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px]">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
        {loading && !data ? (
          <div className="py-20 text-center text-neutral-800 flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#8A5A00]" />
            Loading database records...
          </div>
        ) : !data ? null : (
          <>
            {/* INBOX / NOTIFICATIONS */}
            {tab === 'notifications' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-bold text-black">
                    Live Activity Inbox ({data.notifications.length})
                  </h3>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.markNotificationsRead();
                      flash('Marked all notifications read.');
                      await refreshAll();
                    }}
                    className="btn-glass px-4 py-2 rounded-full text-xs text-black cursor-pointer"
                  >
                    Mark All Read
                  </button>
                </div>
                {data.notifications.length === 0 ? (
                  <p className="text-sm text-neutral-800">No interactions logged yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-2xl border p-4 ${
                          n.is_read
                            ? 'bg-white/60 border-black/10'
                            : 'bg-[#F2A900]/10 border-[#F2A900]/45'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <span className="font-display text-xs font-bold text-[#8A5A00]  tracking-wider">
                            {n.type} • {n.title}
                          </span>
                          <div className="flex items-center gap-2 text-[11px] text-neutral-800">
                            <span>{n.created_at}</span>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.deleteNotification(n.id);
                                await refreshAll();
                              }}
                              className="text-rose-800  cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <pre className="text-xs text-neutral-800 whitespace-pre-wrap font-sans leading-relaxed">
                          {n.body}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ACCOUNTS & APPROVALS */}
            {tab === 'users' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-black">
                  Registered User Accounts ({data.users.length})
                </h3>
                <div className="overflow-x-auto rounded-2xl border border-black/10">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/60 font-display  tracking-wider text-neutral-800">
                      <tr>
                        <th className="p-3">Name / User</th>
                        <th className="p-3">Gmail</th>
                        <th className="p-3">Reg No / Dept</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {data.users.map((u) => (
                        <tr key={u.id} className="">
                          <td className="p-3">
                            <div className="font-bold text-black">{u.fullName}</div>
                            <div className="text-neutral-800">@{u.username}</div>
                          </td>
                          <td className="p-3 text-neutral-800">{u.email}</td>
                          <td className="p-3 text-neutral-800">
                            {u.regNo || '-'} • {u.department || '-'}
                          </td>
                          <td className="p-3">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-display font-bold  ${
                                u.role === 'admin'
                                  ? 'bg-sky-500/25 text-neutral-800'
                                  : u.status === 'approved'
                                    ? 'bg-emerald-500/25 text-emerald-800'
                                    : u.status === 'rejected'
                                      ? 'bg-rose-500/25 text-rose-800'
                                      : 'bg-amber-500/25 text-amber-800'
                              }`}
                            >
                              {u.role === 'admin' ? 'ADMIN' : u.status}
                            </span>
                          </td>
                          <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                            {u.role !== 'admin' && (
                              <>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await api.updateUserStatus(u.id, 'approved');
                                    flash(`Approved ${u.fullName}`);
                                    await refreshAll();
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-500/25  text-emerald-800 cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await api.updateUserStatus(u.id, 'rejected');
                                    flash(`Rejected ${u.fullName}`);
                                    await refreshAll();
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-amber-500/25  text-amber-800 cursor-pointer"
                                >
                                  Reject
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await api.deleteUser(u.id);
                                    flash(`Removed ${u.fullName}`);
                                    await refreshAll();
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-rose-500/25  text-rose-800 cursor-pointer"
                                >
                                  Remove
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MEMBERSHIP APPLICATIONS */}
            {tab === 'memberships' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-black">
                  Membership Applications ({data.memberships.length})
                </h3>
                {data.memberships.length === 0 ? (
                  <p className="text-sm text-neutral-800">No membership applications yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.memberships.map((m) => (
                      <div key={m.id} className="rounded-2xl border border-black/10 bg-white/60 p-4 space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <div className="font-display font-bold text-black">{m.full_name}</div>
                            <div className="text-xs text-neutral-800">
                              {m.reg_no} • {m.department}
                            </div>
                            <div className="text-xs text-[#8A5A00]">
                              {m.email} {m.phone ? `• ${m.phone}` : ''}
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-white/60 text-[10px] font-display  font-bold">
                            {m.status}
                          </span>
                        </div>
                        {m.motivation && (
                          <p className="text-xs text-neutral-800 bg-black/25 p-2.5 rounded-xl">
                            {m.motivation}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-2 pt-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await api.updateMembershipStatus(m.id, 'approved');
                              flash(`Approved ${m.full_name}`);
                              await refreshAll();
                            }}
                            className="px-3 py-1.5 rounded-full bg-emerald-500/25 text-emerald-800 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.updateMembershipStatus(m.id, 'rejected');
                              flash(`Rejected ${m.full_name}`);
                              await refreshAll();
                            }}
                            className="px-3 py-1.5 rounded-full bg-amber-500/25 text-amber-800 text-xs font-semibold cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteMembership(m.id);
                              flash('Deleted application.');
                              await refreshAll();
                            }}
                            className="px-3 py-1.5 rounded-full bg-rose-500/25 text-rose-800 text-xs font-semibold cursor-pointer ml-auto"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* EVENTS & SEMINARS SCHEDULER */}
            {tab === 'events' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await api.createEvent(eventForm);
                      setEventForm({
                        title: '',
                        category: 'SEMINAR',
                        event_date: '',
                        event_time: '',
                        location: 'Main Auditorium, UET Mardan',
                        seats_label: 'Open Registration',
                        summary: '',
                        image_url: '/images/pillar-build.jpg',
                      });
                      flash('Event / Seminar scheduled!');
                      await refreshAll();
                    } catch (err) {
                      flash(err.message, 'error');
                    }
                  }}
                  className="glass-panel rounded-3xl p-5 space-y-3"
                >
                  <h3 className="font-display text-base font-bold text-[#8A5A00]">
                    Schedule New Event / Seminar
                  </h3>
                  <input
                    required
                    value={eventForm.title}
                    onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                    placeholder="Event or Seminar Title *"
                    className="w-full rounded-xl bg-white/60 border border-black/10 px-3.5 py-2.5 text-sm text-black"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={eventForm.category}
                      onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                      className="rounded-xl bg-white/70 border border-black/10 px-3 py-2.5 text-sm text-black"
                    >
                      <option value="SEMINAR">SEMINAR</option>
                      <option value="WORKSHOP">WORKSHOP</option>
                      <option value="COMPETITION">COMPETITION</option>
                      <option value="ORIENTATION">ORIENTATION</option>
                      <option value="BUSINESS EXPO">BUSINESS EXPO</option>
                    </select>
                    <input
                      required
                      value={eventForm.event_date}
                      onChange={(e) => setEventForm({ ...eventForm, event_date: e.target.value })}
                      placeholder="Date (e.g. Jan 20, 2027) *"
                      className="rounded-xl bg-white/60 border border-black/10 px-3 py-2.5 text-sm text-black"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      value={eventForm.event_time}
                      onChange={(e) => setEventForm({ ...eventForm, event_time: e.target.value })}
                      placeholder="Time (e.g. 2:00 PM)"
                      className="rounded-xl bg-white/60 border border-black/10 px-3 py-2.5 text-sm text-black"
                    />
                    <input
                      value={eventForm.location}
                      onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                      placeholder="Venue"
                      className="rounded-xl bg-white/60 border border-black/10 px-3 py-2.5 text-sm text-black"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={eventForm.summary}
                    onChange={(e) => setEventForm({ ...eventForm, summary: e.target.value })}
                    placeholder="Event description *"
                    className="w-full rounded-xl bg-white/60 border border-black/10 px-3.5 py-2.5 text-sm text-black"
                  />
                  <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#F2A900]/50 py-2.5 text-xs text-[#8A5A00] cursor-pointer ">
                    <Upload className="w-4 h-4" />
                    {uploadingKey === 'new-event' ? 'Uploading...' : 'Upload Banner Photo (Optional)'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], 'new-event', (url) =>
                          setEventForm((f) => ({ ...f, image_url: url }))
                        )
                      }
                    />
                  </label>
                  <button type="submit" className="btn-gold w-full py-3 rounded-full text-xs  cursor-pointer">
                    <Plus className="w-4 h-4 inline mr-1" /> Publish Event / Seminar
                  </button>
                </form>

                <div className="space-y-3">
                  <h3 className="font-display text-base font-bold text-black">
                    Scheduled Events ({data.events.length})
                  </h3>
                  {data.events.map((ev) => (
                    <div key={ev.id} className="rounded-2xl border border-black/10 bg-white/60 p-3.5 flex gap-3 items-center">
                      <img
                        src={ev.image_url || '/images/pillar-build.jpg'}
                        alt={ev.title}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-display text-sm font-bold text-black truncate">
                          {ev.title}
                        </div>
                        <div className="text-xs text-[#8A5A00]">
                          {ev.category} • {ev.event_date}
                        </div>
                        <div className="text-[11px] text-neutral-800 truncate">{ev.location}</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteEvent(ev.id);
                          flash('Event removed.');
                          await refreshAll();
                        }}
                        className="p-2 rounded-xl bg-rose-500/20 text-rose-800 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <div className="pt-4 border-t border-black/10">
                    <h4 className="font-display text-xs font-bold  text-neutral-800 mb-2">
                      Event RSVPs ({data.eventRegistrations.length})
                    </h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {data.eventRegistrations.map((r) => (
                        <div key={r.id} className="rounded-xl bg-white/60 p-2.5 text-xs flex justify-between items-center">
                          <div>
                            <strong className="text-black">{r.full_name}</strong> ({r.reg_no}) —{' '}
                            <span className="text-neutral-800">{r.event_title}</span>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteRegistration(r.id);
                              await refreshAll();
                            }}
                            className="text-rose-800 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TEAM PHOTO UPLOADS & MANAGEMENT */}
            {tab === 'team' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.team.map((m) => (
                    <div key={m.id} className="glass-panel rounded-2xl p-4 space-y-3">
                      <div className="flex items-center gap-3">
                        {m.avatar_url ? (
                          <img
                            src={m.avatar_url}
                            alt={m.name}
                            className="w-14 h-14 rounded-full object-cover object-top border-2 border-black/10"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-sky-500/25 border-2 border-black/10 flex items-center justify-center font-display font-bold text-black">
                            {m.initials}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="font-display font-bold text-black truncate">{m.name}</div>
                          <div className="text-xs text-[#8A5A00] truncate">{m.role}</div>
                          <div className="text-[11px] text-neutral-800">{m.division}</div>
                        </div>
                      </div>

                      <label className="w-full flex items-center justify-center gap-2 rounded-xl bg-sky-500/15  border border-black/10 py-2 text-xs text-neutral-800 cursor-pointer font-display font-semibold">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingKey === `team-${m.id}` ? 'Uploading...' : 'Upload Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(e.target.files?.[0], `team-${m.id}`, (url) =>
                              api.updateTeamMember(m.id, { avatar_url: url })
                            )
                          }
                        />
                      </label>

                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteTeamMember(m.id);
                          flash(`Removed ${m.name}`);
                          await refreshAll();
                        }}
                        className="w-full py-1.5 rounded-xl bg-rose-500/15  text-rose-800 text-[11px] cursor-pointer"
                      >
                        Remove Member
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add new team member */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.createTeamMember(newTeamForm);
                    setNewTeamForm({ name: '', role: '', department: 'UET Mardan', division: 'Executive', bio: '' });
                    flash('Team member added!');
                    await refreshAll();
                  }}
                  className="glass-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                >
                  <input
                    required
                    value={newTeamForm.name}
                    onChange={(e) => setNewTeamForm({ ...newTeamForm, name: e.target.value })}
                    placeholder="New Member Name"
                    className="rounded-xl bg-white/60 border border-black/10 px-3 py-2.5 text-sm text-black"
                  />
                  <input
                    required
                    value={newTeamForm.role}
                    onChange={(e) => setNewTeamForm({ ...newTeamForm, role: e.target.value })}
                    placeholder="Role / Title"
                    className="rounded-xl bg-white/60 border border-black/10 px-3 py-2.5 text-sm text-black"
                  />
                  <select
                    value={newTeamForm.division}
                    onChange={(e) => setNewTeamForm({ ...newTeamForm, division: e.target.value })}
                    className="rounded-xl bg-white/70 border border-black/10 px-3 py-2.5 text-sm text-black"
                  >
                    <option value="Executive">Executive</option>
                    <option value="Operations">Operations</option>
                    <option value="Creative & Media">Creative &amp; Media</option>
                  </select>
                  <button type="submit" className="btn-gold py-2.5 rounded-full text-xs  cursor-pointer">
                    + Add Team Member
                  </button>
                </form>
              </div>
            )}

            {/* GALLERY, NEWS, TESTIMONIALS & FAQ */}
            {tab === 'content' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gallery */}
                <div className="glass-panel rounded-2xl p-5 space-y-3">
                  <h3 className="font-display text-base font-bold text-[#8A5A00] flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" /> Add Gallery / Project Photo
                  </h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await api.createGalleryItem(galleryForm);
                      setGalleryForm({ title: '', category: 'EVENT PHOTO', caption: '', image_url: '/images/hero-bg.jpg' });
                      flash('Gallery item added!');
                      await refreshAll();
                    }}
                    className="space-y-2.5"
                  >
                    <input
                      required
                      value={galleryForm.title}
                      onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                      placeholder="Photo / Project Title"
                      className="w-full rounded-xl bg-white/60 border border-black/10 px-3 py-2 text-sm text-black"
                    />
                    <input
                      required
                      value={galleryForm.caption}
                      onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                      placeholder="One-line caption / description"
                      className="w-full rounded-xl bg-white/60 border border-black/10 px-3 py-2 text-sm text-black"
                    />
                    <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-black/10 py-2 text-xs text-neutral-800 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingKey === 'gallery' ? 'Uploading...' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], 'gallery', (url) =>
                            setGalleryForm((g) => ({ ...g, image_url: url }))
                          )
                        }
                      />
                    </label>
                    <button type="submit" className="btn-gold w-full py-2.5 rounded-full text-xs  cursor-pointer">
                      Add to Gallery
                    </button>
                  </form>
                  <div className="space-y-2 pt-2">
                    {data.gallery.map((g) => (
                      <div key={g.id} className="flex items-center gap-2 bg-white/60 p-2 rounded-xl text-xs">
                        <img src={g.image_url} alt={g.title} className="w-10 h-10 rounded-lg object-cover" />
                        <span className="flex-1 truncate text-black">{g.title}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteGalleryItem(g.id);
                            await refreshAll();
                          }}
                          className="text-rose-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* News & Announcements */}
                <div className="glass-panel rounded-2xl p-5 space-y-3">
                  <h3 className="font-display text-base font-bold text-neutral-800">
                    Blog &amp; News Posts
                  </h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await api.createNews(newsForm);
                      setNewsForm({ category: 'ANNOUNCEMENT', publish_date: '', title: '', summary: '' });
                      flash('News item published!');
                      await refreshAll();
                    }}
                    className="space-y-2.5"
                  >
                    <input
                      required
                      value={newsForm.title}
                      onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                      placeholder="Headline"
                      className="w-full rounded-xl bg-white/60 border border-black/10 px-3 py-2 text-sm text-black"
                    />
                    <input
                      value={newsForm.publish_date}
                      onChange={(e) => setNewsForm({ ...newsForm, publish_date: e.target.value })}
                      placeholder="Date label"
                      className="w-full rounded-xl bg-white/60 border border-black/10 px-3 py-2 text-sm text-black"
                    />
                    <textarea
                      required
                      rows={2}
                      value={newsForm.summary}
                      onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
                      placeholder="Short summary"
                      className="w-full rounded-xl bg-white/60 border border-black/10 px-3 py-2 text-sm text-black"
                    />
                    <button type="submit" className="btn-gold w-full py-2.5 rounded-full text-xs  cursor-pointer">
                      Publish News
                    </button>
                  </form>
                  <div className="space-y-2 pt-2">
                    {data.news.map((n) => (
                      <div key={n.id} className="flex justify-between items-center bg-white/60 p-2.5 rounded-xl text-xs">
                        <span className="truncate text-black">{n.title}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteNews(n.id);
                            await refreshAll();
                          }}
                          className="text-rose-800 cursor-pointer ml-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Testimonials */}
                <div className="glass-panel rounded-2xl p-5 space-y-3">
                  <h3 className="font-display text-base font-bold text-[#8A5A00]">
                    Testimonials (Real Quotes Only)
                  </h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await api.createTestimonial(testimonialForm);
                      setTestimonialForm({ quote: '', author_name: '', department: '' });
                      flash('Testimonial added!');
                      await refreshAll();
                    }}
                    className="space-y-2"
                  >
                    <input
                      required
                      value={testimonialForm.quote}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
                      placeholder="Member quote"
                      className="w-full rounded-xl bg-white/60 border border-black/10 px-3 py-2 text-sm text-black"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        value={testimonialForm.author_name}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, author_name: e.target.value })}
                        placeholder="Member Name"
                        className="rounded-xl bg-white/60 border border-black/10 px-3 py-2 text-sm text-black"
                      />
                      <input
                        required
                        value={testimonialForm.department}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, department: e.target.value })}
                        placeholder="Department"
                        className="rounded-xl bg-white/60 border border-black/10 px-3 py-2 text-sm text-black"
                      />
                    </div>
                    <button type="submit" className="btn-gold w-full py-2 rounded-full text-xs  cursor-pointer">
                      Add Quote
                    </button>
                  </form>
                  {data.testimonials.map((t) => (
                    <div key={t.id} className="flex justify-between items-center bg-white/60 p-2 rounded-xl text-xs">
                      <span className="truncate text-neutral-800">&ldquo;{t.quote}&rdquo; — {t.author_name}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteTestimonial(t.id);
                          await refreshAll();
                        }}
                        className="text-rose-800 cursor-pointer ml-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* FAQs */}
                <div className="glass-panel rounded-2xl p-5 space-y-3">
                  <h3 className="font-display text-base font-bold text-neutral-800">FAQ Manager</h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await api.createFaq(faqForm);
                      setFaqForm({ question: '', answer: '' });
                      flash('FAQ added!');
                      await refreshAll();
                    }}
                    className="space-y-2"
                  >
                    <input
                      required
                      value={faqForm.question}
                      onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                      placeholder="Question"
                      className="w-full rounded-xl bg-white/60 border border-black/10 px-3 py-2 text-sm text-black"
                    />
                    <input
                      required
                      value={faqForm.answer}
                      onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                      placeholder="Answer"
                      className="w-full rounded-xl bg-white/60 border border-black/10 px-3 py-2 text-sm text-black"
                    />
                    <button type="submit" className="btn-gold w-full py-2 rounded-full text-xs  cursor-pointer">
                      Add FAQ
                    </button>
                  </form>
                  {data.faqs.map((f) => (
                    <div key={f.id} className="flex justify-between items-center bg-white/60 p-2 rounded-xl text-xs">
                      <span className="truncate text-black">{f.question}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteFaq(f.id);
                          await refreshAll();
                        }}
                        className="text-rose-800 cursor-pointer ml-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CONTACT MESSAGES & NEWSLETTER SUBSCRIBERS */}
            {tab === 'messages' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="font-display text-base font-bold text-black">
                    Contact Form Messages ({data.contacts.length})
                  </h3>
                  {data.contacts.map((c) => (
                    <div key={c.id} className="glass-panel rounded-2xl p-4 space-y-1.5 text-xs">
                      <div className="flex justify-between items-start">
                        <div>
                          <strong className="text-black">{c.full_name}</strong>
                          <div className="text-[#8A5A00]">
                            {c.email} {c.phone ? `• ${c.phone}` : ''}
                          </div>
                          <div className="text-neutral-800">
                            {c.reg_no} • {c.department}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteContact(c.id);
                            await refreshAll();
                          }}
                          className="text-rose-800 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-neutral-800 pt-1">{c.message}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <h3 className="font-display text-base font-bold text-black flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#8A5A00]" /> Newsletter Subscribers ({data.newsletter.length})
                  </h3>
                  <div className="space-y-2">
                    {data.newsletter.map((s) => (
                      <div key={s.id} className="glass-panel rounded-xl px-4 py-2.5 flex justify-between items-center text-xs">
                        <span className="text-black">{s.email}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteNewsletter(s.id);
                            await refreshAll();
                          }}
                          className="text-rose-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* LIVE FRONTEND EDITOR & LINKS */}
            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="glass-panel rounded-3xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-black">
                      Edit Frontend Data, Stats &amp; Social Links
                    </h3>
                    <p className="text-xs text-neutral-800">
                      Every change here updates the live website immediately and persists in SQLite.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-500/20 border border-black/10 text-xs text-neutral-800 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingKey === 'hero' ? 'Uploading...' : 'Upload Hero Event Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], 'hero', (url) =>
                          setSettingsDraft((s) => ({ ...s, hero_image_url: url }))
                        )
                      }
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {[
                    ['hero_line1', 'Hero Headline Line 1'],
                    ['hero_line2', 'Hero Headline Line 2'],
                    ['hero_line3', 'Hero Highlight Word (Gold)'],
                    ['members_count', 'Stats: Members'],
                    ['events_count', 'Stats: Events Held'],
                    ['ideas_count', 'Stats: Startup Ideas Pitched'],
                    ['mentors_count', 'Stats: Mentors'],
                    ['partners', 'Social Proof: Partners'],
                    ['membership_fee', 'Membership Fee Label'],
                    ['contact_email', 'Society Gmail'],
                    ['contact_phone', 'Phone / WhatsApp Display'],
                    ['whatsapp_number', 'WhatsApp Number (923...)'],
                    ['tiktok_url', 'TikTok Link URL'],
                    ['instagram_url', 'Instagram Link URL'],
                    ['linkedin_url', 'LinkedIn Link URL'],
                    ['popup_text', 'Welcome Popup Text'],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <label className="block font-display  tracking-wider text-neutral-800 mb-1">
                        {label}
                      </label>
                      <input
                        value={settingsDraft[key] ?? ''}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({ ...s, [key]: e.target.value }))
                        }
                        className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3 py-2.5 text-sm text-black"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {[
                    ['about_text', 'About Us Paragraph'],
                    ['mission_text', 'Mission Statement'],
                    ['vision_text', 'Vision Statement'],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <label className="block font-display  tracking-wider text-neutral-800 mb-1">
                        {label}
                      </label>
                      <textarea
                        rows={3}
                        value={settingsDraft[key] ?? ''}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({ ...s, [key]: e.target.value }))
                        }
                        className="w-full rounded-xl bg-white/60 border border-black/10 focus:border-[#FBBF24] focus:outline-none px-3 py-2 text-sm text-black"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  className="btn-gold px-8 py-3.5 rounded-full text-xs  cursor-pointer"
                >
                  Save All Website Changes
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
