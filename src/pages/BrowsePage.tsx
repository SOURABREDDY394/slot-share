import React, { useMemo, useState } from 'react';
import { BellPlus, Search } from 'lucide-react';
import { TicketStubCard } from '../components/TicketStubCard';
import { useSlotShare } from '../context/SlotShareContext';
import type { SaleMode } from '../types';
import { ALL_CATEGORIES, CATEGORY_SHORT } from '../utils/format';

export const BrowsePage: React.FC = () => {
  const { state, browseCategory, setBrowseCategory, createAlert } = useSlotShare();
  const [query, setQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<SaleMode | 'all'>('all');
  const [sort, setSort] = useState<'soonest' | 'cheapest' | 'newest'>('soonest');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.slots
      .filter((s) => s.status === 'available')
      .filter((s) => browseCategory === 'All' || s.category === browseCategory)
      .filter((s) => modeFilter === 'all' || s.mode === modeFilter)
      .filter(
        (s) =>
          !q ||
          s.title.toLowerCase().includes(q) ||
          s.venue.toLowerCase().includes(q) ||
          s.area.toLowerCase().includes(q) ||
          (s.details.seats || '').toLowerCase().includes(q) ||
          (s.details.format || '').toLowerCase().includes(q) ||
          (s.details.cuisine || '').toLowerCase().includes(q),
      )
      .sort((a, b) => {
        if (sort === 'cheapest') return a.price - b.price;
        if (sort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        return new Date(a.startAt).getTime() - new Date(b.startAt).getTime();
      });
  }, [state.slots, browseCategory, modeFilter, query, sort]);

  return (
    <div className="min-h-screen bg-[#fbf7ef] pb-24 lg:pb-20">
      <div className="border-b-[2.5px] border-[#15131a] bg-[#f6c445] py-10">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-4 px-4 md:flex-row md:items-end md:justify-between md:px-6">
          <div>
            <span className="dl-mark text-[#15131a]/75">BROWSE LISTINGS</span>
            <h1 className="dl-h2 mt-1 text-[#15131a]">
              {browseCategory === 'All' ? 'All open tickets & tables' : browseCategory}
            </h1>
          </div>
          <button
            onClick={() =>
              createAlert(
                `${browseCategory === 'All' ? 'Any drop' : browseCategory} alert`,
                browseCategory,
                query || 'Any',
                3000,
              )
            }
            className="dl-btn dl-btn-paper !py-2 !text-xs"
          >
            <BellPlus className="h-4 w-4 text-[#d7263d]" /> Save alert
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-[1380px] px-4 pt-6 md:px-6">
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...ALL_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setBrowseCategory(cat)}
              className={`rounded-full border-2 border-[#15131a] px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                browseCategory === cat
                  ? 'bg-[#1f4fa3] text-white'
                  : 'bg-white text-[#15131a] hover:bg-[#f6c445]'
              }`}
            >
              {cat === 'All' ? 'All' : CATEGORY_SHORT[cat]}
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#15131a]/50" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movie, cinema, artist, restaurant, seats..."
              className="dl-input !pl-10"
            />
          </div>
          <select value={modeFilter} onChange={(e) => setModeFilter(e.target.value as SaleMode | 'all')} className="dl-input !w-auto font-bold">
            <option value="all">All types</option>
            <option value="instant">Buy now</option>
            <option value="free">Free</option>
            <option value="offer">Offer</option>
            <option value="swap">Swap</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as 'soonest' | 'cheapest' | 'newest')} className="dl-input !w-auto font-bold">
            <option value="soonest">Starting soonest</option>
            <option value="cheapest">Lowest price</option>
            <option value="newest">Just posted</option>
          </select>
        </div>

        <div className="mt-8">
          {items.length === 0 ? (
            <div className="dl-card bg-white py-14 text-center">
              <div className="font-display text-2xl text-[#15131a]">No matches right now</div>
              <p className="mt-1 text-sm text-[#15131a]/70">Try another category or save an alert above.</p>
            </div>
          ) : (
            <div className="pojagi-frame grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {items.map((slot, i) => (
                <TicketStubCard key={slot.id} slot={slot} tintIndex={i} inPojagi />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
