import React, { useState } from 'react';
import { ArrowRight, Clapperboard, Music, Ticket, Utensils } from 'lucide-react';
import { useSlotShare } from '../context/SlotShareContext';
import { formatMoney } from '../utils/format';

export const AuthPage: React.FC = () => {
  const { state, signIn, signUp, continueAsGuest, switchUser } = useSlotShare();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your name.');
        return;
      }
      signUp(name, email, city);
    } else {
      signIn(email);
    }
  };

  const openCount = state.slots.filter((s) => s.status === 'available').length;
  const topDrop = state.slots.find((s) => s.status === 'available');

  return (
    <div className="min-h-screen bg-[#fbf7ef] flex flex-col">
      {/* Top Rainbow Strip + Brand Bar */}
      <div className="bg-[#15131a] px-4 py-1.5 text-center text-xs font-semibold text-[#fbf7ef]">
        <span className="text-[#f6c445]">SLOTSHARE</span> · {openCount} open movie tickets, concerts &amp; tables right now
      </div>
      <div className="saek-strip" />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr]">
        {/* LEFT: Bold Cobalt Showcase Panel (below auth card on phones so login is instant!) */}
        <div className="order-2 lg:order-1 relative overflow-hidden bg-[#1f4fa3] px-5 py-10 md:px-12 lg:py-16 text-[#fbf7ef] flex flex-col justify-between border-t-[2.5px] lg:border-t-0 lg:border-r-[2.5px] border-[#15131a]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-dotted border-[#f6c445]">
                <span className="h-5 w-5 rounded-full border-[2.5px] border-[#15131a] bg-[#f6c445]" />
              </span>
              <span className="font-display text-[1.9rem] leading-none text-white">SlotShare</span>
              <span className="rounded bg-[#d7263d] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                LIVE
              </span>
            </div>

            <h1 className="dl-h1 mt-10 text-white">
              Plans changed?
              <br />
              Pass your seat
              <br />
              <span className="text-[#f6c445]">in seconds.</span>
            </h1>

            <p className="mt-5 max-w-[460px] text-[1rem] leading-relaxed text-[#fbf7ef]/90">
              Share spare movie tickets with exact seats, concert passes, prepaid dinner
              reservations, courts, hotels, and appointments — no wasted bookings.
            </p>

            {/* Category Icon Strip */}
            <div className="mt-8 flex flex-wrap gap-2.5">
              {[
                { icon: <Clapperboard className="h-4 w-4" />, label: 'Movies & IMAX' },
                { icon: <Music className="h-4 w-4" />, label: 'Concerts & Gigs' },
                { icon: <Utensils className="h-4 w-4" />, label: 'Dinner Tables' },
                { icon: <Ticket className="h-4 w-4" />, label: 'Courts & Hotels' },
              ].map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#15131a] bg-[#fbf7ef] px-3.5 py-1.5 text-xs font-bold text-[#15131a] shadow-[3px_3px_0_#15131a]"
                >
                  <span className="text-[#d7263d]">{item.icon}</span>
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          {/* Featured Live Drop Preview Card */}
          {topDrop && (
            <div className="tilt-hero-strip mt-12 max-w-[440px] rounded-[6px] border-[2.5px] border-[#15131a] bg-[#f6c445] p-4 text-[#15131a] shadow-[6px_6px_0_#15131a]">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                <span className="text-[#d7263d]">● Live right now</span>
                <span>{topDrop.code}</span>
              </div>
              <div className="mt-1 font-display text-[1.45rem] leading-tight text-[#15131a]">
                {topDrop.title}
              </div>
              <div className="mt-1 flex items-center justify-between text-xs font-bold">
                <span>
                  {topDrop.venue} {topDrop.details.seats ? `· Seats ${topDrop.details.seats}` : ''}
                </span>
                <span className="rounded bg-[#15131a] px-2 py-0.5 text-[#f6c445]">
                  {topDrop.price === 0 ? 'FREE' : formatMoney(topDrop.price)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Warm Cream Auth Card */}
        <div className="order-1 lg:order-2 flex items-center justify-center px-3.5 py-6 sm:px-6 md:px-10">
          <div className="w-full max-w-[440px]">
            <div className="rounded-[6px] border-[3px] border-[#15131a] bg-white p-5 sm:p-7 md:p-8 shadow-[5px_5px_0_#15131a] sm:shadow-[8px_8px_0_#15131a]">
              {/* Mode Toggle */}
              <div className="grid grid-cols-2 gap-1.5 rounded-[6px] border-2 border-[#15131a] bg-[#fbf7ef] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError('');
                  }}
                  className={`rounded-[4px] py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                    mode === 'signin'
                      ? 'bg-[#15131a] text-[#f6c445]'
                      : 'text-[#15131a] hover:bg-[#f6c445]/40'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className={`rounded-[4px] py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-[#15131a] text-[#f6c445]'
                      : 'text-[#15131a] hover:bg-[#f6c445]/40'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <h2 className="mt-6 font-display text-[2rem] leading-none text-[#15131a]">
                {mode === 'signin' ? 'Welcome back!' : 'Join SlotShare'}
              </h2>
              <p className="mt-1.5 text-sm text-[#15131a]/70">
                {mode === 'signin'
                  ? 'Sign in to claim tickets, post spare bookings, or message sellers.'
                  : 'Create a free account — includes ₹5,000 starter demo wallet balance.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                {mode === 'signup' && (
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#15131a]">Full name</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Rivera"
                      className="dl-input"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#15131a]">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="dl-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#15131a]">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="dl-input"
                  />
                </div>

                {mode === 'signup' && (
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#15131a]">City</label>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Bengaluru"
                      className="dl-input"
                    />
                  </div>
                )}

                {error && (
                  <div className="rounded-[6px] border-2 border-[#15131a] bg-[#d7263d] px-3 py-2 text-xs font-bold text-white">
                    {error}
                  </div>
                )}

                <button type="submit" className="dl-btn dl-btn-red !mt-2 !w-full !py-3 !text-sm">
                  {mode === 'signin' ? 'Sign In' : 'Create Free Account'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Continue as Guest */}
              <div className="my-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-[#15131a]/50">
                <span className="h-[2px] flex-1 bg-[#15131a]/15" />
                <span>or</span>
                <span className="h-[2px] flex-1 bg-[#15131a]/15" />
              </div>

              <button
                type="button"
                onClick={continueAsGuest}
                className="dl-btn dl-btn-yellow !w-full !py-2.5 !text-sm"
              >
                Continue as Guest
              </button>

              {/* Quick Demo Account Buttons */}
              <div className="mt-5 border-t-2 border-dashed border-[#15131a]/25 pt-4">
                <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[#15131a]/60">
                  Quick Demo Sign-In
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {state.users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => switchUser(u.id)}
                      className="rounded-full border-2 border-[#15131a] bg-[#fbf7ef] px-3 py-1 text-xs font-bold text-[#15131a] transition hover:bg-[#ff8fb1]/50 cursor-pointer"
                    >
                      {u.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
