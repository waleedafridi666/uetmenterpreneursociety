import { useState, useEffect, useCallback } from 'react';
import { ArrowUp, X, CalendarDays, ArrowRight, Sparkles } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import HomeSections from './components/HomeSections.jsx';
import TeamView from './components/TeamView.jsx';
import AuthModal from './components/AuthModal.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import {
  JoinModal,
  PillarModal,
  EventModal,
  SearchModal,
  MemberPortalModal,
} from './components/ActionModals.jsx';
import { api, getStoredToken, setStoredToken } from './lib/api.js';
import { FALLBACK_TEAM, FAQ_ITEMS } from './data/societyData.js';

const DEFAULT_SETTINGS = {
  hero_line1: 'Turn Your',
  hero_line2: 'Ideas Into',
  hero_line3: 'Ventures.',
  hero_subtitle:
    'A student community at UET Mardan where students learn to build, pitch and launch.',
  hero_image_url: '/images/hero-centerpiece.jpg',
  about_text:
    'The Entrepreneurship Society of UET Mardan helps students turn ideas into real projects and businesses. We bring together students from all departments to learn business skills, solve problems and work as teams.',
  mission_text:
    'To build an entrepreneurial mindset among students through training, mentoring and practice.',
  vision_text: 'A campus where students create jobs, not only look for them.',
  contact_address:
    'University of Engineering & Technology, Mardan, Khyber Pakhtunkhwa, Pakistan',
  contact_email: 'enterpreneurshipsocietyuetm@gmail.com',
  contact_phone: '0340 1090266',
  whatsapp_number: '923401090266',
  membership_fee: 'Free for UETM Students',
  membership_note: 'Includes workshops, events, seminars, and team networking.',
  tiktok_url: 'https://www.tiktok.com',
  instagram_url: 'https://www.instagram.com',
  linkedin_url: 'https://www.linkedin.com',
  popup_enabled: 'true',
  popup_text: 'Membership is open. Register today.',
};

