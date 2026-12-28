import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useSlotShare } from '../context/SlotShareContext';
import { CATEGORY_SHORT, formatDateTime, formatMoney } from '../utils/format';

export const CommandPalette: React.FC = () => {
  const { state, searchOpen, setSearchOpen, openSlot, openBrowse, setView } = useSlotShare();
  const [q, setQ] = useState('');

  const matches = useMemo(() => {
    const query = q.trim().toLowerCase();
    return state.slots
      .filter(
        (s) =>
          !query ||
          s.title.toLowerCase().includes(query) ||
          s.venue.toLowerCase().includes(query) ||
          s.category.toLowerCase().includes(query) ||
          s.area.toLowerCase().includes(query) ||
          (s.details.seats || '').toLowerCase().includes(query) ||
          (s.details.cuisine || '').toLowerCase().includes(query),
      )
      .slice(0, 7);
  }, [state.slots, q]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-[#15131a]/70 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-[620px] overflow-hidden rounded-[6px] border-[3px] border-[#15131a] bg-[#fbf7ef] shadow-[8px_8px_0_#15131a]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b-[2.5px] border-[#15131a] bg-[#f6c445] px-4 py-3">
          <Search className="h-4.5 w-4.5 text-[#15131a]" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search movies, concerts, restaurants, seats..."
            className="w-full bg-transparent text-sm font-bold text-[#15131a] placeholder:text-[#15131a]/60 focus:outline-none"
          />
          <button onClick={() => setSearchOpen(false)} className="cursor-pointer">
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="max-h-[400px] overflow-y-auto divide-y-2 divide-[#15131a]/15">
          {matches.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                openSlot(s.id);
                setSearchOpen(false);
              }}
              className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition hover:bg-[#ff8fb1]/25 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#d7263d]">
                  {CATEGORY_SHORT[s.category]} · {formatDateTime(s.startAt)}
                </div>
                <div className="truncate font-display text-xl text-[#15131a]">{s.title}</div>
                <div className="truncate text-xs font-medium text-[#15131a]/75">
                  {s.venue} {s.details.seats ? `· Seats ${s.details.seats}` : ''}
                </div>
              </div>
              <div className="font-display text-2xl text-[#15131a] shrink-0">
                {s.price === 0 ? 'FREE' : formatMoney(s.price)}
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-between gap-2 border-t-2 border-[#15131a] bg-[#15131a] px-4 py-2 text-xs font-bold text-[#fbf7ef]">
          <div className="flex gap-3">
            <button onClick={() => { openBrowse('Movies'); setSearchOpen(false); }} className="hover:text-[#f6c445] cursor-pointer">Movies</button>
            <button onClick={() => { openBrowse('Restaurants'); setSearchOpen(false); }} className="hover:text-[#f6c445] cursor-pointer">Restaurants</button>
            <button onClick={() => { setView('post'); setSearchOpen(false); }} className="text-[#f6c445] hover:underline cursor-pointer">+ Post</button>
          </div>
          <span className="opacity-70">ESC</span>
        </div>
      </div>
    </div>
  );
};
