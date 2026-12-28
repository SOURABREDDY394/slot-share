import type { SlotCategory, SlotListing } from '../types';

export const ALL_CATEGORIES: SlotCategory[] = [
  'Movies',
  'Concerts & Events',
  'Restaurants',
  'Sports & Courts',
  'Travel & Hotels',
  'Salon & Clinics',
  'Classes & Studios',
  'Exams & Official',
];

export const CATEGORY_SHORT: Record<SlotCategory, string> = {
  Movies: 'MOVIES',
  'Concerts & Events': 'EVENTS',
  Restaurants: 'DINING',
  'Sports & Courts': 'SPORTS',
  'Travel & Hotels': 'TRAVEL',
  'Salon & Clinics': 'HEALTH',
  'Classes & Studios': 'CLASSES',
  'Exams & Official': 'EXAMS',
};

export function formatMoney(amount: number, showSign = false): string {
  const abs = Math.abs(amount);
  const s = abs.toLocaleString('en-US', {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  if (showSign) return amount >= 0 ? `+$${s}` : `-$${s}`;
  return amount < 0 ? `-$${s}` : `$${s}`;
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDayLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const tom = new Date(now);
  tom.setDate(now.getDate() + 1);
  if (d.toDateString() === now.toDateString()) return 'TODAY';
  if (d.toDateString() === tom.toDateString()) return 'TOMORROW';
  return d
    .toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    .toUpperCase();
}

export function formatDateTime(iso: string): string {
  return `${formatDayLabel(iso)} · ${formatTime(iso)}`;
}

export function formatCountdownParts(targetIso: string, nowMs = Date.now()) {
  const diff = Math.max(0, new Date(targetIso).getTime() - nowMs);
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    expired: diff <= 0,
  };
}

export function formatTimeLeft(targetIso: string, nowMs = Date.now()): string {
  const diff = new Date(targetIso).getTime() - nowMs;
  if (diff <= 0) return 'STARTED';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}M LEFT`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}H ${mins % 60}M LEFT`;
  return `${Math.floor(hrs / 24)}D ${hrs % 24}H LEFT`;
}

export function formatRelative(iso: string, nowMs = Date.now()): string {
  const s = Math.max(0, Math.floor((nowMs - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function savingsPct(original: number, current: number): number {
  if (original <= 0) return 0;
  return Math.max(0, Math.round(((original - current) / original) * 100));
}

export function maskRef(ref: string): string {
  const clean = ref.trim().toUpperCase();
  if (clean.length <= 4) return '••••';
  return `${clean.slice(0, 3)}-${'•'.repeat(Math.max(3, clean.length - 5))}${clean.slice(-2)}`;
}

export function randomCode(): string {
  return `SS-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function randomPin(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function buildDetailChips(slot: SlotListing): string[] {
  const d = slot.details;
  const out: string[] = [];
  if (d.format) out.push(d.format);
  if (d.language) out.push(d.language);
  if (d.screen) out.push(d.screen);
  if (d.seats) out.push(`Seats ${d.seats}`);
  if (d.section) out.push(d.section);
  if (d.gate) out.push(d.gate);
  if (d.partySize) out.push(`Table for ${d.partySize}`);
  if (d.depositIncluded) out.push(`$${d.depositIncluded} deposit`);
  if (d.tableArea) out.push(d.tableArea);
  if (d.cuisine) out.push(d.cuisine);
  if (d.courtNumber) out.push(d.courtNumber);
  if (d.roomType) out.push(d.roomType);
  if (d.hostName) out.push(d.hostName);
  if (d.runtime) out.push(d.runtime);
  return out;
}

export function buildQrMatrix(seed: string, size = 21): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const edge = x === 0 || y === 0 || x === 6 || y === 6;
        const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        grid[oy + y][ox + x] = edge || inner;
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(size - 7, 0);
  placeFinder(0, size - 7);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTL = x < 8 && y < 8;
      const inTR = x >= size - 8 && y < 8;
      const inBL = x < 8 && y >= size - 8;
      if (inTL || inTR || inBL) continue;
      if (x === 6 || y === 6) {
        grid[y][x] = (x + y) % 2 === 0;
        continue;
      }
      hash ^= x * 37 + y * 91;
      hash = Math.imul(hash, 16777619);
      grid[y][x] = (hash >>> 0) % 100 < 48;
    }
  }
  return grid;
}

export function downloadIcsFile(slot: SlotListing): void {
  const fmt = (iso: string) =>
    new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SlotShare//EN',
    'BEGIN:VEVENT',
    `UID:${slot.code}@slotshare.app`,
    `DTSTAMP:${fmt(new Date().toISOString())}`,
    `DTSTART:${fmt(slot.startAt)}`,
    `DTEND:${fmt(slot.endAt)}`,
    `SUMMARY:${slot.title} (${slot.code})`,
    `LOCATION:${slot.venue}, ${slot.address}, ${slot.city}`,
    `DESCRIPTION:Ref: ${slot.bookingRef} | PIN: ${slot.pinCode} | ${slot.handover}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slot.code.toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadTextFile(content: string, filename: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function buildTransferNote(slot: SlotListing, buyerName: string, sellerName: string): string {
  return `Hi ${slot.venue},

I can't make it to my booking for ${slot.title} on ${formatDateTime(slot.startAt)} (Ref: ${slot.bookingRef}).
Please transfer the reservation to ${buyerName}, who will attend in my place.

Confirmation PIN: ${slot.pinCode}
Thanks,
${sellerName}`;
}
