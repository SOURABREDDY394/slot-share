import React, { useState } from 'react';
import { Bell, Compass, Heart, Home, Menu, Plus, Search, Ticket, Wallet, X } from 'lucide-react';
import { useSlotShare } from '../context/SlotShareContext';
import type { AppView } from '../types';
import { formatMoney } from '../utils/format';

export const Navbar: React.FC = () => {
  const {
    state,
    currentUser,
    view,
    setView,
    openBrowse,
    setSearchOpen,
    menuOpen,
    setMenuOpen,
    switchUser,
    markAllRead,
    authMode,
    openAuthGate,
    signOut,
  } = useSlotShare();

  const [notifOpen, setNotifOpen] = useState(false);
  const unread = state.notifications.filter((n) => !n.read).length;
  const openCount = state.slots.filter((s) => s.status === 'available').length;

  const links: { id: AppView; label: string }[] = [
    { id: 'browse', label: 'Browse' },
    { id: 'swaps', label: 'Swaps' },
    { id: 'bookings', label: 'My Tickets' },
    { id: 'messages', label: 'Messages' },
    { id: 'wallet', label: 'Wallet' },
  ];

  return (
    <>
    <div className="sticky top-0 z-40">
      {/* Top #15131a Promo Bar (Dalmuri signature!) */}
      <div className="bg-[#15131a] px-3 py-1.5 text-center text-[11px] sm:text-[12px] font-semibold tracking-wide text-[#fbf7ef] truncate">
        <span className="text-[#f6c445]">TONIGHT</span> · {openCount} open drops · Up to{' '}
        <span className="text-[#f6c445]">60% off</span>
        <span className="hidden sm:inline"> · Movies, concerts &amp; tables</span>
      </div>
      {/* 9-Color Saek Rainbow Border */}
      <div className="saek-strip" />

      {/* Main Sticky Header */}
      <header className="h-[60px] md:h-[68px] border-b-[2.5px] border-[#15131a] bg-[#fbf7ef]">
        <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-4 md:px-6">
          {/* Logo with Dalmuri dotted sun halo badge */}
          <button
            onClick={() => {
              setView('home');
              setMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 cursor-pointer shrink-0"
          >
            <span className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 border-dotted border-[#1f4fa3]">
              <span className="h-4 w-4 sm:h-5 sm:w-5 rounded-full border-[2.5px] border-[#15131a] bg-[#f6c445]" />
            </span>
            <span className="font-display text-[1.45rem] sm:text-[1.65rem] leading-none text-[#15131a]">
              SlotShare
            </span>
            <span className="hidden sm:inline-block rounded bg-[#d7263d] px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none text-white">
              LIVE
            </span>
          </button>

          {/* Desktop Pill Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <button
                key={l.id}
                onClick={() => {
                  if (l.id === 'browse') openBrowse('All');
                  else setView(l.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`dl-nav-link ${view === l.id ? 'active' : ''}`}
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-[6px] border-2 border-[#15131a] bg-white text-[#15131a] transition hover:bg-[#f6c445] cursor-pointer"
              title="Search (Ctrl+K)"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              onClick={() => setView('bookings')}
              className="hidden sm:flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-bold text-[#15131a] hover:bg-[#ff8fb1]/40 cursor-pointer"
              title="Saved tickets"
            >
              <Heart className="h-4 w-4 fill-[#d7263d] text-[#d7263d]" />
              <span className="tabular">{state.savedIds.length}</span>
            </button>

            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((o) => !o);
                  if (!notifOpen && unread > 0) markAllRead();
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-[6px] border-2 border-[#15131a] bg-white text-[#15131a] hover:bg-[#f6c445] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#15131a] bg-[#d7263d] px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[300px] rounded-[6px] border-[2.5px] border-[#15131a] bg-[#fbf7ef] shadow-[6px_6px_0_#15131a]">
                  <div className="flex items-center justify-between border-b-2 border-[#15131a] bg-[#f6c445] px-3 py-2 text-xs font-bold">
                    <span>Updates</span>
                    <button onClick={() => setNotifOpen(false)} className="cursor-pointer">
                      Close
                    </button>
                  </div>
                  <div className="max-h-[260px] overflow-y-auto divide-y divide-[#15131a]/15">
                    {state.notifications.map((n) => (
                      <div key={n.id} className="px-3 py-2.5 text-xs">
                        <div className="font-bold text-[#15131a]">{n.title}</div>
                        <div className="text-[#15131a]/75">{n.body}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sign In / Account Pill */}
            {authMode === 'guest' ? (
              <button
                onClick={openAuthGate}
                className="hidden sm:inline-flex items-center rounded-[6px] border-2 border-[#15131a] bg-white px-3 py-1.5 text-xs font-bold text-[#15131a] transition hover:bg-[#1f4fa3] hover:text-white cursor-pointer"
              >
                Sign in
              </button>
            ) : (
              <button
                onClick={() => setView('profile')}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border-2 border-[#15131a] bg-white py-1 pl-1 pr-2.5 text-xs font-bold text-[#15131a] transition hover:bg-[#f6c445] cursor-pointer"
                title="View profile / sign out"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#15131a] bg-[#2f9e7a] text-[10px] font-bold text-white">
                  {currentUser.initials}
                </span>
                <span className="hidden xl:inline">{currentUser.name.split(' ')[0]}</span>
              </button>
            )}

            {/* Iconic Yellow Bag / Post CTA (Dalmuri signature!) */}
            <button
              onClick={() => {
                setView('post');
                setMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="dl-btn dl-btn-yellow !py-2 !px-3.5 !text-sm"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Post</span>
              <span className="hidden md:inline-flex h-5 items-center justify-center rounded-full bg-[#15131a] px-2 text-[11px] font-bold text-[#f6c445] tabular">
                {formatMoney(currentUser.walletBalance)}
              </span>
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-[6px] border-2 border-[#15131a] bg-white lg:hidden cursor-pointer"
              aria-label="Menu"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-b-[2.5px] border-[#15131a] bg-[#fbf7ef] px-4 py-4 lg:hidden space-y-2 shadow-[0_8px_0_#15131a]">
          <div className="grid grid-cols-2 gap-2">
            {links.map((l) => (
              <button
                key={l.id}
                onClick={() => {
                  if (l.id === 'browse') openBrowse('All');
                  else setView(l.id);
                  setMenuOpen(false);
                }}
                className="dl-btn dl-btn-paper !py-2 !text-sm"
              >
                {l.label}
              </button>
            ))}
            <button
              onClick={() => {
                setView('profile');
                setMenuOpen(false);
              }}
              className="dl-btn dl-btn-paper !py-2 !text-sm"
            >
              Profile
            </button>
            <button
              onClick={() => (authMode === 'guest' ? openAuthGate() : signOut())}
              className="dl-btn dl-btn-ink !py-2 !text-sm col-span-2"
            >
              {authMode === 'guest' ? 'Sign In / Create Account' : 'Sign Out'}
            </button>
          </div>
          <div className="pt-2 border-t-2 border-dashed border-[#15131a]/25">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#15131a]/60 mb-1.5">
              Switch Account
            </div>
            <div className="flex flex-wrap gap-1.5">
              {state.users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    switchUser(u.id);
                    setMenuOpen(false);
                  }}
                  className={`rounded-full border-2 border-[#15131a] px-3 py-1 text-xs font-bold cursor-pointer ${
                    u.id === currentUser.id ? 'bg-[#1f4fa3] text-white' : 'bg-white text-[#15131a]'
                  }`}
                >
                  {u.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>

    {/* Sleek Dalmuri Mobile Bottom Navigation Bar */}
    <nav
      aria-label="Mobile navigation"
      className="mobile-nav-safe fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t-[2.5px] border-[#15131a] bg-[#fbf7ef] pt-1.5 px-1 lg:hidden"
    >
      {(
        [
          { id: 'home', label: 'Home', icon: <Home className="h-4.5 w-4.5" /> },
          { id: 'browse', label: 'Browse', icon: <Compass className="h-4.5 w-4.5" /> },
          { id: 'post', label: 'Post', icon: <Plus className="h-5 w-5 stroke-[2.5]" />, accent: true },
          { id: 'bookings', label: 'Tickets', icon: <Ticket className="h-4.5 w-4.5" /> },
          { id: 'wallet', label: 'Wallet', icon: <Wallet className="h-4.5 w-4.5" /> },
        ] as const
      ).map((item) => {
        const active = view === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              if (item.id === 'browse') openBrowse('All');
              else setView(item.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer"
          >
            <span
              className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
                'accent' in item && item.accent
                  ? 'border-2 border-[#15131a] bg-[#f6c445] text-[#15131a]'
                  : active
                  ? 'bg-[#1f4fa3] text-white'
                  : 'text-[#15131a]/75'
              }`}
            >
              {item.icon}
            </span>
            <span className={active ? 'text-[#1f4fa3]' : 'text-[#15131a]/80'}>{item.label}</span>
          </button>
        );
      })}
    </nav>
    </>
  );
};
