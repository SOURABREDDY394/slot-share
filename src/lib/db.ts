import type {
  AlertItem,
  ChatMessage,
  OfferItem,
  SlotListing,
  UserProfile,
  WalletEntry,
} from '../types';
import { supabase } from './supabase';

/* eslint-disable @typescript-eslint/no-explicit-any */
export function rowToUser(r: any): UserProfile {
  return {
    id: r.id,
    name: r.name,
    handle: r.handle,
    email: r.email ?? undefined,
    city: r.city,
    initials: r.initials,
    memberSince: r.member_since,
    verifiedEmail: Boolean(r.verified_email),
    verifiedPhone: Boolean(r.verified_phone),
    verifiedId: Boolean(r.verified_id),
    completedTransfers: Number(r.completed_transfers ?? 0),
    rating: Number(r.rating ?? 5),
    reviewCount: Number(r.review_count ?? 0),
    walletBalance: Number(r.wallet_balance ?? 0),
    totalSaved: Number(r.total_saved ?? 0),
    totalRecovered: Number(r.total_recovered ?? 0),
    bio: r.bio ?? '',
    reviews: Array.isArray(r.reviews) ? r.reviews : [],
  };
}

export function userToRow(u: UserProfile) {
  return {
    id: u.id,
    name: u.name,
    handle: u.handle,
    email: u.email ?? null,
    city: u.city,
    initials: u.initials,
    member_since: u.memberSince,
    verified_email: u.verifiedEmail,
    verified_phone: u.verifiedPhone,
    verified_id: u.verifiedId,
    completed_transfers: u.completedTransfers,
    rating: u.rating,
    review_count: u.reviewCount,
    wallet_balance: u.walletBalance,
    total_saved: u.totalSaved,
    total_recovered: u.totalRecovered,
    bio: u.bio,
    reviews: u.reviews,
  };
}

export function rowToSlot(r: any): SlotListing {
  return {
    id: r.id,
    code: r.code,
    title: r.title,
    subtitle: r.subtitle ?? undefined,
    category: r.category,
    venue: r.venue,
    address: r.address ?? '',
    area: r.area ?? '',
    city: r.city ?? 'Bengaluru',
    startAt: r.start_at,
    endAt: r.end_at,
    durationMins: Number(r.duration_mins ?? 120),
    quantity: Number(r.quantity ?? 1),
    quantityAvailable: Number(r.quantity_available ?? 1),
    allowSplit: Boolean(r.allow_split),
    originalPrice: Number(r.original_price ?? 0),
    price: Number(r.price ?? 0),
    mode: r.mode,
    swapFor: r.swap_for ?? undefined,
    handover: r.handover,
    bookingRef: r.booking_ref ?? '',
    bookingRefMasked: r.booking_ref_masked ?? '',
    proofFileName: r.proof_file_name ?? undefined,
    notes: r.notes ?? '',
    tags: Array.isArray(r.tags) ? r.tags : [],
    details: r.details && typeof r.details === 'object' ? r.details : {},
    status: r.status,
    sellerId: r.seller_id,
    buyerId: r.buyer_id ?? undefined,
    pinCode: r.pin_code ?? '000000',
    verified: Boolean(r.verified ?? true),
    reason: r.reason ?? undefined,
    createdAt: r.created_at,
  };
}

export function slotToRow(s: SlotListing) {
  return {
    id: s.id,
    code: s.code,
    title: s.title,
    subtitle: s.subtitle ?? null,
    category: s.category,
    venue: s.venue,
    address: s.address,
    area: s.area,
    city: s.city,
    start_at: s.startAt,
    end_at: s.endAt,
    duration_mins: s.durationMins,
    quantity: s.quantity,
    quantity_available: s.quantityAvailable,
    allow_split: s.allowSplit,
    original_price: s.originalPrice,
    price: s.price,
    mode: s.mode,
    swap_for: s.swapFor ?? null,
    handover: s.handover,
    booking_ref: s.bookingRef,
    booking_ref_masked: s.bookingRefMasked,
    proof_file_name: s.proofFileName ?? null,
    notes: s.notes,
    tags: s.tags,
    details: s.details,
    status: s.status,
    seller_id: s.sellerId,
    buyer_id: s.buyerId ?? null,
    pin_code: s.pinCode,
    verified: s.verified,
    reason: s.reason ?? null,
    created_at: s.createdAt,
  };
}

export function rowToOffer(r: any): OfferItem {
  return {
    id: r.id,
    slotId: r.slot_id,
    fromUserId: r.from_user_id,
    type: r.type,
    amount: r.amount != null ? Number(r.amount) : undefined,
    swapSlotId: r.swap_slot_id ?? undefined,
    message: r.message ?? '',
    status: r.status,
    createdAt: r.created_at,
  };
}

export function rowToAlert(r: any): AlertItem {
  return {
    id: r.id,
    label: r.label,
    category: r.category,
    area: r.area,
    maxPrice: Number(r.max_price ?? 0),
    active: Boolean(r.active),
    createdAt: r.created_at,
  };
}

export function rowToMessage(r: any): ChatMessage {
  return {
    id: r.id,
    slotId: r.slot_id,
    senderId: r.sender_id,
    text: r.text,
    kind: r.kind ?? 'user',
    at: r.created_at,
  };
}

export function rowToWallet(r: any): WalletEntry {
  return {
    id: r.id,
    userId: r.user_id,
    type: r.type,
    amount: Number(r.amount ?? 0),
    label: r.label,
    refCode: r.ref_code,
    at: r.created_at,
  };
}

export async function fetchAllFromSupabase() {
  if (!supabase) return { connected: false as const };
  const [profilesRes, slotsRes, offersRes, alertsRes, msgsRes, walletRes, savedRes] =
    await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('slots').select('*').order('created_at', { ascending: false }),
      supabase.from('offers').select('*').order('created_at', { ascending: false }),
      supabase.from('alerts').select('*').order('created_at', { ascending: false }),
      supabase.from('messages').select('*').order('created_at', { ascending: true }),
      supabase.from('wallet_entries').select('*').order('created_at', { ascending: false }),
      supabase.from('saved_slots').select('*'),
    ]);

  if (profilesRes.error || slotsRes.error) {
    return {
      connected: false as const,
      reason: profilesRes.error?.message || slotsRes.error?.message || 'Tables missing',
    };
  }

  return {
    connected: true as const,
    users: (profilesRes.data ?? []).map(rowToUser),
    slots: (slotsRes.data ?? []).map(rowToSlot),
    offers: (offersRes.data ?? []).map(rowToOffer),
    alerts: (alertsRes.data ?? []).map(rowToAlert),
    messages: (msgsRes.data ?? []).map(rowToMessage),
    walletEntries: (walletRes.data ?? []).map(rowToWallet),
    savedRows: savedRes.data ?? [],
  };
}
