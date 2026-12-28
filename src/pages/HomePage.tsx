import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clapperboard,
  Dumbbell,
  GraduationCap,
  Hotel,
  MapPin,
  Music,
  RefreshCw,
  Sparkles,
  Stethoscope,
  Ticket,
  Utensils,
} from 'lucide-react';
import { TicketStubCard } from '../components/TicketStubCard';
import { useSlotShare } from '../context/SlotShareContext';
import type { SlotCategory } from '../types';
import {
  ALL_CATEGORIES,
  CATEGORY_SHORT,
  buildDetailChips,
  formatDayLabel,
  formatMoney,
  formatTime,
  savingsPct,
} from '../utils/format';

const CAT_ICON: Record<SlotCategory, React.ReactNode> = {
  Movies: <Clapperboard className="h-5 w-5" />,
  'Concerts & Events': <Music className="h-5 w-5" />,
  Restaurants: <Utensils className="h-5 w-5" />,
  'Sports & Courts': <Dumbbell className="h-5 w-5" />,
  'Travel & Hotels': <Hotel className="h-5 w-5" />,
  'Salon & Clinics': <Stethoscope className="h-5 w-5" />,
  'Classes & Studios': <Sparkles className="h-5 w-5" />,
  'Exams & Official': <GraduationCap className="h-5 w-5" />,
};

const SPOTLIGHT_TABS: SlotCategory[] = ['Movies', 'Concerts & Events', 'Restaurants'];

