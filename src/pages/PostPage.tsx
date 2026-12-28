import React, { useState } from 'react';
import { Check, Ticket, Upload } from 'lucide-react';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { useSlotShare } from '../context/SlotShareContext';
import type { EventDetails, HandoverMethod, SaleMode, SlotCategory, SlotListing } from '../types';
import { ALL_CATEGORIES, CATEGORY_SHORT, formatMoney, savingsPct } from '../utils/format';

function defaultStart(hoursAhead = 4) {
  const d = new Date(Date.now() + hoursAhead * 3600000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export const PostPage: React.FC = () => {
  const { postSlot, openSlot, openBrowse } = useSlotShare();

  const [category, setCategory] = useState<SlotCategory>('Movies');
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [area, setArea] = useState('Koramangala');
  const [address, setAddress] = useState('');
  const [startInput, setStartInput] = useState(defaultStart(4));
  const [quantity, setQuantity] = useState(2);
  const [allowSplit, setAllowSplit] = useState(true);
  const [originalPrice, setOriginalPrice] = useState(1200);
  const [price, setPrice] = useState(700);
  const [mode, setMode] = useState<SaleMode>('instant');
  const [swapFor, setSwapFor] = useState('');
  const [handover, setHandover] = useState<HandoverMethod>('QR Ticket Transfer');
  const [bookingRef, setBookingRef] = useState('');
  const [proofFileName, setProofFileName] = useState('');
  const [notes, setNotes] = useState('');

  // Rich Category Fields
  const [format, setFormat] = useState('IMAX 2D');
  const [language, setLanguage] = useState('English');
  const [screen, setScreen] = useState('');
  const [seats, setSeats] = useState('');
  const [artist, setArtist] = useState('');
  const [section, setSection] = useState('');
  const [gate, setGate] = useState('');
  const [doorsOpen, setDoorsOpen] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [tableArea, setTableArea] = useState('');
  const [depositIncluded, setDepositIncluded] = useState(0);
  const [courtNumber, setCourtNumber] = useState('');
  const [roomType, setRoomType] = useState('');
  const [hostName, setHostName] = useState('');
  const [ticketApp, setTicketApp] = useState('');
  const [posted, setPosted] = useState<SlotListing | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const details: EventDetails = {};
    if (category === 'Movies') {
      details.format = format;
      details.language = language;
      if (screen) details.screen = screen;
      if (seats) details.seats = seats;
      if (ticketApp) details.ticketApp = ticketApp;
    } else if (category === 'Concerts & Events') {
      if (artist) details.artist = artist;
      if (section) details.section = section;
      if (gate) details.gate = gate;
      if (doorsOpen) details.doorsOpen = doorsOpen;
      if (ticketApp) details.ticketApp = ticketApp;
    } else if (category === 'Restaurants') {
      if (cuisine) details.cuisine = cuisine;
      if (tableArea) details.tableArea = tableArea;
      details.partySize = quantity;
      if (depositIncluded > 0) details.depositIncluded = depositIncluded;
    } else if (category === 'Sports & Courts') {
      if (courtNumber) details.courtNumber = courtNumber;
    } else if (category === 'Travel & Hotels') {
      if (roomType) details.roomType = roomType;
      details.nights = 1;
    } else {
      if (hostName) details.hostName = hostName;
    }

    const startMs = new Date(startInput).getTime();
    const created = postSlot({
      title: title.trim() || `${category} Ticket`,
      category,
      venue: venue.trim() || 'Local Venue',
      address: address.trim() || area,
      area: area.trim() || 'Downtown',
      city: 'Bengaluru',
      startAt: new Date(startMs).toISOString(),
      endAt: new Date(startMs + 120 * 60000).toISOString(),
      durationMins: 120,
      quantity,
      quantityAvailable: quantity,
      allowSplit,
      originalPrice,
      price: mode === 'free' ? 0 : price,
      mode,
      swapFor: mode === 'swap' ? swapFor : undefined,
      handover,
      bookingRef: bookingRef.trim().toUpperCase() || `REF-${Math.floor(10000 + Math.random() * 89999)}`,
      proofFileName: proofFileName || undefined,
      notes: notes.trim() || 'Can’t make it — happy to transfer right away.',
      tags: [CATEGORY_SHORT[category], mode === 'free' ? 'Free' : 'Open'],
      details,
    });
    setPosted(created);
  };

  if (posted) {
    return (
      <div className="min-h-screen bg-[#fbf7ef] py-16 px-4">
        <div className="mx-auto max-w-[560px] text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-[#15131a] bg-[#2f9e7a] text-white shadow-[5px_5px_0_#15131a]">
            <Check className="h-8 w-8 stroke-[3]" />
          </div>
          <h1 className="dl-h2 mt-5 text-[#15131a]">Your listing is live!</h1>
          <p className="mt-1 text-sm font-semibold text-[#15131a]/75">Code {posted.code}</p>

          <div className="dl-card mt-6 bg-white p-5 text-left flex items-center justify-between gap-4">
            <div>
              <span className="rounded border-2 border-[#15131a] bg-[#f6c445] px-2 py-0.5 text-[10px] font-bold">
                {CATEGORY_SHORT[posted.category]}
              </span>
              <div className="font-display text-2xl mt-2 text-[#15131a]">{posted.title}</div>
              <div className="text-xs text-[#15131a]/75">{posted.venue} · {posted.area}</div>
              <div className="font-display text-3xl text-[#d7263d] mt-2">
                {posted.price === 0 ? 'FREE' : formatMoney(posted.price)}
              </div>
            </div>
            <QrCodeSvg value={posted.code} size={90} />
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button onClick={() => openSlot(posted.id)} className="dl-btn dl-btn-red">Open listing</button>
            <button onClick={() => openBrowse('All')} className="dl-btn dl-btn-paper">Browse all</button>
          </div>
        </div>
      </div>
    );
  }

  const effectivePrice = mode === 'free' ? 0 : price;
  const disc = savingsPct(originalPrice, effectivePrice);

  return (
    <div className="min-h-screen bg-[#fbf7ef] pb-24 lg:pb-20">
      <div className="border-b-[2.5px] border-[#15131a] bg-[#ff8fb1] py-10">
        <div className="mx-auto max-w-[1320px] px-4 md:px-6">
          <span className="dl-mark text-[#15131a]/80">POST A LISTING</span>
          <h1 className="dl-h2 mt-1 text-[#15131a]">Pass on what you can&apos;t use</h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-8 grid max-w-[1320px] grid-cols-1 gap-8 px-4 md:grid-cols-[1.25fr_0.75fr] md:px-6"
      >
        <div className="dl-card bg-white p-6 md:p-7 space-y-7">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#1f4fa3] mb-2.5">
              1. Pick category
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ALL_CATEGORIES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-[6px] border-2 border-[#15131a] px-2 py-2.5 text-xs font-bold transition cursor-pointer ${
                    category === c
                      ? 'bg-[#1f4fa3] text-white shadow-[3px_3px_0_#15131a]'
                      : 'bg-[#fbf7ef] text-[#15131a] hover:bg-[#f6c445]'
                  }`}
                >
                  {CATEGORY_SHORT[c]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#1f4fa3]">
              2. Event &amp; venue
            </div>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                category === 'Movies'
                  ? 'Movie name (e.g. Interstellar IMAX 70mm)'
                  : category === 'Restaurants'
                  ? 'Restaurant name (e.g. Onda Kitchen — Rooftop Table)'
                  : 'Event, concert, court or appointment name'
              }
              className="dl-input font-bold"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Venue / Cinema / Hotel" className="dl-input" />
              <input value={area} onChange={(e) => setArea(e.target.value)} placeholder="Area / Neighborhood" className="dl-input" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input type="datetime-local" value={startInput} onChange={(e) => setStartInput(e.target.value)} className="dl-input" />
              <input type="number" min={1} max={12} value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))} className="dl-input tabular" placeholder="Qty" />
              <label className="flex items-center gap-2 rounded-[6px] border-2 border-[#15131a] bg-[#fbf7ef] px-3 py-2 text-xs font-bold cursor-pointer">
                <input type="checkbox" checked={allowSplit} onChange={(e) => setAllowSplit(e.target.checked)} className="h-4 w-4 accent-[#d7263d]" />
                Split single seats
              </label>
            </div>
          </div>

          {/* Category-Specific Box */}
          <div className="rounded-[6px] border-2 border-dashed border-[#15131a] bg-[#f6c445]/25 p-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#15131a]">
              3. {category} details
            </div>
            {category === 'Movies' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input value={format} onChange={(e) => setFormat(e.target.value)} placeholder="Format (IMAX, Dolby, 4DX)" className="dl-input" />
                <input value={language} onChange={(e) => setLanguage(e.target.value)} placeholder="Language" className="dl-input" />
                <input value={screen} onChange={(e) => setScreen(e.target.value)} placeholder="Screen / Audi (e.g. Audi 3)" className="dl-input" />
                <input value={seats} onChange={(e) => setSeats(e.target.value)} placeholder="Seats (e.g. F11, F12)" className="dl-input" />
                <input value={ticketApp} onChange={(e) => setTicketApp(e.target.value)} placeholder="App (BookMyShow, District, PVR...)" className="dl-input sm:col-span-2" />
              </div>
            )}
            {category === 'Concerts & Events' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input value={artist} onChange={(e) => setArtist(e.target.value)} placeholder="Artist / Headliner" className="dl-input" />
                <input value={section} onChange={(e) => setSection(e.target.value)} placeholder="Section / Row / Seats" className="dl-input" />
                <input value={gate} onChange={(e) => setGate(e.target.value)} placeholder="Entry Gate" className="dl-input" />
                <input value={doorsOpen} onChange={(e) => setDoorsOpen(e.target.value)} placeholder="Doors Open (e.g. 18:30)" className="dl-input" />
              </div>
            )}
            {category === 'Restaurants' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input value={cuisine} onChange={(e) => setCuisine(e.target.value)} placeholder="Cuisine" className="dl-input" />
                <input value={tableArea} onChange={(e) => setTableArea(e.target.value)} placeholder="Area (Rooftop, Booth)" className="dl-input" />
                <input type="number" min={0} value={depositIncluded} onChange={(e) => setDepositIncluded(Number(e.target.value))} placeholder="Deposit / Cover (₹)" className="dl-input" />
              </div>
            )}
            {category === 'Sports & Courts' && (
              <input value={courtNumber} onChange={(e) => setCourtNumber(e.target.value)} placeholder="Court # & equipment info" className="dl-input" />
            )}
            {category === 'Travel & Hotels' && (
              <input value={roomType} onChange={(e) => setRoomType(e.target.value)} placeholder="Room type / Train seat" className="dl-input" />
            )}
            {(category === 'Salon & Clinics' || category === 'Classes & Studios' || category === 'Exams & Official') && (
              <input value={hostName} onChange={(e) => setHostName(e.target.value)} placeholder="Doctor / Stylist / Instructor / Center" className="dl-input" />
            )}
          </div>

          <div className="space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#1f4fa3]">4. Price &amp; handover</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([['instant', 'Buy now'], ['free', 'Give free'], ['offer', 'Take offers'], ['swap', 'Swap']] as const).map(([id, label]) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => {
                    setMode(id);
                    if (id === 'free') setPrice(0);
                  }}
                  className={`rounded-[6px] border-2 border-[#15131a] py-2 text-xs font-bold cursor-pointer ${
                    mode === id ? 'bg-[#f6c445] shadow-[3px_3px_0_#15131a]' : 'bg-[#fbf7ef]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-[#15131a]/70">Original price (₹)</label>
                <input type="number" min={0} value={originalPrice} onChange={(e) => setOriginalPrice(Number(e.target.value))} className="dl-input mt-1 font-display text-2xl" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#15131a]/70">Your price (₹)</label>
                <input type="number" min={0} disabled={mode === 'free'} value={effectivePrice} onChange={(e) => setPrice(Number(e.target.value))} className="dl-input mt-1 font-display text-2xl text-[#d7263d]" />
              </div>
            </div>
            {mode === 'swap' && (
              <input value={swapFor} onChange={(e) => setSwapFor(e.target.value)} placeholder="What would you swap for?" className="dl-input" />
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select value={handover} onChange={(e) => setHandover(e.target.value as HandoverMethod)} className="dl-input">
                <option>QR Ticket Transfer</option>
                <option>Booking App Transfer</option>
                <option>Name Change at Venue</option>
                <option>Meet at Entrance</option>
              </select>
              <input value={bookingRef} onChange={(e) => setBookingRef(e.target.value)} placeholder="Booking ref (hidden until claimed)" className="dl-input" />
            </div>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[6px] border-2 border-dashed border-[#15131a] bg-[#fbf7ef] py-4 text-xs font-bold hover:bg-[#f6c445]/35">
              <Upload className="h-4 w-4" />
              {proofFileName ? `Attached: ${proofFileName}` : 'Attach screenshot (optional)'}
              <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => setProofFileName(e.target.files?.[0]?.name || '')} />
            </label>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Short note for buyer..." className="dl-input" />
          </div>

          <button type="submit" className="dl-btn dl-btn-red !w-full !py-3.5 !text-base">
            Publish listing
          </button>
        </div>

        {/* Sticky Live Card Preview */}
        <aside className="md:sticky md:top-[120px] h-fit space-y-3">
          <div className="dl-mark text-[#15131a]/70">LIVE CARD PREVIEW</div>
          <div className="dl-card tilt-featured bg-[#f6c445]/35 p-5">
            <div className="flex items-start justify-between">
              <span className="rounded border-2 border-[#15131a] bg-[#15131a] px-2 py-0.5 text-[10px] font-bold text-[#f6c445]">
                {CATEGORY_SHORT[category]}
              </span>
              <Ticket className="h-5 w-5 text-[#d7263d]" />
            </div>
            <h3 className="mt-3 font-display text-[1.7rem] leading-tight text-[#15131a]">
              {title || 'Your ticket or table title'}
            </h3>
            <p className="mt-1 text-xs font-semibold text-[#15131a]/75">
              {venue || 'Venue'} · {area}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {category === 'Movies' && format && <span className="rounded border-2 border-[#15131a] bg-white px-2 py-0.5 text-[10px] font-bold">{format}</span>}
              {category === 'Movies' && seats && <span className="rounded border-2 border-[#15131a] bg-[#ff8fb1] px-2 py-0.5 text-[10px] font-bold">Seats {seats}</span>}
              {category === 'Restaurants' && tableArea && <span className="rounded border-2 border-[#15131a] bg-white px-2 py-0.5 text-[10px] font-bold">{tableArea}</span>}
              {category === 'Concerts & Events' && section && <span className="rounded border-2 border-[#15131a] bg-white px-2 py-0.5 text-[10px] font-bold">{section}</span>}
            </div>
            <div className="mt-5 flex items-end justify-between border-t-2 border-dashed border-[#15131a]/30 pt-3">
              <div>
                <div className="font-display text-3xl text-[#15131a]">
                  {effectivePrice === 0 ? 'FREE' : formatMoney(effectivePrice)}
                </div>
                {originalPrice > effectivePrice && (
                  <div className="text-[11px] font-bold text-[#2f9e7a]">-{disc}% off face value</div>
                )}
              </div>
              <QrCodeSvg value={title || 'SlotShare'} size={74} />
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
};
