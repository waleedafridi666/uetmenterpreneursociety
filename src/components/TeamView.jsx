import { useState } from 'react';
import {
  ArrowLeft,
  ArrowDown,
  Heart,
  Share2,
  Bookmark,
  BadgeCheck,
  Instagram,
  Linkedin,
  X,
  Sparkles,
  Check,
  Users,
  Compass,
  Camera,
} from 'lucide-react';
import { api } from '../lib/api.js';

function MemberAvatar({ member, size = 'md' }) {
  const dim =
    size === 'sm'
      ? 'w-11 h-11 text-sm'
      : size === 'xl'
        ? 'w-32 h-32 text-4xl'
        : 'w-24 h-24 sm:w-28 sm:h-28 text-2xl sm:text-3xl';

  if (member.avatar_url) {
    return (
      <img
        src={member.avatar_url}
        alt={member.name}
        className={`${dim} rounded-full object-cover object-top`}
      />
    );
  }

  return (
    <div
      className={`${dim} rounded-full flex items-center justify-center font-display font-black tracking-wider text-black select-none`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${member.accent_color || '#38BDF8'}, #061A3A 75%)`,
      }}
    >
      {member.initials ||
        member.name
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase()}
    </div>
  );
}

export default function TeamView({ team = [], onBack, onOpenJoin, onTeamUpdated }) {
  const [selected, setSelected] = useState(null);
  const [likedIds, setLikedIds] = useState({});
  const [savedIds, setSavedIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [divisionFilter, setDivisionFilter] = useState('ALL');

  const divisions = ['ALL', 'Executive', 'Operations', 'Creative & Media'];
  const filteredTeam =
    divisionFilter === 'ALL'
      ? team
      : team.filter((m) => (m.division || 'Executive') === divisionFilter);

  const handleLike = async (member) => {
    if (likedIds[member.id]) return;
    setLikedIds((p) => ({ ...p, [member.id]: true }));
    const optimistic = { ...member, likes_count: (member.likes_count || 0) + 1 };
    if (selected?.id === member.id) setSelected(optimistic);
    onTeamUpdated?.(optimistic);
    try {
      const updated = await api.likeTeamMember(member.id);
      const synced = { ...member, likes_count: updated.likes_count };
      if (selected?.id === member.id) setSelected(synced);
      onTeamUpdated?.(synced);
    } catch {
      // keep optimistic UI cleanly
    }
  };

  const handleShare = (member) => {
    const shareText = `${member.name} — ${member.role} | Entrepreneurship Society, UET Mardan`;
    navigator.clipboard?.writeText(shareText).catch(() => {});
    setCopiedId(member.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const scrollToRoster = () => {
    document.getElementById('team-roster')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen overflow-clip bg-[#FAF7F0] text-black pt-24 pb-20">
      <div className="logo-bg" aria-hidden="true" />
      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Top Breadcrumbs & Edition Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10 text-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/60  border border-black/10 text-neutral-800 font-display font-semibold tracking-wider cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </button>
            <div className="hidden sm:flex items-center gap-2 text-neutral-800 font-display tracking-wider">
              <button type="button" onClick={onBack} className=" cursor-pointer">
                Home
              </button>
              <span>&gt;</span>
              <span className="text-neutral-800 font-semibold">Team</span>
            </div>
          </div>

          <div className="flex items-center gap-6 text-[11px] font-display   text-neutral-800">
            <span>First Edition</span>
            <span className="hidden sm:inline">•</span>
            <span>UET Mardan</span>
            <span>•</span>
            <span className="text-[#8A5A00]">2026</span>
          </div>
        </div>

        {/* Hero Center Title (Blue Ocean Inspired) */}
        <div className="text-center max-w-3xl mx-auto mb-12 ">
          <p className="font-display text-sm sm:text-base font-bold   text-neutral-800  mb-1">
            TEAM
          </p>
          <h1 className="font-display font-black leading-[0.88] tracking-tight text-black ">
            <span className="block text-[clamp(3.6rem,11vw,7.2rem)]">ES</span>
            <span className="block text-[clamp(1.6rem,4.5vw,2.8rem)] font-bold  text-neutral-800 -mt-1">
              UET Mardan<span className="text-[#8A5A00]">.</span>
            </span>
          </h1>
          <p className="mt-5 font-display text-xs   text-neutral-800">
            Innovate • Build • Grow
          </p>
          <p className="mt-1 text-[11px] text-neutral-800">
            Meet our 6 team leaders
          </p>

          <button
            type="button"
            onClick={scrollToRoster}
            aria-label="Scroll to team roster"
            className="mt-7 w-12 h-12 rounded-full bg-gradient-to-b from-white/80 to-white/80 border border-black/10  flex items-center justify-center mx-auto  transition-transform cursor-pointer"
          >
            <ArrowDown className="w-5 h-5 text-black" />
          </button>
        </div>

        {/* Glowing 01 | 02 | 03 Rules Container (Exact Blue Ocean Card!) */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="flex items-center gap-2 mb-2.5 px-2">
            <span className="text-[10px] font-display   text-neutral-800">
              What we do
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white text-black font-display font-bold text-[9px]  tracking-wider">
              Team
            </span>
          </div>
          <div className="relative rounded-[32px] border border-black/10 bg-gradient-to-r from-white/80 via-white/80 to-white/80 backdrop-blur-2xl p-6 sm:p-9 shadow-[0_24px_70px_rgba(0,0,0,0.6),0_0_45px_rgba(56,189,248,0.22),inset_0_1px_0_rgba(255,255,255,0.3)]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center divide-y sm:divide-y-0 sm:divide-x divide-sky-300/20">
              <div className="pt-2 sm:pt-0 sm:px-3">
                <div className="font-display text-4xl font-extrabold text-black ">
                  01
                </div>
                <p className="mt-2 font-display text-xs font-bold tracking-wider text-neutral-800 ">
                  Innovate Boldly
                </p>
                <p className="mt-1 text-xs text-neutral-800">
                  Fresh ideas turned into actionable campus initiatives.
                </p>
              </div>
              <div className="pt-5 sm:pt-0 sm:px-3">
                <div className="font-display text-4xl font-extrabold text-black ">
                  02
                </div>
                <p className="mt-2 font-display text-xs font-bold tracking-wider text-neutral-800 ">
                  Build Together
                </p>
                <p className="mt-1 text-xs text-neutral-800">
                  One cross-department team executing with precision.
                </p>
              </div>
              <div className="pt-5 sm:pt-0 sm:px-3">
                <div className="font-display text-4xl font-extrabold text-black ">
                  03
                </div>
                <p className="mt-2 font-display text-xs font-bold tracking-wider text-[#8A5A00] ">
                  Grow Leaders
                </p>
                <p className="mt-1 text-xs text-neutral-800">
                  Empowering students to launch ventures and create jobs.
                </p>
              </div>
            </div>
          </div>
          <div className="text-right mt-2 px-3 text-[10px] font-display   text-neutral-800">
            ES Leadership Cabinet
          </div>
        </div>

        {/* "A SPACE. Unique and original" Divider */}
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-black">
            A SPACE.
          </h2>
          <p className="font-display text-lg text-neutral-800 font-medium mt-0.5">
            Unique and original
          </p>
          <p className="text-xs text-neutral-800 mt-2">
            A student-led leadership hub emerging from UET Mardan.
          </p>
          <div className="inline-flex items-center gap-2 mt-4 px-5 py-1.5 rounded-full bg-sky-500/15 border border-black/10 text-[11px] font-display font-semibold tracking-wider text-neutral-800">
            <Sparkles className="w-3.5 h-3.5 text-[#8A5A00]" />
            Entrepreneurship Society Project
          </div>
        </div>

        {/* 3 Tilted Glass Division Cards (Exact Blue Ocean Sharks/Fish/Whales Layout!) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto mb-20">
          {[
            {
              num: '01',
              title: 'Executive',
              desc: 'Vision, strategy, and leadership uniting every department.',
              icon: Users,
              rotate: 'sm:-rotate-2',
              glow: 'from-white/80 to-white/80',
              filter: 'Executive',
            },
            {
              num: '02',
              title: 'Operations',
              desc: 'Events, coordination, and high-energy campus execution.',
              icon: Compass,
              rotate: 'sm:translate-y-2',
              glow: 'from-amber-400/25 to-white/80',
              filter: 'Operations',
            },
            {
              num: '03',
              title: 'Creative & Media',
              desc: 'Design, stage hosting, coverage, and digital storytelling.',
              icon: Camera,
              rotate: 'sm:rotate-2',
              glow: 'from-white/80 to-white/80',
              filter: 'Creative & Media',
            },
          ].map((card) => {
            const Icon = card.icon;
            const active = divisionFilter === card.filter;
            return (
              <button
                key={card.num}
                type="button"
                onClick={() => {
                  setDivisionFilter(active ? 'ALL' : card.filter);
                  scrollToRoster();
                }}
                className={`group relative rounded-3xl border p-6 text-center transition-all duration-300 cursor-pointer bg-gradient-to-br ${card.glow} backdrop-blur-xl ${card.rotate}   ${
                  active
                    ? 'border-[#FBBF24] '
                    : 'border-black/10 shadow-[0_18px_45px_rgba(0,0,0,0.5)] '
                }`}
              >
                <div className="w-11 h-11 rounded-2xl bg-white/60 border border-black/10 flex items-center justify-center mx-auto mb-3  transition-transform">
                  <Icon className="w-5 h-5 text-neutral-800" />
                </div>
                <h3 className="font-display text-2xl font-extrabold text-black tracking-tight">
                  {card.title}
                </h3>
                <p className="text-xs text-neutral-800 mt-2 leading-relaxed">{card.desc}</p>
                <div className="mt-4 font-display text-xs font-bold  text-neutral-800">
                  {card.num}
                </div>
              </button>
            );
          })}
        </div>

        {/* Team Roster (Circular Glowing Portraits — Exact 6 Members!) */}
        <section id="team-roster" className="scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10 border-b border-black/10 pb-4">
            <div>
              <span className="text-[11px] font-display   text-neutral-800">
                Administration • Click any profile to open Instagram-style card
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-black mt-1">
                Core Team ({filteredTeam.length})
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {divisions.map((div) => (
                <button
                  key={div}
                  type="button"
                  onClick={() => setDivisionFilter(div)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-display font-semibold tracking-wider cursor-pointer transition-colors ${
                    divisionFilter === div
                      ? 'bg-sky-400 text-black '
                      : 'bg-white/60 text-neutral-800 border border-black/10 '
                  }`}
                >
                  {div}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 mb-20">
            {filteredTeam.map((member) => (
              <div
                key={member.id}
                onClick={() => setSelected(member)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelected(member);
                  }
                }}
                className="card-lift reveal group relative rounded-[28px] border border-black/10 bg-gradient-to-b from-white/80 to-white/80 backdrop-blur-xl p-6 text-center cursor-pointer transition-all duration-300   "
              >
                {/* Futuristic Instagram Top Dots */}
                <div className="flex items-center justify-between text-[10px] font-display tracking-widest  text-neutral-800 mb-5">
                  <span className="truncate">{member.division || 'Executive'}</span>
                  <span className="inline-flex items-center gap-1 text-neutral-800">
                    <BadgeCheck className="w-3.5 h-3.5" /> ES
                  </span>
                </div>

                {/* Glowing Circular Portrait Ring */}
                <div className="relative w-fit mx-auto mb-5">
                  <div
                    className="p-[3px] rounded-full   transition-shadow"
                    style={{
                      background: `linear-gradient(135deg, ${member.accent_color || '#38BDF8'}, #F2A900, #1D4ED8)`,
                    }}
                  >
                    <div className="p-[3px] rounded-full bg-white/70">
                      <MemberAvatar member={member} />
                    </div>
                  </div>
                </div>

                <h3 className="font-display text-lg font-extrabold text-black flex items-center justify-center gap-1.5">
                  {member.name}
                </h3>
                <p className="font-display text-xs font-bold   text-[#8A5A00] mt-1">
                  {member.role}
                </p>
                <p className="text-[11px] text-neutral-800 mt-1">{member.handle || '@es.uetm'}</p>

                <div className="mt-5 pt-4 border-t border-black/10 flex items-center justify-between text-xs">
                  <span className="text-neutral-800 inline-flex items-center gap-1">
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        likedIds[member.id] ? 'fill-rose-500 text-rose-800' : ''
                      }`}
                    />
                    {member.likes_count || 0}
                  </span>
                  <span className="font-display text-[11px] font-bold   text-neutral-800  transition-colors">
                    enter →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom "DON'T MISS IT / Join us" Banner */}
        <div className="text-center max-w-2xl mx-auto pt-6 pb-8">
          <h2 className="font-display text-4xl sm:text-5xl font-black tracking-tight text-black ">
            DON&apos;T MISS IT
          </h2>
          <p className="font-display text-2xl sm:text-3xl font-semibold text-neutral-800 mt-1">
            Join us
          </p>
          <p className="text-sm text-neutral-800 mt-3 max-w-md mx-auto">
            Ready to collaborate, build real ventures, and lead at UET Mardan? What are you waiting for?
          </p>
          <div className="flex items-center justify-center gap-2 my-6">
            <span className="w-2.5 h-2.5 rounded-full bg-white " />
            <span className="w-2.5 h-2.5 rounded-full bg-sky-300/60" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]/80" />
          </div>
          <button
            type="button"
            onClick={onOpenJoin}
            className="btn-gold px-8 py-3.5 rounded-full text-xs  cursor-pointer"
          >
            Become a Member
          </button>
        </div>
      </div>

      {/* Futuristic Instagram-Post Profile Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-md"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative w-full max-w-[440px] rounded-[28px] border border-black/10 bg-gradient-to-b from-white/80 to-white/80 shadow-[0_32px_90px_rgba(0,0,0,0.85),0_0_50px_rgba(56,189,248,0.3)] overflow-hidden "
            onClick={(e) => e.stopPropagation()}
          >
            {/* IG Post Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-black/10">
              <div className="flex items-center gap-3">
                <div className="p-[2px] rounded-full bg-gradient-to-tr from-white/80 via-white/80 to-white/80">
                  <div className="p-[2px] rounded-full bg-white/70">
                    <MemberAvatar member={selected} size="sm" />
                  </div>
                </div>
                <div className="leading-tight">
                  <div className="flex items-center gap-1 font-display text-sm font-bold text-black">
                    {selected.handle || selected.name}
                    <BadgeCheck className="w-4 h-4 text-neutral-800" />
                  </div>
                  <div className="text-[11px] text-neutral-800">
                    ES • {selected.department || 'UET Mardan'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close profile card"
                className="w-8 h-8 rounded-full bg-white/60  flex items-center justify-center text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* IG Visual Poster Frame */}
            <div className="relative h-64 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 35%, ${selected.accent_color || '#38BDF8'}55, #03112B 70%)`,
                }}
              />
              <div className="relative z-10 p-1 rounded-full bg-gradient-to-tr from-white/80 via-white/80 to-white/80  mb-4">
                <div className="p-1 rounded-full bg-white/70">
                  <MemberAvatar member={selected} size="xl" />
                </div>
              </div>
              <h3 className="relative z-10 font-display text-2xl font-black text-black">
                {selected.name}
              </h3>
              <span className="relative z-10 mt-1 px-4 py-1 rounded-full bg-[#F2A900]/20 border border-[#F2A900]/55 text-[#8A5A00] font-display text-[11px] font-bold  ">
                {selected.role}
              </span>
            </div>

            {/* IG Action Row */}
            <div className="px-5 pt-4 pb-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleLike(selected)}
                    className="inline-flex items-center gap-1.5 text-black  cursor-pointer transition-colors"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        likedIds[selected.id] ? 'fill-rose-500 text-rose-800 scale-110' : ''
                      } transition-transform`}
                    />
                    <span className="text-xs font-display font-bold">
                      {selected.likes_count || 0}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(selected)}
                    className="inline-flex items-center gap-1 text-neutral-800  cursor-pointer"
                    title="Copy profile info"
                  >
                    {copiedId === selected.id ? (
                      <Check className="w-5 h-5 text-emerald-800" />
                    ) : (
                      <Share2 className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSavedIds((p) => ({ ...p, [selected.id]: !p[selected.id] }))}
                  className="text-neutral-800  cursor-pointer"
                >
                  <Bookmark
                    className={`w-5 h-5 ${
                      savedIds[selected.id] ? 'fill-[#FBBF24] text-[#8A5A00]' : ''
                    }`}
                  />
                </button>
              </div>

              <p className="text-sm text-neutral-800 leading-relaxed">
                <span className="font-display font-bold text-black mr-1.5">
                  {selected.name}
                </span>
                {selected.bio ||
                  `${selected.role} at Entrepreneurship Society, UET Mardan. Innovate • Build • Grow.`}
              </p>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-black/10">
                {selected.instagram_url && (
                  <a
                    href={selected.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60  border border-black/10 text-xs text-black"
                  >
                    <Instagram className="w-3.5 h-3.5 text-pink-800" /> Instagram
                  </a>
                )}
                {selected.linkedin_url && (
                  <a
                    href={selected.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60  border border-black/10 text-xs text-black"
                  >
                    <Linkedin className="w-3.5 h-3.5 text-neutral-800" /> LinkedIn
                  </a>
                )}
                <span className="ml-auto text-[10px] font-display tracking-widest  text-neutral-800 self-center">
                  #ESUETM #InnovateBuildGrow
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
