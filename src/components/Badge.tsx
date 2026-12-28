import React from 'react';
import type { SaleMode, SlotStatus } from '../types';

export const ModeTag: React.FC<{ mode: SaleMode }> = ({ mode }) => {
  if (mode === 'free') {
    return (
      <span className="inline-block rounded border-2 border-[#15131a] bg-[#2f9e7a] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
        FREE
      </span>
    );
  }
  if (mode === 'swap') {
    return (
      <span className="inline-block rounded border-2 border-[#15131a] bg-[#f6c445] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#15131a]">
        SWAP OK
      </span>
    );
  }
  if (mode === 'offer') {
    return (
      <span className="inline-block rounded border-2 border-[#15131a] bg-[#ff8fb1] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#15131a]">
        OFFER
      </span>
    );
  }
  return null;
};

export const StatusTag: React.FC<{ status: SlotStatus }> = ({ status }) => {
  const map: Record<SlotStatus, string> = {
    available: 'bg-[#2f9e7a] text-white',
    confirmed: 'bg-[#1f4fa3] text-white',
    completed: 'bg-[#15131a] text-[#fbf7ef]',
    reserved: 'bg-[#f6c445] text-[#15131a]',
    paused: 'bg-[#fbf7ef] text-[#15131a]',
    disputed: 'bg-[#d7263d] text-white',
  };
  const label = status === 'available' ? 'OPEN' : status === 'confirmed' ? 'CLAIMED' : status === 'completed' ? 'DONE' : status.toUpperCase();
  return (
    <span className={`inline-block rounded border-2 border-[#15131a] px-2 py-0.5 text-[10px] font-bold tracking-wider ${map[status]}`}>
      {label}
    </span>
  );
};
