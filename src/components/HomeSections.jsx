import { useState } from 'react';
import {
  Lightbulb,
  Cog,
  Rocket,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  BookOpen,
  Mic,
  Sparkles,
  Compass,
  Store,
  Users,
  CalendarDays,
  MapPin,
  ChevronDown,
  Mail,
  Phone,
  Quote,
  Award,
  Layers,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import LogoBadge from './LogoBadge.jsx';
import ForwardBanner from './ForwardBanner.jsx';
import {
  PILLARS,
  ACTIVITIES,
  HOW_IT_WORKS_STEPS,
  SHOWCASE_SLIDES,
  DEPARTMENTS,
} from '../data/societyData.js';
import { api } from '../lib/api.js';

const IconMap = {
  lightbulb: Lightbulb,
  cog: Cog,
  rocket: Rocket,
  book: BookOpen,
  mic: Mic,
  sparkles: Sparkles,
  compass: Compass,
  store: Store,
  users: Users,
};

export default function HomeSections({
  settings,
  events,
  news,
  gallery,
  testimonials,
  faqs,
  counts,
  onOpenJoin,
  onOpenTeam,
  onSelectPillar,
  onSelectEvent,
  onNavigate,
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [newsletterBusy, setNewsletterBusy] = useState(false);

  const [contactForm, setContactForm] = useState({
    fullName: '',
    regNo: '',
    department: DEPARTMENTS[0],
    email: '',
    phone: '',
    message: '',
  });
  const [contactBusy, setContactBusy] = useState(false);
  const [contactErr, setContactErr] = useState('');
  const [contactRes, setContactRes] = useState(null);

  const activeSlide = SHOWCASE_SLIDES[slideIdx];
  const email = settings.contact_email || 'enterpreneurshipsocietyuetm@gmail.com';
  const phone = settings.contact_phone || '0340 1090266';
  const waNum = (settings.whatsapp_number || '923401090266').replace(/\D/g, '') || '923401090266';

  const handleNewsletter = async (e) => {
    e.preventDefault();
    setNewsletterBusy(true);
    setNewsletterMsg('');
    try {
      const res = await api.subscribeNewsletter(newsletterEmail);
      setNewsletterMsg(res.message);
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterMsg(err.message);
    } finally {
      setNewsletterBusy(false);
    }
  };

  const handleContact = async (e) => {
    e.preventDefault();
    setContactBusy(true);
    setContactErr('');
    setContactRes(null);
    try {
      const res = await api.submitContact(contactForm);
      setContactRes(res);
      setContactForm({
        fullName: '',
        regNo: '',
        department: DEPARTMENTS[0],
        email: '',
        phone: '',
        message: '',
      });
    } catch (err) {
      setContactErr(err.message);
    } finally {
      setContactBusy(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F7F3EA] text-black">
      <div className="logo-bg" aria-hidden="true" />
      <main className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pt-28 pb-16 space-y-12 sm:space-y-14">
        {/* ================= HERO SECTION ================= */}
        <section
          id="home"
          className="scroll-mt-28 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[68vh]"
        >
          {/* Left Half-White Liquid Glass Card */}
          <div className="lg:col-span-6 glass-panel rounded-[28px] p-7 sm:p-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-900 text-white text-xs font-medium mb-5">
              <span>Innovate</span>
              <span className="text-[#8A5A00]">•</span>
              <span>Build</span>
              <span className="text-[#8A5A00]">•</span>
              <span>Grow</span>
            </div>

            <h1 className="font-display font-bold leading-[1.08] tracking-tight text-black text-[clamp(2.2rem,4.6vw,3.75rem)]">
              <span className="block">{settings.hero_line1 || 'Turn Your'}</span>
              <span className="block">{settings.hero_line2 || 'Ideas Into'}</span>
              <span className="block text-[#8A5A00]">
                {settings.hero_line3 || 'Ventures.'}
              </span>
            </h1>

            <p className="mt-4 text-neutral-800 text-base leading-relaxed max-w-lg">
              {settings.hero_subtitle ||
                'A student community at UET Mardan where students learn to build, pitch and launch.'}
            </p>

            {/* Clean 3-column mini highlights */}
            <div className="mt-6 rounded-2xl bg-white/55 border border-white/80 grid grid-cols-3 divide-x divide-[#0B1F44]/10 p-3.5">
              {[
                { icon: Lightbulb, title: 'Innovate', sub: 'Explore ideas' },
                { icon: Cog, title: 'Build', sub: 'Work in teams' },
                { icon: Rocket, title: 'Grow', sub: 'Pitch & launch' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex flex-col items-center text-center px-2">
                    <div className="w-8 h-8 rounded-full bg-neutral-900 text-white flex items-center justify-center mb-1.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-display text-xs font-semibold text-black">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-neutral-800">{item.sub}</span>
                  </div>
                );
              })}
            </div>

            {/* CTAs */}
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenJoin}
                className="btn-gold px-6 py-3 rounded-full text-sm cursor-pointer inline-flex items-center gap-2"
              >
                Become a Member
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#events"
                className="btn-glass px-6 py-3 rounded-full text-sm font-medium inline-flex items-center gap-2"
              >
                View Events
              </a>
            </div>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="w-full max-w-[460px] rounded-[28px] overflow-hidden border border-white/85 shadow-[0_20px_50px_rgba(11,31,68,0.14)] relative aspect-[4/5] bg-white/40">
              <img
                src={settings.hero_image_url || '/images/hero-centerpiece.jpg'}
                alt="Entrepreneurship Society UET Mardan"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 inset-x-4 glass-dark-overlay rounded-2xl p-3.5 flex items-center gap-3">
                <LogoBadge size="sm" />
                <div className="min-w-0">
                  <div className="font-display text-sm font-semibold text-black truncate">
                    Entrepreneurship Society
                  </div>
                  <div className="text-xs text-[#8A5A00]">
                    UET Mardan • Innovate • Build • Grow
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= SOCIAL PROOF STRIP ================= */}
        <section
          aria-label="Social Proof"
          className="glass-strip rounded-2xl px-6 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 lg:divide-x divide-[#0B1F44]/10"
        >
          {[
            { icon: Users, top: settings.members_count || `${counts.approvedUsers}+`, sub: 'Members' },
            { icon: CalendarDays, top: settings.events_count || `${counts.events}+`, sub: 'Events held' },
            { icon: Layers, top: 'All Departments', sub: 'UET Mardan' },
            { icon: Award, top: 'Partners', sub: settings.partners || 'Editable in Admin' },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                className={`flex items-center gap-3 justify-center sm:justify-start lg:justify-center ${
                  i > 0 ? 'pt-3 sm:pt-0 lg:pl-4' : ''
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-white/70 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-black" />
                </div>
                <div className="leading-tight min-w-0">
                  <div className="font-display text-sm font-semibold text-black truncate">
                    {item.top}
                  </div>
                  <div className="text-xs text-neutral-800 truncate">{item.sub}</div>
                </div>
              </div>
            );
          })}
        </section>

        {/* ================= ABOUT US + 3 PILLAR GLASS CARDS ================= */}
        <section id="about" className="scroll-mt-28 space-y-6">
          <div className="glass-panel rounded-[28px] p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-7 space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-medium">
                About us
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-black leading-tight">
                Building student entrepreneurs at UET Mardan
              </h2>
              <p className="text-sm sm:text-base text-neutral-800 leading-relaxed">
                {settings.about_text ||
                  'The Entrepreneurship Society of UET Mardan helps students turn ideas into real projects and businesses. We bring together students from all departments to learn business skills, solve problems and work as teams.'}
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <div className="rounded-2xl bg-white/60 border border-white/85 p-4">
                <div className="font-display text-xs font-bold text-[#8A5A00] mb-1">Mission</div>
                <p className="text-sm text-neutral-800 leading-relaxed">
                  {settings.mission_text ||
                    'To build an entrepreneurial mindset among students through training, mentoring and practice.'}
                </p>
              </div>
              <div className="rounded-2xl bg-white/60 border border-white/85 p-4">
                <div className="font-display text-xs font-bold text-black mb-1">Vision</div>
                <p className="text-sm text-neutral-800 leading-relaxed">
                  {settings.vision_text ||
                    'A campus where students create jobs, not only look for them.'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((pillar) => {
              const Icon = IconMap[pillar.icon] || Lightbulb;
              return (
                <div
                  key={pillar.id}
                  className="glass-panel  rounded-[24px] p-7 text-center flex flex-col items-center"
                >
                  <div className="relative mb-5">
                    <div className="w-28 h-28 rounded-full p-1 bg-white shadow-md border border-[#0B1F44]/10">
                      <img
                        src={pillar.image}
                        alt={pillar.title}
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                    <div className="w-9 h-9 rounded-full bg-neutral-900 text-white border-2 border-white shadow flex items-center justify-center absolute -bottom-1 -right-1">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-black">
                    {pillar.title.charAt(0) + pillar.title.slice(1).toLowerCase()}
                  </h3>
                  <p className="text-sm text-neutral-800 mt-2.5 leading-relaxed flex-1">
                    {pillar.shortDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectPillar(pillar)}
                    className="mt-5 px-4 py-2 rounded-full bg-neutral-900  text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    Learn more <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= HOW IT WORKS + CAROUSEL ================= */}
        <section id="activities" className="scroll-mt-28 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left How It Works Card */}
            <div className="lg:col-span-5 glass-panel rounded-[26px] p-7 flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#E59B00] text-black text-xs font-medium">
                  How it works
                </span>
                <h2 className="font-display text-2xl font-bold text-black mt-3">
                  Five simple steps
                </h2>
                <ul className="mt-5 space-y-3.5">
                  {HOW_IT_WORKS_STEPS.map((s) => (
                    <li key={s.step} className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-full bg-neutral-900 text-white font-display text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        {Number(s.step)}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-black">{s.title}</div>
                        <div className="text-xs text-neutral-800 mt-0.5">{s.desc}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={onOpenJoin}
                className="btn-gold mt-6 py-3 px-6 rounded-full text-sm cursor-pointer inline-flex items-center justify-center gap-2 w-full sm:w-fit"
              >
                Register Now <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right Image Showcase Carousel (white text cleanly on dark glass overlay) */}
            <div className="lg:col-span-7 rounded-[26px] overflow-hidden relative min-h-[360px] flex flex-col justify-end border border-white/85 shadow-[0_14px_38px_rgba(11,31,68,0.12)]">
              <img
                src="/images/showcase-trio.jpg"
                alt="UETM Entrepreneurship Society Programs"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-white/80 to-transparent" />

              <button
                type="button"
                aria-label="Previous slide"
                onClick={() =>
                  setSlideIdx((i) => (i - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length)
                }
                className="absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/60  backdrop-blur-md border border-white/40 flex items-center justify-center text-black cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setSlideIdx((i) => (i + 1) % SHOWCASE_SLIDES.length)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/60  backdrop-blur-md border border-white/40 flex items-center justify-center text-black cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="relative z-10 p-6 sm:p-8">
                <span className="inline-block px-3 py-1 rounded-full bg-white/60 backdrop-blur-md border border-black/10 text-xs font-medium text-black mb-2">
                  {activeSlide.badge}
                </span>
                <h3 className="font-display text-2xl font-bold text-black">
                  {activeSlide.title}
                </h3>
                <p className="text-sm text-black mt-1.5 max-w-lg">{activeSlide.desc}</p>
                <div className="flex flex-wrap gap-2 mt-3.5">
                  {activeSlide.tags.map((t) => (
                    <span
                      key={t}
                      className="px-3 py-1 rounded-full bg-white/60 border border-black/10 text-xs text-black"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-4">
                  {SHOWCASE_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setSlideIdx(idx)}
                      className={`h-1.5 rounded-full cursor-pointer transition-all ${
                        idx === slideIdx ? 'w-7 bg-[#FBBF24]' : 'w-2 bg-white/45'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 6 Features & Activities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ACTIVITIES.map((act) => {
              const Icon = IconMap[act.icon] || Sparkles;
              return (
                <div
                  key={act.id}
                  className="glass-panel  rounded-2xl p-5 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-black">
                      {act.title}
                    </h3>
                    <p className="text-sm text-neutral-800 mt-1 leading-relaxed">{act.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= STATS BAR ================= */}
        <section
          aria-label="Society Statistics"
          className="glass-strip rounded-2xl px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y-0 lg:divide-x divide-[#0B1F44]/10"
        >
          {[
            { label: 'Members', value: settings.members_count || String(counts.approvedUsers) },
            { label: 'Events held', value: settings.events_count || String(counts.events) },
            { label: 'Startup ideas pitched', value: settings.ideas_count || 'Edit in Admin' },
            { label: 'Mentors', value: settings.mentors_count || 'Edit in Admin' },
          ].map((stat, idx) => (
            <div key={stat.label} className={idx > 0 ? 'lg:pl-4' : ''}>
              <div className="font-display text-2xl sm:text-3xl font-bold text-black">
                {stat.value}
              </div>
              <div className="text-xs font-medium text-neutral-800 mt-1">{stat.label}</div>
            </div>
          ))}
        </section>

        {/* ================= EVENTS, SEMINARS & BLOG/NEWS ================= */}
        <section id="events" className="scroll-mt-28 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-medium mb-2">
                Events &amp; seminars
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-black">
                Upcoming events and news
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenTeam}
              className="btn-glass px-5 py-2.5 rounded-full text-sm font-medium cursor-pointer inline-flex items-center gap-2"
            >
              Meet our team <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {events.map((ev) => (
              <div
                key={ev.id}
                onClick={() => onSelectEvent(ev)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onSelectEvent(ev);
                }}
                className="glass-panel  rounded-[22px] overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="h-44 relative overflow-hidden">
                  <img
                    src={ev.image_url || '/images/pillar-build.jpg'}
                    alt={ev.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/70 text-black text-xs font-medium">
                    {ev.category}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex flex-wrap gap-3 text-xs text-neutral-800 mb-2">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5 text-[#8A5A00]" /> {ev.event_date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-black" /> {ev.location}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-black">
                    {ev.title}
                  </h3>
                  <p className="text-sm text-neutral-800 mt-2 leading-relaxed flex-1">
                    {ev.summary}
                  </p>
                  <div className="mt-4 pt-3 border-t border-[#0B1F44]/10 flex items-center justify-between text-xs font-semibold text-black">
                    <span>{ev.seats_label || 'Open Registration'}</span>
                    <span className="inline-flex items-center gap-1 text-[#8A5A00]">
                      Details &amp; RSVP <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {news.map((item) => (
              <div key={item.id} className="glass-panel rounded-2xl p-5 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#8A5A00]">{item.category}</span>
                  <span className="text-neutral-800">{item.publish_date}</span>
                </div>
                <h4 className="font-display text-base font-semibold text-black leading-snug">
                  {item.title}
                </h4>
                <p className="text-sm text-neutral-800 leading-relaxed">{item.summary}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ================= PORTFOLIO & GALLERY ================= */}
        <section id="gallery" className="scroll-mt-28 space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-medium mb-2">
              Portfolio &amp; gallery
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-black">
              Moments and student projects
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {gallery.map((g) => (
              <div key={g.id} className="glass-panel  rounded-2xl overflow-hidden">
                <div className="h-44 relative overflow-hidden">
                  <img
                    src={g.image_url || '/images/hero-bg.jpg'}
                    alt={g.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/70 text-black text-[11px] font-medium">
                    {g.category}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-display text-sm font-semibold text-black">{g.title}</h3>
                  <p className="text-xs text-neutral-800 mt-1 leading-relaxed">{g.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= MEMBERSHIP & TESTIMONIALS ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-panel rounded-[26px] p-7 flex flex-col justify-between">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#E59B00] text-black text-xs font-medium">
                Membership
              </span>
              <h3 className="font-display text-2xl font-bold text-black mt-3">
                {settings.membership_fee || 'Free for UETM Students'}
              </h3>
              <p className="text-sm text-neutral-800 mt-2">
                {settings.membership_note ||
                  'Includes workshops, events, seminars, and team networking.'}
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-neutral-800">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#8A5A00]" /> Workshops and practical seminars
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#8A5A00]" /> Pitch competitions and expos
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#8A5A00]" /> Team networking across departments
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={onOpenJoin}
              className="btn-gold mt-6 w-full py-3 rounded-full text-sm cursor-pointer"
            >
              Join Now
            </button>
          </div>

          <div className="lg:col-span-7 glass-panel rounded-[26px] p-7 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-medium">
              Testimonials
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-white/60 border border-white/85 p-5 flex flex-col justify-between"
                >
                  <Quote className="w-5 h-5 text-[#8A5A00] mb-2" />
                  <p className="text-sm text-neutral-800 leading-relaxed flex-1">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-4 pt-3 border-t border-[#0B1F44]/10">
                    <div className="font-display text-xs font-semibold text-black">
                      {t.author_name}
                    </div>
                    <div className="text-xs text-neutral-800">{t.department}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= FAQ + CTA ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 glass-panel rounded-[26px] p-7 space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-medium">
              FAQ
            </span>
            <h2 className="font-display text-2xl font-bold text-black mb-2">
              Common questions
            </h2>
            {faqs.map((faq, idx) => (
              <div
                key={faq.id}
                className="rounded-2xl border border-white/85 bg-white/55 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left font-display text-sm font-semibold text-black cursor-pointer"
                >
                  {faq.question}
                  <ChevronDown
                    className={`w-4 h-4 text-black shrink-0 transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="px-4 pb-4 text-sm text-neutral-800 leading-relaxed">{faq.answer}</p>
                )}
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-[26px] p-8 text-center glass-panel text-black border shadow-[0_18px_40px_rgba(11,31,68,0.18)]">
            <div className="w-12 h-12 rounded-2xl bg-[#E59B00] text-black flex items-center justify-center mx-auto mb-4">
              <Rocket className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-black">
              {settings.cta_title || 'Have an idea? Start here.'}
            </h2>
            <p className="text-sm text-black mt-2 mb-6">
              {settings.cta_subtitle || 'Join the society and build it with a team.'}
            </p>
            <button
              type="button"
              onClick={onOpenJoin}
              className="btn-amber px-7 py-3 rounded-full text-sm cursor-pointer inline-flex items-center gap-2"
            >
              Register Now <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* ================= CONTACT + MAP ================= */}
        <section id="contact" className="scroll-mt-28 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-panel rounded-[26px] p-7 space-y-5 flex flex-col">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-medium">
                Contact
              </span>
              <h2 className="font-display text-2xl font-bold text-black mt-3">
                Get in touch
              </h2>
            </div>

            <div className="space-y-3 text-sm text-neutral-800">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#8A5A00] shrink-0 mt-1" />
                <span>
                  {settings.contact_address ||
                    'University of Engineering & Technology, Mardan, Khyber Pakhtunkhwa, Pakistan'}
                </span>
              </div>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-3  break-all"
              >
                <Mail className="w-4 h-4 text-[#8A5A00] shrink-0" />
                <span>{email}</span>
              </a>
              <a
                href={`https://wa.me/${waNum}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 "
              >
                <Phone className="w-4 h-4 text-emerald-800 shrink-0" />
                <span>{phone} (Phone / WhatsApp)</span>
              </a>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#0B1F44]/12 flex-1 min-h-[220px]">
              <iframe
                title="UET Mardan Campus Map"
                src="https://maps.google.com/maps?q=University+of+Engineering+and+Technology+Mardan&t=&z=14&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full min-h-[220px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <div className="lg:col-span-7 glass-panel rounded-[26px] p-7">
            <h3 className="font-display text-xl font-bold text-black mb-1">
              Send a message
            </h3>
            <p className="text-sm text-neutral-800 mb-5">
              Messages are saved to our database and Admin inbox, with direct links to send via Gmail or WhatsApp.
            </p>

            {contactErr && (
              <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                {contactErr}
              </div>
            )}

            {contactRes && (
              <ForwardBanner
                message={contactRes.message}
                forward={contactRes.forward}
                className="mb-4"
              />
            )}

            <form onSubmit={handleContact} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  required
                  value={contactForm.fullName}
                  onChange={(e) => setContactForm({ ...contactForm, fullName: e.target.value })}
                  placeholder="Full name *"
                  className="input-glass rounded-xl px-4 py-3 text-sm"
                />
                <input
                  value={contactForm.regNo}
                  onChange={(e) => setContactForm({ ...contactForm, regNo: e.target.value })}
                  placeholder="Registration number"
                  className="input-glass rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <select
                  value={contactForm.department}
                  onChange={(e) => setContactForm({ ...contactForm, department: e.target.value })}
                  className="input-glass rounded-xl px-4 py-3 text-sm"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  required
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="Email address *"
                  className="input-glass rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <input
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                placeholder="WhatsApp / phone number (optional)"
                className="input-glass w-full rounded-xl px-4 py-3 text-sm"
              />

              <textarea
                required
                rows={4}
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Your message *"
                className="input-glass w-full rounded-xl px-4 py-3 text-sm resize-none"
              />

              <button
                type="submit"
                disabled={contactBusy}
                className="btn-gold px-7 py-3 rounded-full text-sm cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
              >
                {contactBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                Send Message
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>

        {/* ================= FOOTER + NEWSLETTER ================= */}
        <footer className="glass-panel rounded-[26px] p-7 sm:p-9 space-y-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <LogoBadge size="md" />
                <div>
                  <div className="font-display font-bold text-sm text-black">
                    Entrepreneurship Society
                  </div>
                  <div className="text-xs font-medium text-[#8A5A00]">UET Mardan</div>
                </div>
              </div>
              <p className="text-sm text-neutral-800 max-w-sm">
                Building student entrepreneurs at UET Mardan.
              </p>
              <div className="flex flex-wrap gap-4 text-sm font-medium text-black">
                {['Home', 'About', 'Events', 'Team', 'Contact'].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() =>
                      onNavigate({
                        id: lbl.toLowerCase(),
                        href: `#${lbl.toLowerCase()}`,
                        isView: lbl === 'Team',
                      })
                    }
                    className=" cursor-pointer"
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[
                  { label: 'TikTok', url: settings.tiktok_url || 'https://www.tiktok.com' },
                  { label: 'Instagram', url: settings.instagram_url || 'https://www.instagram.com' },
                  { label: 'LinkedIn', url: settings.linkedin_url || 'https://www.linkedin.com' },
                ].map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-neutral-900  text-xs font-medium text-white inline-flex items-center gap-1 transition-colors"
                  >
                    {soc.label}
                    <ExternalLink className="w-3 h-3 opacity-80" />
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-display text-lg font-bold text-black">Stay updated</h3>
              <p className="text-sm text-neutral-800">
                Get news about events, seminars, and competitions.
              </p>
              <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Your email address"
                  className="input-glass flex-1 rounded-full px-5 py-3 text-sm"
                />
                <button
                  type="submit"
                  disabled={newsletterBusy}
                  className="btn-gold px-7 py-3 rounded-full text-sm cursor-pointer shrink-0 disabled:opacity-60"
                >
                  {newsletterBusy ? 'Saving...' : 'Subscribe'}
                </button>
              </form>
              {newsletterMsg && (
                <p className="text-xs text-emerald-800 font-medium">{newsletterMsg}</p>
              )}
            </div>
          </div>

          <div className="pt-5 border-t border-[#0B1F44]/10 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-800">
            <span>© 2026 Entrepreneurship Society, UET Mardan</span>
            <span className="font-medium text-black">Innovate • Build • Grow</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
