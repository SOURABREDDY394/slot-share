import React, { useState } from 'react';
import { CalendarPlus, Trash2 } from 'lucide-react';
import { StatusTag } from '../components/Badge';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { useSlotShare } from '../context/SlotShareContext';
import { CATEGORY_SHORT, downloadIcsFile, formatDateTime, formatMoney } from '../utils/format';

export const BookingsPage: React.FC = () => {
  const {
    state,
    currentUser,
    openSlot,
    confirmPin,
    deleteSlot,
    respondOffer,
    openBrowse,
    notify,
  } = useSlotShare();

  const [tab, setTab] = useState<'tickets' | 'selling' | 'offers'>('tickets');
  const [pins, setPins] = useState<Record<string, string>>({});

  const myTickets = state.slots.filter((s) => s.buyerId === currentUser.id);
  const myListings = state.slots.filter((s) => s.sellerId === currentUser.id);
  const myOffers = state.offers.filter((o) => {
    const s = state.slots.find((x) => x.id === o.slotId);
    return o.fromUserId === currentUser.id || s?.sellerId === currentUser.id;
  });

  return (
    <div className="min-h-screen bg-[#fbf7ef] pb-24 lg:pb-20">
      <div className="border-b-[2.5px] border-[#15131a] bg-[#1f4fa3] py-10 text-[#fbf7ef]">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-4 md:flex-row md:items-end md:justify-between md:px-6">
          <div>
            <span className="dl-mark text-[#f6c445]">{currentUser.name}</span>
            <h1 className="dl-h2 mt-1 text-white">My tickets &amp; posts</h1>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'tickets', label: `Claimed (${myTickets.length})` },
              { id: 'selling', label: `Posted (${myListings.length})` },
              { id: 'offers', label: `Offers (${myOffers.length})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id as 'tickets' | 'selling' | 'offers')}
                className={`rounded-full border-2 border-[#15131a] px-4 py-1.5 text-xs font-bold cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#f6c445] text-[#15131a] shadow-[3px_3px_0_#15131a]'
                    : 'bg-[#fbf7ef] text-[#15131a]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1320px] px-4 pt-8 md:px-6 space-y-5">
        {tab === 'tickets' &&
          (myTickets.length === 0 ? (
            <div className="dl-card bg-white py-14 text-center">
              <p className="font-bold text-[#15131a]">No claimed tickets yet.</p>
              <button onClick={() => openBrowse('All')} className="dl-btn dl-btn-red mt-4">Browse drops</button>
            </div>
          ) : (
            myTickets.map((s) => (
              <div key={s.id} className="dl-card bg-white p-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border-2 border-[#15131a] bg-[#f6c445] px-2 py-0.5 text-[10px] font-bold">
                      {CATEGORY_SHORT[s.category]} · {s.code}
                    </span>
                    <StatusTag status={s.status} />
                  </div>
                  <h3 className="font-display text-2xl text-[#15131a]">{s.title}</h3>
                  <p className="text-xs font-semibold text-[#15131a]/75">
                    {s.venue} · {formatDateTime(s.startAt)} · Ref: <strong className="text-[#15131a]">{s.bookingRef}</strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="rounded border-2 border-[#15131a] bg-[#d7263d] px-3 py-1 text-xs font-bold text-white">
                      PIN: {s.pinCode}
                    </span>
                    <button
                      onClick={() => {
                        downloadIcsFile(s);
                        notify('Calendar file downloaded', undefined, 'ok');
                      }}
                      className="dl-btn dl-btn-paper !py-1.5 !px-3 !text-xs"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" /> Add .ics
                    </button>
                    <button onClick={() => openSlot(s.id)} className="dl-btn dl-btn-yellow !py-1.5 !px-3 !text-xs">
                      Open ticket
                    </button>
                  </div>
                </div>
                <QrCodeSvg value={`${s.code}:${s.pinCode}`} size={102} />
              </div>
            ))
          ))}

        {tab === 'selling' && (
          <div className="space-y-3">
            {myListings.map((s) => (
              <div key={s.id} className="dl-card bg-white p-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border-2 border-[#15131a] bg-[#f6c445] px-2 py-0.5 text-[10px] font-bold">{s.code}</span>
                    <StatusTag status={s.status} />
                  </div>
                  <div className="font-display text-xl mt-1 text-[#15131a]">{s.title}</div>
                  <div className="text-xs font-medium text-[#15131a]/75">
                    {s.venue} · {s.price === 0 ? 'FREE' : formatMoney(s.price)}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {s.status === 'confirmed' && (
                    <>
                      <input
                        value={pins[s.id] || ''}
                        onChange={(e) => setPins((p) => ({ ...p, [s.id]: e.target.value }))}
                        placeholder={`PIN (${s.pinCode})`}
                        className="dl-input !w-[130px] !py-1.5 text-xs"
                      />
                      <button onClick={() => confirmPin(s.id, pins[s.id] || '')} className="dl-btn dl-btn-jade !py-1.5 !px-3 !text-xs">
                        Release pay
                      </button>
                    </>
                  )}
                  <button onClick={() => openSlot(s.id)} className="dl-btn dl-btn-paper !py-1.5 !px-3 !text-xs">View</button>
                  <button onClick={() => deleteSlot(s.id)} className="p-2 text-[#15131a]/60 hover:text-[#d7263d] cursor-pointer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'offers' && (
          <div className="space-y-3">
            {myOffers.length === 0 ? (
              <p className="py-12 text-center text-sm font-semibold text-[#15131a]/65">No offers yet.</p>
            ) : (
              myOffers.map((o) => {
                const target = state.slots.find((x) => x.id === o.slotId);
                const incoming = target?.sellerId === currentUser.id;
                return (
                  <div key={o.id} className="dl-card bg-white p-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <span className="rounded border-2 border-[#15131a] bg-[#ff8fb1] px-2 py-0.5 text-[10px] font-bold uppercase">
                        {o.type} · {o.status}
                      </span>
                      <div className="font-bold text-sm mt-1.5 text-[#15131a]">{target?.title}</div>
                      <div className="text-xs text-[#15131a]/75">
                        {o.type === 'offer' ? `Offer: ${formatMoney(o.amount || 0)}` : 'Swap request'} — &ldquo;{o.message}&rdquo;
                      </div>
                    </div>
                    {o.status === 'pending' && incoming && (
                      <div className="flex gap-2">
                        <button onClick={() => respondOffer(o.id, 'accepted')} className="dl-btn dl-btn-jade !py-1.5 !px-3 !text-xs">Accept</button>
                        <button onClick={() => respondOffer(o.id, 'declined')} className="dl-btn dl-btn-paper !py-1.5 !px-3 !text-xs">Decline</button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
