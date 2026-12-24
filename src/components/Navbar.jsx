import { useState } from 'react';
import {
  Search,
  User,
  Menu,
  X,
  ShieldCheck,
  CalendarDays,
} from 'lucide-react';
import LogoBadge from './LogoBadge.jsx';
import { NAV_ITEMS } from '../data/societyData.js';

export default function Navbar({
  activeView,
  activeSection,
  user,
  onNavigate,
  onOpenSearch,
  onOpenJoin,
  onOpenAuth,
  onOpenAdmin,
  onOpenMemberPortal,
  onOpenSidebar,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (item) => {
    setMobileOpen(false);
    onNavigate(item);
  };

  const isTeam = activeView === 'team';

  return (
    <header className="fixed top-0 inset-x-0 z-50 pt-3 px-3 sm:px-6">
      <div
        className={`mx-auto max-w-[1380px] rounded-2xl px-3 sm:px-5 h-[66px] flex items-center justify-between gap-3 transition-colors ${
          isTeam
            ? 'bg-white/70 backdrop-blur-xl border border-black/10 shadow-lg'
            : 'glass-nav'
        }`}
      >
        <button
          type="button"
          onClick={() => handleNavClick(NAV_ITEMS[0])}
          className="flex items-center gap-3 text-left shrink-0 cursor-pointer"
        >
          <LogoBadge size="sm" />
          <div className="leading-tight hidden sm:block">
            <div
              className={`font-display font-bold text-sm whitespace-nowrap ${
                isTeam ? 'text-black' : 'text-black'
              }`}
            >
              Entrepreneurship Society
            </div>
            <div className="text-[11px] font-medium text-[#8A5A00]">
              UET Mardan
            </div>
          </div>
          <div className="leading-tight sm:hidden">
            <div
              className={`font-display font-bold text-xs ${
                isTeam ? 'text-black' : 'text-black'
              }`}
            >
              ES UETM
            </div>
            <div className="text-[10px] font-medium text-[#8A5A00]">
              UET Mardan
            </div>
          </div>
        </button>

        <nav aria-label="Primary Navigation" className="hidden xl:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive =
              (isTeam && item.id === 'team') ||
              (activeView === 'home' && activeSection === item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`relative text-sm font-medium py-1 cursor-pointer transition-colors ${
                  isTeam
                    ? isActive
                      ? 'text-black font-semibold'
                      : 'text-neutral-800 '
                    : isActive
                      ? 'text-black font-semibold'
                      : 'text-neutral-800 '
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${
                      isTeam ? 'bg-sky-400' : 'bg-[#E59B00]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            title="Search events and news"
            aria-label="Search events and news"
            className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              isTeam
                ? 'bg-white/60  text-black border border-black/10'
                : 'btn-glass'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSidebar}
            title="Upcoming events"
            aria-label="Upcoming events"
            className={`hidden sm:flex w-9 h-9 rounded-full items-center justify-center cursor-pointer transition-colors ${
              isTeam
                ? 'bg-white/60  text-black border border-black/10'
                : 'btn-glass'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
          </button>

          {user ? (
            <button
              type="button"
              onClick={user.role === 'admin' ? onOpenAdmin : onOpenMemberPortal}
              className={`hidden md:inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                isTeam
                  ? 'bg-white/60  text-black border border-black/10'
                  : 'btn-glass'
              }`}
            >
              {user.role === 'admin' ? (
                <ShieldCheck className="w-4 h-4 text-[#8A5A00]" />
              ) : (
                <User className="w-4 h-4" />
              )}
              <span className="max-w-[96px] truncate">
                {user.role === 'admin' ? 'Admin' : user.username}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className={`hidden md:inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                isTeam
                  ? 'bg-white/60  text-black border border-black/10'
                  : 'btn-glass'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Login
            </button>
          )}

          <button
            type="button"
            onClick={onOpenJoin}
            className="btn-gold hidden sm:inline-flex items-center px-4 h-9 rounded-full text-xs cursor-pointer"
          >
            Join Us
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className={`xl:hidden w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
              isTeam
                ? 'bg-white/60 text-black border border-black/10'
                : 'btn-glass'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="xl:hidden mt-2 mx-auto max-w-[1380px] glass-panel rounded-2xl p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
            {NAV_ITEMS.map((item) => {
              const isActive =
                (isTeam && item.id === 'team') ||
                (activeView === 'home' && activeSection === item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`py-2.5 px-3 rounded-xl text-sm font-medium text-left cursor-pointer ${
                    isActive
                      ? 'bg-neutral-900 text-white'
                      : 'bg-white/55 text-black border border-[#0B1F44]/10 '
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2 pt-3 border-t border-[#0B1F44]/10">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenJoin();
              }}
              className="btn-gold flex-1 min-w-[130px] py-2.5 px-4 rounded-full text-xs cursor-pointer"
            >
              Join Us
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (!user) onOpenAuth();
                else if (user.role === 'admin') onOpenAdmin();
                else onOpenMemberPortal();
              }}
              className="btn-glass flex-1 min-w-[130px] py-2.5 px-4 rounded-full text-xs font-medium cursor-pointer"
            >
              {user ? (user.role === 'admin' ? 'Admin Panel' : 'My Account') : 'Login / Sign Up'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
