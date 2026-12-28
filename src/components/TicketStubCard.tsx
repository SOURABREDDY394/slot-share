import React from 'react';
import { Heart, MapPin, Star } from 'lucide-react';
import { useSlotShare } from '../context/SlotShareContext';
import type { SlotListing } from '../types';
import {
  CATEGORY_SHORT,
  buildDetailChips,
  formatDayLabel,
  formatMoney,
  formatTime,
  savingsPct,
} from '../utils/format';
import { ModeTag } from './Badge';

const TINTS = ['var(--t-pink)', 'var(--t-yellow)', 'var(--t-jade)', 'var(--t-blue)'];

export const TicketStubCard: React.FC<{ slot: SlotListing; tintIndex?: number; inPojagi?: boolean }> = ({
  slot,
  tintIndex = 0,
  inPojagi = false,
}) => {
  const { state, openSlot, toggleSave } = useSlotShare();
  const isSaved = state.savedIds.includes(slot.id);
  const seller = state.users.find((u) => u.id === slot.sellerId);
  const chips = buildDetailChips(slot);
  const disc = savingsPct(slot.originalPrice, slot.price);
  const tint = TINTS[tintIndex % TINTS.length];

  return (
    <article
      onClick={() => openSlot(slot.id)}
      className={`${inPojagi ? 'pojagi-cell' : 'dl-card'} flex h-full flex-col justify-between p-5 cursor-pointer group ${
        slot.isNewDrop ? 'animate-pop-in' : ''
      }`}
      style={{ background: tint }}
    >
      <div className="relative z-10">
        {/* Top Badges & Heart */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-block -rotate-2 rounded border-2 border-[#15131a] bg-[#15131a] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f6c445]">
              {CATEGORY_SHORT[slot.category]}
            </span>
            {disc >= 35 && slot.price > 0 && (
              <span className="inline-block rotate-1 rounded border-2 border-[#15131a] bg-[#d7263d] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                -{disc}%
              </span>
            )}
            <ModeTag mode={slot.mode} />
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleSave(slot.id);
            }}
            className={`dl-heart ${isSaved ? 'on' : ''}`}
            title={isSaved ? 'Remove saved' : 'Save ticket'}
          >
            <Heart className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Date / Time Chip */}
        <div className="mt-3 flex items-center gap-2 text-xs font-bold text-[#15131a]">
          <span className="rounded-full border-2 border-[#15131a] bg-white px-2.5 py-0.5 tabular">
            {formatDayLabel(slot.startAt)} · {formatTime(slot.startAt)}
          </span>
          <span className="opacity-70">{slot.quantityAvailable} left</span>
        </div>

        {/* Title */}
        <h3 className="mt-3 font-display text-[1.58rem] leading-[1.05] text-[#15131a] group-hover:text-[#1f4fa3] transition">
          {slot.title}
        </h3>

        <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#15131a]/80">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#d7263d]" />
          <span className="truncate">
            {slot.venue} · {slot.area}
          </span>
        </p>

        {/* Real Event Details (Seats, Screen, Format, Party Size, Deposit) */}
        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {chips.slice(0, 4).map((c) => (
              <span
                key={c}
                className="rounded border-2 border-[#15131a]/85 bg-white/90 px-2 py-0.5 text-[11px] font-bold text-[#15131a]"
              >
                {c}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Price + Crimson Grab Button */}
      <div className="relative z-10 mt-5 flex items-end justify-between gap-3 border-t-2 border-dashed border-[#15131a]/30 pt-3.5">
        <div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-[#15131a]/75">
            <Star className="h-3.5 w-3.5 fill-[#f6c445] text-[#15131a]" />
            <span>{seller?.rating ?? 4.9}</span>
            <span>· {seller?.name}</span>
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-display text-[1.85rem] leading-none text-[#15131a] tabular">
              {slot.price === 0 ? 'FREE' : formatMoney(slot.price)}
            </span>
            {slot.originalPrice > slot.price && (
              <span className="text-xs font-semibold line-through text-[#15131a]/55 tabular">
                {formatMoney(slot.originalPrice)}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            openSlot(slot.id);
          }}
          className="dl-btn dl-btn-red !py-2 !px-4 !text-xs shrink-0"
        >
          Grab
        </button>
      </div>
    </article>
  );
};
