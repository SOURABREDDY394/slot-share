import React, { useState } from 'react';
import { Bell, Plus, Trash2 } from 'lucide-react';
import { TicketStubCard } from '../components/TicketStubCard';
import { useSlotShare } from '../context/SlotShareContext';
import type { SlotCategory } from '../types';
import { ALL_CATEGORIES, CATEGORY_SHORT, formatMoney } from '../utils/format';

export const SwapsPage: React.FC = () => {
  const { state, createAlert, toggleAlert, deleteAlert } = useSlotShare();
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<SlotCategory | 'All'>('Movies');
  const [area, setArea] = useState('Any');
  const [maxPrice, setMaxPrice] = useState(1500);

  const swapItems = state.slots.filter((s) => s.status === 'available' && s.mode === 'swap');

  return (
    <div className="min-h-screen bg-[#fbf7ef] pb-24 lg:pb-20">
      <div className="border-b-[2.5px] border-[#15131a] bg-[#2f9e7a] py-10 text-[#fbf7ef]">
        <div className="mx-auto max-w-[1380px] px-4 md:px-6">
          <span className="dl-mark text-[#f6c445]">TRADE &amp; WATCH</span>
          <h1 className="dl-h2 mt-1 text-white">Swaps &amp; alerts</h1>
        </div>
      </div>

      <div className="mx-auto max-w-[1380px] px-4 pt-10 md:px-6 space-y-12">
        <section>
          <h2 className="font-display text-2xl text-[#15131a] mb-4">Open to swap</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {swapItems.map((s, i) => (
              <div key={s.id} className="space-y-2">
                <TicketStubCard slot={s} tintIndex={i} />
                {s.swapFor && (
                  <div className="rounded-[6px] border-2 border-[#15131a] bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-[#15131a] shadow-[3px_3px_0_#15131a]">
                    Swap wanted: {s.swapFor}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createAlert(label, category, area, maxPrice);
              setLabel('');
            }}
            className="dl-card bg-[#f6c445]/35 p-6 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2 font-display text-xl text-[#15131a]">
              <Bell className="h-5 w-5 text-[#d7263d]" /> Create an alert
            </div>
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. IMAX tickets tonight" className="dl-input" />
            <div className="grid grid-cols-2 gap-3">
              <select value={category} onChange={(e) => setCategory(e.target.value as SlotCategory | 'All')} className="dl-input">
                <option value="All">Any</option>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{CATEGORY_SHORT[c]}</option>
                ))}
              </select>
              <input value={area} onChange={(e) => setArea(e.target.value)} placeholder="Area" className="dl-input" />
            </div>
            <div>
              <label className="text-xs font-bold text-[#15131a]">Max price: {formatMoney(maxPrice)}</label>
              <input type="range" min={0} max={8000} step={100} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="mt-1 w-full accent-[#d7263d]" />
            </div>
            <button type="submit" className="dl-btn dl-btn-red !w-full">
              <Plus className="h-4 w-4" /> Save alert
            </button>
          </form>

          <div className="space-y-3">
            <h2 className="font-display text-2xl text-[#15131a]">Saved alerts ({state.alerts.length})</h2>
            {state.alerts.map((a) => (
              <div key={a.id} className={`dl-card flex items-center justify-between gap-4 bg-white p-4 ${a.active ? '' : 'opacity-60'}`}>
                <div>
                  <div className="font-bold text-sm text-[#15131a]">{a.label}</div>
                  <div className="text-xs text-[#15131a]/70">
                    {a.category} · {a.area} · up to {formatMoney(a.maxPrice)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleAlert(a.id)}
                    className={`rounded-full border-2 border-[#15131a] px-3 py-1 text-xs font-bold cursor-pointer ${
                      a.active ? 'bg-[#2f9e7a] text-white' : 'bg-[#fbf7ef] text-[#15131a]'
                    }`}
                  >
                    {a.active ? 'ON' : 'OFF'}
                  </button>
                  <button onClick={() => deleteAlert(a.id)} className="p-1.5 text-[#15131a]/60 hover:text-[#d7263d] cursor-pointer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
