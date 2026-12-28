import React, { useEffect, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Copy,
  Heart,
  MapPin,
  MessageSquare,
  Send,
  Star,
  X,
} from 'lucide-react';
import { useSlotShare } from '../context/SlotShareContext';
import {
  CATEGORY_SHORT,
  buildTransferNote,
  downloadIcsFile,
  formatDateTime,
  formatMoney,
  formatRelative,
  savingsPct,
} from '../utils/format';
import { ModeTag, StatusTag } from './Badge';
import { QrCodeSvg } from './QrCodeSvg';

type ModalTab = 'details' | 'ticket' | 'offer' | 'chat';

export const TicketModal: React.FC = () => {
  const {
    state,
    currentUser,
    activeSlot,
    openSlot,
    toggleSave,
    buySlot,
    sendOffer,
    confirmPin,
    sendMessage,
    addReview,
    notify,
  } = useSlotShare();

  const [tab, setTab] = useState<ModalTab>('details');
  const [qty, setQty] = useState(1);
  const [offerAmount, setOfferAmount] = useState(0);
  const [offerMsg, setOfferMsg] = useState('');
  const [swapSlotId, setSwapSlotId] = useState('');
  const [chatText, setChatText] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  useEffect(() => {
    if (!activeSlot) return;
    setQty(1);
    setOfferAmount(Math.max(5, Math.round(activeSlot.price * 0.85)));
    setTab(activeSlot.status === 'confirmed' || activeSlot.status === 'completed' ? 'ticket' : 'details');
  }, [activeSlot?.id]);

  if (!activeSlot) return null;

  const seller = state.users.find((u) => u.id === activeSlot.sellerId);
  const buyer = activeSlot.buyerId ? state.users.find((u) => u.id === activeSlot.buyerId) : undefined;
  const isSeller = activeSlot.sellerId === currentUser.id;
  const isBuyer = activeSlot.buyerId === currentUser.id;
  const unlocked = isSeller || isBuyer;
  const isSaved = state.savedIds.includes(activeSlot.id);
  const msgs = state.messages.filter((m) => m.slotId === activeSlot.id);
  const mySwapItems = state.slots.filter(
    (s) => s.sellerId === currentUser.id && s.status === 'available' && s.id !== activeSlot.id,
  );

  const unit = activeSlot.allowSplit && activeSlot.quantity > 1 ? activeSlot.price / activeSlot.quantity : activeSlot.price;
  const total = activeSlot.allowSplit ? Math.round(unit * qty * 100) / 100 : activeSlot.price;
  const disc = savingsPct(activeSlot.originalPrice, activeSlot.price);

  const copy = (k: string, val: string, label: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopied(k);
    notify(`Copied ${label}`, undefined, 'ok');
    window.setTimeout(() => setCopied(null), 1500);
  };

  const d = activeSlot.details;
  const specRows: { label: string; value: string }[] = [
    ...(d.format ? [{ label: 'Format', value: d.format }] : []),
    ...(d.language ? [{ label: 'Language', value: d.language }] : []),
    ...(d.screen ? [{ label: 'Screen / Hall', value: d.screen }] : []),
    ...(d.seats ? [{ label: 'Seat Numbers', value: d.seats }] : []),
    ...(d.runtime ? [{ label: 'Runtime', value: d.runtime }] : []),
    ...(d.rating ? [{ label: 'Rating', value: d.rating }] : []),
    ...(d.artist ? [{ label: 'Artist / Show', value: d.artist }] : []),
    ...(d.section ? [{ label: 'Section / Row', value: d.section }] : []),
    ...(d.gate ? [{ label: 'Entry Gate', value: d.gate }] : []),
    ...(d.doorsOpen ? [{ label: 'Doors Open', value: d.doorsOpen }] : []),
    ...(d.cuisine ? [{ label: 'Cuisine', value: d.cuisine }] : []),
    ...(d.tableArea ? [{ label: 'Seating Area', value: d.tableArea }] : []),
    ...(d.partySize ? [{ label: 'Party Size', value: `${d.partySize} Guests` }] : []),
    ...(d.depositIncluded ? [{ label: 'Prepaid Deposit', value: formatMoney(d.depositIncluded) }] : []),
    ...(d.courtNumber ? [{ label: 'Court', value: d.courtNumber }] : []),
    ...(d.equipment ? [{ label: 'Equipment', value: d.equipment }] : []),
    ...(d.roomType ? [{ label: 'Room Type', value: d.roomType }] : []),
    ...(d.nights ? [{ label: 'Stay', value: `${d.nights} Night(s)` }] : []),
    ...(d.checkOut ? [{ label: 'Check-Out', value: d.checkOut }] : []),
    ...(d.hostName ? [{ label: 'With', value: d.hostName }] : []),
    ...(d.ticketApp ? [{ label: 'App', value: d.ticketApp }] : []),
    ...(d.checklist ? [{ label: 'What to Bring', value: d.checklist }] : []),
    { label: 'Handover', value: activeSlot.handover },
  ];

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-[#15131a]/70 p-3 md:p-6 backdrop-blur-xs"
      onClick={() => openSlot(null)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeSlot.title}
        className="flex max-h-[94dvh] w-full max-w-[880px] flex-col overflow-hidden rounded-[6px] border-[3px] border-[#15131a] bg-[#fbf7ef] shadow-[6px_6px_0_#15131a] md:shadow-[10px_10px_0_#15131a]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="saek-strip shrink-0" />
        {/* Header */}
        <div className="border-b-[2.5px] border-[#15131a] bg-[#1f4fa3] px-5 pt-4 pb-3 text-[#fbf7ef]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border-2 border-[#15131a] bg-[#f6c445] px-2 py-0.5 text-[10px] font-bold text-[#15131a]">
                  {CATEGORY_SHORT[activeSlot.category]} · {activeSlot.code}
                </span>
                <StatusTag status={activeSlot.status} />
                <ModeTag mode={activeSlot.mode} />
              </div>
              <h2 className="mt-2 font-display text-[1.9rem] md:text-[2.4rem] leading-[1] text-white">
                {activeSlot.title}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#fbf7ef]/90">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#f6c445]" />
                  {activeSlot.venue}, {activeSlot.address}
                </span>
                <span className="rounded bg-[#15131a] px-2 py-0.5 font-bold text-[#f6c445] tabular">
                  {formatDateTime(activeSlot.startAt)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => toggleSave(activeSlot.id)}
                className={`dl-heart ${isSaved ? 'on' : ''}`}
                title="Save"
              >
                <Heart className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={() => openSlot(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#15131a] bg-[#fbf7ef] text-[#15131a] hover:bg-[#f6c445] cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 flex gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'details', label: 'Details' },
                { id: 'ticket', label: 'Ticket & QR' },
                { id: 'offer', label: 'Offer / Swap' },
                { id: 'chat', label: `Chat (${msgs.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-t-[6px] border-2 border-b-0 border-[#15131a] px-4 py-1.5 text-xs font-bold transition cursor-pointer shrink-0 ${
                  tab === t.id
                    ? 'bg-[#fbf7ef] text-[#15131a]'
                    : 'bg-[#15131a]/40 text-[#fbf7ef] hover:bg-[#f6c445] hover:text-[#15131a]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6">
          {tab === 'details' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="rounded-[6px] border-2 border-[#15131a] bg-white p-3 shadow-[3px_3px_0_#15131a]"
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#1f4fa3]">
                        {row.label}
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-[#15131a]">{row.value}</div>
                    </div>
                  ))}
                </div>

                <div className="rounded-[6px] border-2 border-dashed border-[#15131a]/50 bg-[#f6c445]/25 p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#15131a]/70">
                    Note from seller
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#15131a]">{activeSlot.notes}</p>
                  {activeSlot.swapFor && (
                    <p className="mt-2 inline-block rounded bg-[#f6c445] px-2.5 py-1 text-xs font-bold text-[#15131a]">
                      Swap wanted: {activeSlot.swapFor}
                    </p>
                  )}
                </div>

                {seller && (
                  <div className="dl-card flex items-center gap-3.5 bg-white p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#15131a] bg-[#2f9e7a] font-display text-lg text-white">
                      {seller.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm text-[#15131a]">{seller.name}</div>
                      <div className="text-xs text-[#15131a]/70">
                        {seller.completedTransfers} transfers ·{' '}
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#15131a]">
                          <Star className="h-3 w-3 fill-[#f6c445] text-[#15131a]" /> {seller.rating}
                        </span>
                      </div>
                    </div>
                    <button onClick={() => setTab('chat')} className="dl-btn dl-btn-yellow !py-1.5 !px-3 !text-xs">
                      <MessageSquare className="h-3.5 w-3.5" /> Message
                    </button>
                  </div>
                )}
              </div>

              {/* Right Claim Box */}
              <div className="dl-card flex flex-col justify-between gap-5 bg-[#f6c445]/35 p-5">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-[3.1rem] leading-none text-[#15131a] tabular">
                      {activeSlot.price === 0 ? 'FREE' : formatMoney(total)}
                    </span>
                    {disc > 0 && (
                      <span className="rounded border-2 border-[#15131a] bg-[#d7263d] px-2 py-0.5 text-xs font-bold text-white">
                        -{disc}%
                      </span>
                    )}
                  </div>
                  {activeSlot.originalPrice > activeSlot.price && (
                    <div className="text-xs font-semibold text-[#15131a]/65">
                      Face value: <span className="line-through">{formatMoney(activeSlot.originalPrice)}</span>
                    </div>
                  )}

                  {activeSlot.allowSplit && activeSlot.quantityAvailable > 1 && activeSlot.status === 'available' && (
                    <div className="mt-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#15131a]/75 mb-1.5">
                        Tickets ({formatMoney(unit)} each)
                      </div>
                      <div className="flex gap-1.5">
                        {Array.from({ length: activeSlot.quantityAvailable }, (_, i) => i + 1).map((n) => (
                          <button
                            key={n}
                            onClick={() => setQty(n)}
                            className={`flex-1 rounded border-2 border-[#15131a] py-1.5 text-sm font-bold cursor-pointer ${
                              qty === n ? 'bg-[#15131a] text-[#f6c445]' : 'bg-white text-[#15131a]'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 space-y-1.5 border-t-2 border-dashed border-[#15131a]/30 pt-3 text-xs font-semibold">
                    <div className="flex justify-between">
                      <span className="text-[#15131a]/70">Booking ref</span>
                      <span className="font-bold text-[#15131a]">
                        {unlocked ? activeSlot.bookingRef : activeSlot.bookingRefMasked}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#15131a]/70">Wallet balance</span>
                      <span className="font-bold text-[#2f9e7a] tabular">{formatMoney(currentUser.walletBalance)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {activeSlot.status !== 'available' ? (
                    <button onClick={() => setTab('ticket')} className="dl-btn dl-btn-ink !w-full">
                      Open Ticket &amp; QR
                    </button>
                  ) : isSeller ? (
                    <div className="rounded border-2 border-[#15131a] bg-white p-3 text-center text-xs font-bold text-[#15131a]">
                      This is your listing!
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          if (buySlot(activeSlot.id, qty)) setTab('ticket');
                        }}
                        className="dl-btn dl-btn-red !w-full !py-3"
                      >
                        {activeSlot.price === 0 ? 'Claim free ticket' : `Grab for ${formatMoney(total)}`}
                      </button>
                      <button onClick={() => setTab('offer')} className="dl-btn dl-btn-paper !w-full">
                        Make offer or swap
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'ticket' && (
            <div className="space-y-5">
              <div className="dl-card bg-white p-6">
                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto]">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="rounded border-2 border-[#15131a] bg-[#f6c445] px-2 py-0.5">
                        ADMIT {activeSlot.quantity}
                      </span>
                      <span className="text-[#1f4fa3]">{activeSlot.code}</span>
                    </div>
                    <h3 className="font-display text-[2rem] leading-tight text-[#15131a]">
                      {activeSlot.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#15131a]/75">
                      {activeSlot.venue} · {formatDateTime(activeSlot.startAt)}
                    </p>
                    {d.seats && (
                      <div className="inline-block rounded border-2 border-[#15131a] bg-[#ff8fb1]/45 px-3 py-1 text-xs font-bold text-[#15131a]">
                        {d.screen ? `${d.screen} · ` : ''}Seats {d.seats}
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-4 border-t-2 border-dashed border-[#15131a]/30 pt-3">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#15131a]/60">Booking Ref</div>
                        <div className="mt-0.5 flex items-center gap-2 text-base font-bold text-[#15131a]">
                          {unlocked ? activeSlot.bookingRef : activeSlot.bookingRefMasked}
                          {unlocked && (
                            <button onClick={() => copy('ref', activeSlot.bookingRef, 'ref')} className="text-[#1f4fa3] cursor-pointer">
                              {copied === 'ref' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                            </button>
                          )}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#15131a]/60">Check-in PIN</div>
                        <div className="mt-0.5 flex items-center gap-2 text-base font-bold text-[#d7263d]">
                          {unlocked ? activeSlot.pinCode : '••••••'}
                          {unlocked && (
                            <button onClick={() => copy('pin', activeSlot.pinCode, 'PIN')} className="text-[#d7263d] cursor-pointer">
                              {copied === 'pin' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        onClick={() => {
                          downloadIcsFile(activeSlot);
                          notify('Calendar invite downloaded', undefined, 'ok');
                        }}
                        className="dl-btn dl-btn-paper !py-1.5 !px-3 !text-xs"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" /> Add to calendar
                      </button>
                      {unlocked && (
                        <button
                          onClick={() =>
                            copy(
                              'msg',
                              buildTransferNote(activeSlot, buyer?.name || currentUser.name, seller?.name || 'Seller'),
                              'transfer note',
                            )
                          }
                          className="dl-btn dl-btn-yellow !py-1.5 !px-3 !text-xs"
                        >
                          <Copy className="h-3.5 w-3.5" /> Copy transfer message
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <QrCodeSvg value={`${activeSlot.code}:${activeSlot.pinCode}`} size={132} />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#15131a]/70">
                      {unlocked ? 'Ready to scan' : 'Grab to unlock'}
                    </span>
                  </div>
                </div>
              </div>

              {activeSlot.status === 'confirmed' && (
                <div className="dl-card bg-[#2f9e7a]/20 p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#15131a] mb-2">
                    Confirm handover with 6-digit PIN
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder={unlocked ? `Enter ${activeSlot.pinCode}` : '6-digit PIN'}
                      className="dl-input tabular font-bold"
                      maxLength={6}
                    />
                    <button onClick={() => confirmPin(activeSlot.id, pinInput)} className="dl-btn dl-btn-jade shrink-0">
                      Confirm &amp; Pay
                    </button>
                  </div>
                </div>
              )}

              {activeSlot.status === 'completed' && seller && !isSeller && (
                <div className="dl-card bg-white p-4 space-y-2">
                  <div className="text-xs font-bold text-[#15131a]">Rate {seller.name}</div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((r) => (
                      <button key={r} onClick={() => setRevRating(r)} className="cursor-pointer">
                        <Star className={`h-5 w-5 ${r <= revRating ? 'fill-[#f6c445] text-[#15131a]' : 'text-[#15131a]/25'}`} />
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      placeholder="How smooth was it?"
                      className="dl-input"
                    />
                    <button
                      onClick={() => {
                        addReview(seller.id, activeSlot.title, revRating, revComment || 'Easy handover!');
                        setRevComment('');
                      }}
                      className="dl-btn dl-btn-red shrink-0"
                    >
                      Post
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'offer' && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="dl-card bg-white p-5 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#1f4fa3]">Make an offer</div>
                <input
                  type="number"
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(Number(e.target.value))}
                  className="dl-input font-display text-3xl"
                />
                <input
                  value={offerMsg}
                  onChange={(e) => setOfferMsg(e.target.value)}
                  placeholder="Message to seller..."
                  className="dl-input"
                />
                <button
                  onClick={() => {
                    sendOffer({
                      slotId: activeSlot.id,
                      type: 'offer',
                      amount: offerAmount,
                      message: offerMsg || `Offering ${formatMoney(offerAmount)}.`,
                    });
                    setOfferMsg('');
                  }}
                  className="dl-btn dl-btn-red !w-full"
                >
                  Send offer
                </button>
              </div>
              <div className="dl-card bg-[#f6c445]/30 p-5 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#15131a]">Swap a ticket</div>
                {mySwapItems.length === 0 ? (
                  <p className="text-xs text-[#15131a]/75">Post one of your own listings first to propose a swap.</p>
                ) : (
                  <select
                    value={swapSlotId}
                    onChange={(e) => setSwapSlotId(e.target.value)}
                    className="dl-input"
                  >
                    <option value="">Choose your listing...</option>
                    {mySwapItems.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.title} ({formatMoney(x.price)})
                      </option>
                    ))}
                  </select>
                )}
                <button
                  disabled={!swapSlotId}
                  onClick={() => {
                    sendOffer({
                      slotId: activeSlot.id,
                      type: 'swap',
                      swapSlotId,
                      message: offerMsg || 'Want to swap?',
                    });
                  }}
                  className="dl-btn dl-btn-ink !w-full"
                >
                  Propose swap
                </button>
              </div>
            </div>
          )}

          {tab === 'chat' && (
            <div className="dl-card flex h-[360px] flex-col overflow-hidden bg-white">
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#fbf7ef]">
                {msgs.length === 0 && (
                  <p className="py-10 text-center text-xs text-[#15131a]/60">
                    Ask about seats, transfer app, or meeting time.
                  </p>
                )}
                {msgs.map((m) =>
                  m.kind === 'system' ? (
                    <div key={m.id} className="text-center">
                      <span className="inline-block rounded-full border-2 border-[#15131a] bg-[#f6c445] px-3 py-0.5 text-[11px] font-bold">
                        {m.text}
                      </span>
                    </div>
                  ) : (
                    <div key={m.id} className={`flex ${m.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[78%] rounded-[6px] border-2 border-[#15131a] px-3.5 py-2 text-sm shadow-[3px_3px_0_#15131a] ${
                          m.senderId === currentUser.id ? 'bg-[#1f4fa3] text-white' : 'bg-white text-[#15131a]'
                        }`}
                      >
                        <p>{m.text}</p>
                        <div className="mt-0.5 text-[10px] opacity-70">{formatRelative(m.at)}</div>
                      </div>
                    </div>
                  ),
                )}
              </div>
              <div className="flex gap-2 border-t-[2.5px] border-[#15131a] bg-white p-3">
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && chatText.trim()) {
                      sendMessage(activeSlot.id, chatText);
                      setChatText('');
                    }
                  }}
                  placeholder="Write a message..."
                  className="dl-input"
                />
                <button
                  onClick={() => {
                    sendMessage(activeSlot.id, chatText);
                    setChatText('');
                  }}
                  className="dl-btn dl-btn-red !px-4"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