export default function App() {
  const [activeView, setActiveView] = useState(() =>
    window.location.hash === '#team' ? 'team' : 'home'
  );
  const [activeSection, setActiveSection] = useState('home');
  const [user, setUser] = useState(null);

  // Dynamic DB state
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [events, setEvents] = useState([]);
  const [news, setNews] = useState([]);
  const [team, setTeam] = useState(FALLBACK_TEAM);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState(
    FAQ_ITEMS.map((f, i) => ({ id: i + 1, question: f.q, answer: f.a }))
  );
  const [counts, setCounts] = useState({ approvedUsers: 0, events: 0 });

  // Modals & drawers
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [joinOpen, setJoinOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [memberOpen, setMemberOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedPillar, setSelectedPillar] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Extras: Welcome popup & Back-to-top
  const [popupDismissed, setPopupDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('uetm_popup_closed') === '1';
    } catch {
      return false;
    }
  });
  const [showTopBtn, setShowTopBtn] = useState(false);

  const loadPublicData = useCallback(async () => {
    try {
      const data = await api.getPublicData();
      if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
      if (Array.isArray(data.events)) setEvents(data.events);
      if (Array.isArray(data.news)) setNews(data.news);
      if (Array.isArray(data.team) && data.team.length) setTeam(data.team);
      if (Array.isArray(data.gallery)) setGallery(data.gallery);
      if (Array.isArray(data.testimonials)) setTestimonials(data.testimonials);
      if (Array.isArray(data.faqs) && data.faqs.length) setFaqs(data.faqs);
      if (data.counts) setCounts(data.counts);
    } catch {
      // Keep graceful defaults if backend hasn't started yet
    }
  }, []);

  useEffect(() => {
    loadPublicData();
    if (getStoredToken()) {
      api
        .me()
        .then((res) => setUser(res.user))
        .catch(() => setStoredToken(''));
    }
  }, [loadPublicData]);

  // Sync hash navigation (#team)
  useEffect(() => {
    const onHash = () => {
      setActiveView(window.location.hash === '#team' ? 'team' : 'home');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Scroll listener for Back-to-top & active section
  useEffect(() => {
    const onScroll = () => {
      setShowTopBtn(window.scrollY > 420);
      if (activeView !== 'home') return;
      const ids = ['home', 'about', 'activities', 'events', 'gallery', 'contact'];
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) current = id;
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeView]);

  const handleNavigate = (item) => {
    if (item.isView && item.id === 'team') {
      setActiveView('team');
      window.location.hash = 'team';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActiveView('home');
    window.location.hash = item.id === 'home' ? '' : item.id;
    setTimeout(() => {
      const target = document.getElementById(item.id);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
  };

  const handleClosePopup = () => {
    setPopupDismissed(true);
    try {
      sessionStorage.setItem('uetm_popup_closed', '1');
    } catch {
      // ignore
    }
  };

  const handleTeamUpdated = (updatedMember) => {
    setTeam((prev) =>
      prev.map((m) => (m.id === updatedMember.id ? { ...m, ...updatedMember } : m))
    );
  };

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    loadPublicData();
    if (loggedInUser.role === 'admin') {
      setAdminOpen(true);
    }
  };

  const showPopup = settings.popup_enabled !== 'false' && !popupDismissed && !adminOpen;

  return (
    <div className="min-h-screen bg-white/70 text-black relative">
      <Navbar
        activeView={activeView}
        activeSection={activeSection}
        user={user}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenJoin={() => setJoinOpen(true)}
        onOpenAuth={() => setAuthModal({ open: true, mode: 'login' })}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenMemberPortal={() => setMemberOpen(true)}
        onOpenSidebar={() => setSidebarOpen(true)}
      />

      {activeView === 'team' ? (
        <TeamView
          team={team}
          onBack={() => handleNavigate({ id: 'home', href: '#home' })}
          onOpenJoin={() => setJoinOpen(true)}
          onTeamUpdated={handleTeamUpdated}
        />
      ) : (
        <HomeSections
          settings={settings}
          events={events}
          news={news}
          gallery={gallery}
          testimonials={testimonials}
          faqs={faqs}
          counts={counts}
          onOpenJoin={() => setJoinOpen(true)}
          onOpenTeam={() => handleNavigate({ id: 'team', isView: true })}
          onSelectPillar={setSelectedPillar}
          onSelectEvent={setSelectedEvent}
          onNavigate={handleNavigate}
        />
      )}

      {/* Collapsible Sidebar: Upcoming Events & Join Button */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex justify-end"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-full max-w-sm h-full bg-white/70 border-l border-black/10 backdrop-blur-2xl p-6 flex flex-col justify-between overflow-y-auto "
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-black/10">
                <div className="flex items-center gap-2 font-display text-sm font-extrabold  tracking-wider text-[#8A5A00]">
                  <CalendarDays className="w-4 h-4" />
                  Upcoming Events
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center text-black cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {events.length === 0 ? (
                  <p className="text-xs text-neutral-800">
                    No events scheduled yet. Admins can add events &amp; seminars from the Admin Panel.
                  </p>
                ) : (
                  events.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        setSidebarOpen(false);
                        setSelectedEvent(ev);
                      }}
                      className="w-full text-left rounded-2xl bg-white/60  border border-black/10 p-4 transition-colors cursor-pointer"
                    >
                      <span className="text-[10px] font-display font-bold  tracking-wider text-[#8A5A00]">
                        {ev.category} • {ev.event_date}
                      </span>
                      <div className="font-display text-sm font-bold text-black mt-1">
                        {ev.title}
                      </div>
                      <div className="text-xs text-neutral-800 mt-0.5">{ev.location}</div>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-black/10 space-y-3">
              <p className="text-xs text-neutral-800">
                Ready to build, pitch, and launch your ideas with a team at UET Mardan?
              </p>
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  setJoinOpen(true);
                }}
                className="btn-gold w-full py-3 rounded-full text-xs  cursor-pointer inline-flex items-center justify-center gap-2"
              >
                Join Society <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Welcome Popup: "Membership is open. Register today." */}
      {showPopup && (
        <div className="fixed bottom-4 left-4 z-40 max-w-xs glass-panel rounded-2xl p-4 border-[#F2A900]/45 shadow-2xl ">
          <button
            type="button"
            onClick={handleClosePopup}
            aria-label="Dismiss popup"
            className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-white/60  flex items-center justify-center text-neutral-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-start gap-3 pr-5">
            <div className="w-9 h-9 rounded-xl bg-[#F2A900]/20 border border-[#F2A900]/45 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#8A5A00]" />
            </div>
            <div>
              <p className="font-display text-xs font-extrabold text-black">
                {settings.popup_text || 'Membership is open. Register today.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  handleClosePopup();
                  setJoinOpen(true);
                }}
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-display font-bold  tracking-wider text-[#8A5A00]  cursor-pointer"
              >
                Register Now <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Back-to-top Button */}
      {showTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-4 right-4 z-40 btn-glass px-4 py-2.5 rounded-full text-xs font-display font-bold text-black inline-flex items-center gap-1.5 shadow-xl cursor-pointer"
        >
          <ArrowUp className="w-3.5 h-3.5 text-[#8A5A00]" />
          Top
        </button>
      )}

      {/* Modals & Portals */}
      <AuthModal
        open={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal({ ...authModal, open: false })}
        onAuthSuccess={handleAuthSuccess}
      />
      <JoinModal
        open={joinOpen}
        user={user}
        onClose={() => setJoinOpen(false)}
        onSubmitted={loadPublicData}
        onOpenAuth={(mode = 'register') => setAuthModal({ open: true, mode })}
      />
      <PillarModal
        pillar={selectedPillar}
        onClose={() => setSelectedPillar(null)}
        onJoin={() => setJoinOpen(true)}
      />
      <EventModal
        event={selectedEvent}
        user={user}
        onClose={() => setSelectedEvent(null)}
      />
      <SearchModal
        open={searchOpen}
        events={events}
        news={news}
        onClose={() => setSearchOpen(false)}
        onSelectEvent={setSelectedEvent}
      />
      <MemberPortalModal
        open={memberOpen}
        user={user}
        onClose={() => setMemberOpen(false)}
        onLogout={() => setUser(null)}
        onOpenJoin={() => setJoinOpen(true)}
      />
      <AdminDashboard
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        onLogout={() => setUser(null)}
        onDataChanged={loadPublicData}
      />
    </div>
  );
}