export const HomePage: React.FC = () => {
  const { state, openBrowse, openSlot, setView, dropSampleTicket } = useSlotShare();
  const [filterCat, setFilterCat] = useState<SlotCategory | 'All'>('All');
  const [spotCat, setSpotCat] = useState<SlotCategory>('Movies');

  const openItems = useMemo(
    () => state.slots.filter((s) => s.status === 'available'),
    [state.slots],
  );

  const featured = openItems[0];

  const spotlightItem = useMemo(
    () => openItems.find((s) => s.category === spotCat) || openItems[0],
    [openItems, spotCat],
  );

  const gridItems = useMemo(
    () =>
      openItems
        .filter((s) => filterCat === 'All' || s.category === filterCat)
        .slice(0, filterCat === 'All' ? 9 : 12),
    [openItems, filterCat],
  );

  return (
    <div className="bg-[#fbf7ef]">
      {/* ============================================================
          1. DEEP COBALT HERO (#1f4fa3) — REFINED DALMURI CRAFT
      ============================================================ */}
      <section className="relative overflow-hidden bg-[#1f4fa3] text-[#fbf7ef]">
        {/* Subtle dot grid texture */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: 'radial-gradient(#fbf7ef 1.5px, transparent 1.5px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative mx-auto grid max-w-[1380px] grid-cols-1 items-center gap-12 px-4 pt-12 pb-20 md:px-6 lg:grid-cols-[1.12fr_0.88fr] lg:pt-16 lg:pb-24">
          {/* Left Column */}
          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-[6px] border-[2.5px] border-[#15131a] bg-[#f6c445] px-3 py-1 text-xs font-bold text-[#15131a] shadow-[3px_3px_0_#15131a]">
                LIVE DROPS
              </span>
              <span className="dl-mark text-[#fbf7ef]/90">
                PASS IT ON · {openItems.length} OPEN TODAY
              </span>
            </div>

            <h1 className="dl-h1 mt-6 text-[#fbf7ef]">
              Spare seats,
              <br />
              passed on
              <br />
              under a
              <br />
              <span className="text-[#f6c445]">fair roof.</span>
            </h1>

            <p className="mt-5 max-w-[500px] text-[1.06rem] leading-relaxed text-[#fbf7ef]/90">
              Movie tickets, concert passes, dinner tables, courts, hotels, and clinic
              slots from people whose plans changed — with exact seat, screen, and
              deposit details right up front.
            </p>

            <div className="mt-7 flex flex-wrap gap-3.5">
              <button onClick={() => openBrowse('All')} className="dl-btn dl-btn-red !px-6 !py-3">
                Browse live drops
              </button>
              <button onClick={() => setView('post')} className="dl-btn dl-btn-paper !px-6 !py-3">
                Post a ticket or table
              </button>
            </div>

            {/* Tilted Yellow Promo Strip */}
            {featured && (
              <div
                onClick={() => openSlot(featured.id)}
                className="tilt-hero-strip mt-8 flex max-w-[490px] items-center gap-3.5 rounded-[6px] border-[2.5px] border-[#15131a] bg-[#f6c445] p-4 text-[#15131a] shadow-[5px_5px_0_#15131a] cursor-pointer hover:translate-y-[-2px] transition"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#15131a] bg-white">
                  <Ticket className="h-5 w-5 text-[#d7263d]" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold leading-snug">
                    Tonight&apos;s top drop — {featured.title}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-[#15131a]/85">
                    {featured.details.seats ? `Seats ${featured.details.seats} · ` : ''}
                    {featured.venue} ·{' '}
                    <span className="rounded bg-[#15131a] px-1.5 py-0.5 font-bold text-[#f6c445]">
                      {featured.price === 0 ? 'FREE' : formatMoney(featured.price)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Layered Ticket Halo Illustration + Tilted White Card */}
          <div className="relative mx-auto flex w-full max-w-[480px] flex-col items-center justify-center pt-2 pb-2 lg:py-6">
            <div className="relative flex h-[250px] w-[250px] items-center justify-center rounded-full border-2 border-dotted border-[#f6c445] sm:h-[340px] sm:w-[340px] lg:h-[390px] lg:w-[390px]">
              {/* Golden Sun Halo */}
              <div className="flex h-[196px] w-[196px] items-center justify-center rounded-full border-[3px] border-[#15131a] bg-[#f6c445] shadow-[6px_6px_0_#15131a] sm:h-[260px] sm:w-[260px] lg:h-[296px] lg:w-[296px] lg:shadow-[8px_8px_0_#15131a]">
                {/* Stylized Dual Ticket SVG Art */}
                <svg viewBox="0 0 220 220" className="h-[155px] w-[155px] sm:h-[195px] sm:w-[195px] lg:h-[225px] lg:w-[225px]" aria-hidden>
                  {/* Back pink ticket */}
                  <g transform="rotate(14 115 110)">
                    <rect x="48" y="64" width="128" height="82" rx="10" fill="#ff8fb1" stroke="#15131a" strokeWidth="5" />
                    <line x1="138" y1="68" x2="138" y2="142" stroke="#15131a" strokeWidth="3.5" strokeDasharray="6 6" />
                    <circle cx="94" cy="96" r="14" fill="#fbf7ef" stroke="#15131a" strokeWidth="4" />
                    <rect x="66" y="120" width="56" height="8" rx="4" fill="#15131a" />
                  </g>
                  {/* Front cream movie ticket */}
                  <g transform="rotate(-10 104 116)">
                    <rect x="34" y="76" width="136" height="84" rx="10" fill="#fbf7ef" stroke="#15131a" strokeWidth="5" />
                    <line x1="130" y1="80" x2="130" y2="156" stroke="#15131a" strokeWidth="3.5" strokeDasharray="6 6" />
                    <rect x="52" y="96" width="58" height="12" rx="3" fill="#d7263d" />
                    <rect x="52" y="116" width="44" height="8" rx="3" fill="#15131a" />
                    <rect x="52" y="130" width="64" height="7" rx="3" fill="#1f4fa3" />
                    <text x="150" y="124" textAnchor="middle" fill="#15131a" fontSize="14" fontWeight="900">QR</text>
                  </g>
                </svg>
              </div>

              {/* Crisp Corner Stickers */}
              <span className="absolute -top-2 right-1 sm:right-6 rounded border-2 border-[#15131a] bg-[#2f9e7a] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-bold text-white shadow-[3px_3px_0_#15131a] rotate-3">
                OPEN NOW
              </span>
              <span className="absolute top-12 right-0 sm:-right-3 rounded border-2 border-[#15131a] bg-[#15131a] px-2 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-[11px] font-bold text-[#ff8fb1] shadow-[3px_3px_0_#d7263d] -rotate-2">
                🎬 IMAX · GIGS
              </span>
              <span className="absolute bottom-6 right-0 sm:-right-2 rounded border-2 border-[#15131a] bg-[#ff8fb1] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-bold text-[#15131a] shadow-[3px_3px_0_#15131a] -rotate-3">
                🍽 TABLES
              </span>
              <span className="absolute top-6 left-0 sm:-left-2 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 border-[#15131a] bg-white text-xs sm:text-sm font-black text-[#d7263d] shadow-[3px_3px_0_#15131a]">
                ★
              </span>
            </div>

            {/* Tilted White Featured Ticket Card — stacked below halo on mobile, overlapping on desktop */}
            {featured && (
              <div
                onClick={() => openSlot(featured.id)}
                className="tilt-featured relative mt-6 w-full max-w-[360px] lg:mt-0 lg:absolute lg:-bottom-3 lg:-left-1 lg:w-[320px] rounded-[6px] border-[2.5px] border-[#15131a] bg-[#fbf7ef] p-4 sm:p-5 text-[#15131a] shadow-[6px_6px_0_#15131a] lg:shadow-[8px_8px_0_#15131a] cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[6px] border-2 border-[#15131a] bg-[#ff8fb1]/55">
                    <Ticket className="h-7 w-7 text-[#15131a]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-[#d7263d]">
                      HOT · BEST PICK
                    </div>
                    <div className="font-display text-[1.28rem] leading-tight text-[#15131a]">
                      {featured.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[#15131a]/75">
                      {formatDayLabel(featured.startAt)} {formatTime(featured.startAt)} ·{' '}
                      {featured.details.seats || featured.area} ·{' '}
                      <strong className="text-[#15131a]">
                        {featured.price === 0 ? 'FREE' : formatMoney(featured.price)}
                      </strong>
                    </div>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openSlot(featured.id);
                  }}
                  className="dl-btn dl-btn-red mt-4 !w-full !py-2.5 !text-sm"
                >
                  Grab ticket
                </button>
              </div>
            )}
          </div>
        </div>

        {/* SVG Scalloped Seam */}
        <svg aria-hidden viewBox="0 0 1440 36" preserveAspectRatio="none" className="block h-[28px] w-full fill-[#f6c445]">
          <path d="M0,36 L0,18 Q30,0 60,18 T120,18 T180,18 T240,18 T300,18 T360,18 T420,18 T480,18 T540,18 T600,18 T660,18 T720,18 T780,18 T840,18 T900,18 T960,18 T1020,18 T1080,18 T1140,18 T1200,18 T1260,18 T1320,18 T1380,18 T1440,18 L1440,36 Z" />
        </svg>
      </section>

      {/* ============================================================
          2. GOLDEN YELLOW CATEGORY SIGN BAND (#f6c445)
      ============================================================ */}
      <section className="border-b-[2.5px] border-[#15131a] bg-[#f6c445] py-12 md:py-14">
        <div className="mx-auto max-w-[1380px] px-4 md:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="dl-mark text-[#15131a]/75">PICK A CATEGORY</span>
              <h2 className="dl-h2 mt-1 text-[#15131a]">What are you looking for?</h2>
            </div>
            <button onClick={dropSampleTicket} className="dl-btn dl-btn-paper !py-2 !text-xs">
              <RefreshCw className="h-3.5 w-3.5 text-[#d7263d]" />
              Drop a sample ticket
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {ALL_CATEGORIES.map((cat) => {
              const count = openItems.filter((s) => s.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => openBrowse(cat)}
                  className="dl-card flex flex-col items-center justify-center gap-1.5 px-3 py-4 text-center transition hover:-translate-y-1 hover:bg-[#15131a] hover:text-[#f6c445] cursor-pointer group"
                >
                  <span className="text-[#d7263d] group-hover:text-[#f6c445]">{CAT_ICON[cat]}</span>
                  <span className="text-xs font-bold leading-tight">{CATEGORY_SHORT[cat]}</span>
                  <span className="rounded-full bg-[#15131a]/10 px-2 py-0.5 text-[10px] font-bold group-hover:bg-[#f6c445]/20">
                    {count} open
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          3. PINK SPOTLIGHT BAND (#ff8fb1) — DALMURI SIGNATURE SECTION
      ============================================================ */}
      {spotlightItem && (
        <section className="border-b-[2.5px] border-[#15131a] bg-[#ff8fb1] py-14 md:py-16">
          <div className="mx-auto max-w-[1380px] px-4 md:px-6">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="dl-mark text-[#15131a]/80">TONIGHT&apos;S SPOTLIGHT</span>
                <h2 className="dl-h2 mt-1 text-[#15131a]">Best seats going now</h2>
              </div>
              <div className="flex gap-2">
                {SPOTLIGHT_TABS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setSpotCat(t)}
                    className={`rounded-full border-2 border-[#15131a] px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                      spotCat === t
                        ? 'bg-[#15131a] text-[#f6c445] shadow-[3px_3px_0_#fbf7ef]'
                        : 'bg-[#fbf7ef] text-[#15131a] hover:bg-[#f6c445]'
                    }`}
                  >
                    {CATEGORY_SHORT[t]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 items-center gap-6 md:gap-8 rounded-[6px] border-[3px] border-[#15131a] bg-[#fbf7ef] p-4 sm:p-6 md:p-9 shadow-[5px_5px_0_#15131a] sm:shadow-[8px_8px_0_#15131a] lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border-2 border-[#15131a] bg-[#f6c445] px-2.5 py-0.5 text-xs font-bold">
                    {CATEGORY_SHORT[spotlightItem.category]} · {spotlightItem.code}
                  </span>
                  <span className="rounded border-2 border-[#15131a] bg-[#d7263d] px-2.5 py-0.5 text-xs font-bold text-white">
                    -{savingsPct(spotlightItem.originalPrice, spotlightItem.price)}% OFF
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[2.2rem] md:text-[2.9rem] leading-[0.98] text-[#15131a]">
                  {spotlightItem.title}
                </h3>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-[#15131a]/80">
                  <MapPin className="h-4 w-4 text-[#d7263d]" />
                  {spotlightItem.venue} · {spotlightItem.address} · {formatDayLabel(spotlightItem.startAt)} at {formatTime(spotlightItem.startAt)}
                </p>
                <p className="mt-3 max-w-[540px] text-sm leading-relaxed text-[#15131a]/80">
                  {spotlightItem.notes}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {buildDetailChips(spotlightItem).map((c) => (
                    <span key={c} className="rounded border-2 border-[#15131a] bg-[#f6c445]/40 px-2.5 py-1 text-xs font-bold text-[#15131a]">
                      {c}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button onClick={() => openSlot(spotlightItem.id)} className="dl-btn dl-btn-red !px-6 !py-3">
                    Grab for {spotlightItem.price === 0 ? 'FREE' : formatMoney(spotlightItem.price)}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  {spotlightItem.originalPrice > spotlightItem.price && (
                    <span className="text-sm font-bold line-through text-[#15131a]/50">
                      {formatMoney(spotlightItem.originalPrice)}
                    </span>
                  )}
                </div>
              </div>

              {/* Bold Stylized Pass Card */}
              <div className="rounded-[6px] border-[2.5px] border-[#15131a] bg-[#1f4fa3] p-6 text-white shadow-[6px_6px_0_#15131a]">
                <div className="flex items-center justify-between text-xs font-bold text-[#f6c445]">
                  <span>ADMIT {spotlightItem.quantity}</span>
                  <span>{formatTime(spotlightItem.startAt)}</span>
                </div>
                <div className="my-5 border-y-2 border-dashed border-white/30 py-4 text-center">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-[#ff8fb1]">
                    {spotlightItem.details.seats ? 'SEAT NUMBERS' : spotlightItem.details.tableArea ? 'TABLE AREA' : 'SECTION'}
                  </div>
                  <div className="mt-1 font-display text-[1.75rem] sm:text-[2.4rem] leading-tight text-white break-words">
                    {spotlightItem.details.seats || spotlightItem.details.tableArea || spotlightItem.details.section || spotlightItem.area}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-white/80">{spotlightItem.handover}</span>
                  <span className="rounded bg-[#f6c445] px-2 py-0.5 font-bold text-[#15131a]">
                    VERIFIED
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          4. WARM HANJI CREAM POJAGI PATCHWORK GRID (#fbf7ef)
      ============================================================ */}
      <section className="py-16 md:py-20">
        <div className="mx-auto max-w-[1380px] px-4 md:px-6">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="dl-mark text-[#d7263d]">OPEN RIGHT NOW</span>
              <h2 className="dl-h2 mt-1 text-[#15131a]">Fresh drops &amp; spare seats</h2>
            </div>

            <div className="flex flex-wrap gap-1.5 shrink-0">
              {(['All', 'Movies', 'Concerts & Events', 'Restaurants', 'Sports & Courts', 'Travel & Hotels'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCat(cat)}
                    className={`whitespace-nowrap rounded-full border-2 border-[#15131a] px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                      filterCat === cat
                        ? 'bg-[#15131a] text-[#f6c445]'
                        : 'bg-white text-[#15131a] hover:bg-[#f6c445]'
                    }`}
                  >
                    {cat === 'All' ? 'All' : CATEGORY_SHORT[cat]}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="pojagi-frame grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {gridItems.map((slot, idx) => (
              <TicketStubCard key={slot.id} slot={slot} tintIndex={idx} inPojagi />
            ))}
          </div>

          <div className="mt-8 text-center">
            <button onClick={() => openBrowse('All')} className="dl-btn dl-btn-ink !px-7 !py-3">
              See all {openItems.length} open listings
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================
          5. FRESH JADE 3-STEP HOW IT WORKS BAND (#2f9e7a)
      ============================================================ */}
      <section className="border-y-[2.5px] border-[#15131a] bg-[#2f9e7a] py-16 text-[#fbf7ef]">
        <div className="mx-auto max-w-[1380px] px-4 md:px-6">
          <div className="mb-10">
            <span className="dl-mark text-[#f6c445]">SUPER SIMPLE</span>
            <h2 className="dl-h2 mt-1 text-[#fbf7ef]">How passing it on works</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                num: '01',
                bg: '#fbf7ef',
                title: 'Post your exact details',
                text: 'Movie screen and seats, concert gate, restaurant deposit, or court number — everything buyers actually need in one quick form.',
              },
              {
                num: '02',
                bg: '#f6c445',
                title: 'Claim, offer or swap',
                text: 'Someone grabs it directly, sends a fair offer, or trades their own spare reservation with zero confusion.',
              },
              {
                num: '03',
                bg: '#ff8fb1',
                title: 'Share QR & get paid',
                text: 'Booking ref and 6-digit check-in PIN unlock automatically once claimed. Hand it over and keep the value.',
              },
            ].map((s) => (
              <div
                key={s.num}
                className="rounded-[6px] border-[2.5px] border-[#15131a] p-6 text-[#15131a] shadow-[6px_6px_0_#15131a]"
                style={{ background: s.bg }}
              >
                <span className="inline-block rounded border-2 border-[#15131a] bg-[#15131a] px-2.5 py-0.5 font-display text-lg text-[#f6c445]">
                  {s.num}
                </span>
                <h3 className="mt-4 font-display text-[1.6rem] leading-tight text-[#15131a]">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#15131a]/85">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          6. DEEP INK FOOTER (#15131a)
      ============================================================ */}
      <footer className="bg-[#15131a] text-[#fbf7ef] pb-20 lg:pb-0">
        <div className="saek-strip" />
        <div className="mx-auto max-w-[1380px] px-4 py-14 md:px-6">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="dl-mark text-[#f6c445]">DON&apos;T WASTE A GOOD TICKET</span>
              <div className="dl-h1 mt-2 text-[#fbf7ef]">
                Slot<span className="text-[#f6c445]">Share</span>
              </div>
            </div>
            <button onClick={() => setView('post')} className="dl-btn dl-btn-yellow !px-7 !py-3.5">
              Post a ticket or table
            </button>
          </div>
          <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-[#fbf7ef]/20 pt-6 text-xs font-semibold text-[#fbf7ef]/75">
            <div className="flex flex-wrap gap-5">
              <button onClick={() => openBrowse('Movies')} className="hover:text-[#f6c445] cursor-pointer">Movies</button>
              <button onClick={() => openBrowse('Concerts & Events')} className="hover:text-[#f6c445] cursor-pointer">Concerts</button>
              <button onClick={() => openBrowse('Restaurants')} className="hover:text-[#f6c445] cursor-pointer">Restaurants</button>
              <button onClick={() => openBrowse('Sports & Courts')} className="hover:text-[#f6c445] cursor-pointer">Sports</button>
              <button onClick={() => openBrowse('Travel & Hotels')} className="hover:text-[#f6c445] cursor-pointer">Hotels</button>
            </div>
            <span>SlotShare · 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
