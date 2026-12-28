import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { EXTRA_DROPS, SEED_STATE } from '../data/seed';
import type {
  AppView,
  AuthMode,
  SlotCategory,
  SlotListing,
  SlotShareState,
  ThemeMode,
  UserProfile,
} from '../types';
import { formatMoney, maskRef, randomCode, randomPin } from '../utils/format';

const STORAGE_KEY = 'slotshare_v3_inr';
const CHANNEL_NAME = 'slotshare_v3_sync';

export interface ToastItem {
  id: string;
  title: string;
  body?: string;
  tone?: 'ok' | 'err' | 'accent';
}

interface CtxValue {
  state: SlotShareState;
  currentUser: UserProfile;
  view: AppView;
  setView: (v: AppView) => void;
  browseCategory: SlotCategory | 'All';
  setBrowseCategory: (c: SlotCategory | 'All') => void;
  openBrowse: (cat?: SlotCategory | 'All') => void;
  activeSlotId: string | null;
  activeSlot: SlotListing | null;
  openSlot: (id: string | null) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  activeThreadId: string | null;
  setActiveThreadId: (id: string | null) => void;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  notify: (title: string, body?: string, tone?: ToastItem['tone']) => void;
  setTheme: (t: ThemeMode) => void;
  switchUser: (id: string) => void;
  authMode: AuthMode;
  signIn: (email: string) => void;
  signUp: (name: string, email: string, city: string) => void;
  continueAsGuest: () => void;
  signOut: () => void;
  openAuthGate: () => void;

  // Actions
  postSlot: (
    input: Omit<SlotListing, 'id' | 'code' | 'sellerId' | 'pinCode' | 'createdAt' | 'bookingRefMasked' | 'status' | 'verified'>,
  ) => SlotListing;
  toggleSave: (id: string) => void;
  buySlot: (id: string, qty?: number) => boolean;
  sendOffer: (payload: {
    slotId: string;
    type: 'offer' | 'swap';
    amount?: number;
    swapSlotId?: string;
    message: string;
  }) => void;
  respondOffer: (offerId: string, decision: 'accepted' | 'declined') => void;
  confirmPin: (slotId: string, pin: string) => boolean;
  updateSlotStatus: (slotId: string, status: SlotListing['status']) => void;
  deleteSlot: (slotId: string) => void;
  sendMessage: (slotId: string, text: string) => void;
  createAlert: (label: string, category: SlotCategory | 'All', area: string, maxPrice: number) => void;
  toggleAlert: (id: string) => void;
  deleteAlert: (id: string) => void;
  walletAction: (type: 'top_up' | 'withdraw', amount: number) => void;
  addReview: (sellerId: string, itemTitle: string, rating: number, comment: string) => void;
  markAllRead: () => void;
  dropSampleTicket: () => void;
  resetDemo: () => void;
}

const SlotShareContext = createContext<CtxValue | null>(null);

function loadState(): SlotShareState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_STATE;
    const parsed = JSON.parse(raw) as SlotShareState;
    if (!parsed || !Array.isArray(parsed.slots) || !Array.isArray(parsed.users)) return SEED_STATE;
    return parsed;
  } catch {
    return SEED_STATE;
  }
}

export const SlotShareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SlotShareState>(loadState);
  const [view, setView] = useState<AppView>('home');
  const [browseCategory, setBrowseCategory] = useState<SlotCategory | 'All'>('All');
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>('t-10');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const dropRef = useRef(0);
  const chanRef = useRef<BroadcastChannel | null>(null);

  // Sync theme attribute on <body>
  useEffect(() => {
    document.body.dataset.theme = state.theme || 'night';
  }, [state.theme]);

  // Persist + sync tabs
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      chanRef.current?.postMessage(state);
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(CHANNEL_NAME);
    chanRef.current = ch;
    ch.onmessage = (e) => {
      if (e.data && Array.isArray(e.data.slots)) setState(e.data);
    };
    return () => ch.close();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const notify = useCallback((title: string, body?: string, tone: ToastItem['tone'] = 'accent') => {
    const id = `ts-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setToasts((p) => [{ id, title, body, tone }, ...p].slice(0, 4));
    window.setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((p) => p.filter((x) => x.id !== id));
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? state.users[0],
    [state.users, state.currentUserId],
  );

  const activeSlot = useMemo(
    () => state.slots.find((s) => s.id === activeSlotId) ?? null,
    [state.slots, activeSlotId],
  );

  const openBrowse = useCallback((cat: SlotCategory | 'All' = 'All') => {
    setBrowseCategory(cat);
    setView('browse');
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openSlot = useCallback((id: string | null) => {
    setActiveSlotId(id);
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((p) => ({ ...p, theme }));
  }, []);

  const switchUser = useCallback((id: string) => {
    const u = state.users.find((x) => x.id === id);
    if (!u) return;
    setState((p) => ({ ...p, currentUserId: id, authMode: 'user' }));
    notify(`Switched to ${u.name}`, undefined, 'ok');
  }, [state.users, notify]);

  const authMode: AuthMode = state.authMode ?? 'gate';

  const signIn = useCallback((email: string) => {
    const clean = email.trim().toLowerCase();
    const existing = state.users.find(
      (u) => (u.email || '').toLowerCase() === clean || u.handle.replace('@', '').toLowerCase() === clean.split('@')[0],
    );
    if (existing) {
      setState((p) => ({ ...p, currentUserId: existing.id, authMode: 'user' }));
      notify(`Welcome back, ${existing.name}!`, undefined, 'ok');
    } else {
      const displayName = clean.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Member';
      const initials = displayName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'SS';
      const newUser: UserProfile = {
        id: `u-${Date.now()}`,
        name: displayName,
        handle: `@${clean.split('@')[0] || 'member'}`,
        email: clean,
        city: 'Bengaluru',
        initials,
        memberSince: '2026',
        verifiedEmail: true,
        verifiedPhone: false,
        verifiedId: false,
        completedTransfers: 0,
        rating: 5.0,
        reviewCount: 0,
        walletBalance: 5000,
        totalSaved: 0,
        totalRecovered: 0,
        bio: 'New on SlotShare — looking for great movie seats and tables!',
        reviews: [],
      };
      setState((p) => ({ ...p, users: [...p.users, newUser], currentUserId: newUser.id, authMode: 'user' }));
      notify(`Signed in as ${displayName}`, '₹5,000 starter demo balance ready', 'ok');
    }
    setView('home');
  }, [state.users, notify]);

  const signUp = useCallback((name: string, email: string, city: string) => {
    const cleanName = name.trim() || 'New Member';
    const cleanEmail = email.trim().toLowerCase();
    const handle = `@${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'user'}`;
    const initials = cleanName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'SS';
    const newUser: UserProfile = {
      id: `u-${Date.now()}`,
      name: cleanName,
      handle,
      email: cleanEmail,
      city: city.trim() || 'Bengaluru',
      initials,
      memberSince: '2026',
      verifiedEmail: true,
      verifiedPhone: false,
      verifiedId: false,
      completedTransfers: 0,
      rating: 5.0,
      reviewCount: 0,
      walletBalance: 5000,
      totalSaved: 0,
      totalRecovered: 0,
      bio: 'Excited to grab and share tickets, tables, and spare slots!',
      reviews: [],
    };
    setState((p) => ({ ...p, users: [...p.users, newUser], currentUserId: newUser.id, authMode: 'user' }));
    notify(`Welcome to SlotShare, ${cleanName}!`, '₹5,000 starter balance added for testing.', 'ok');
    setView('home');
  }, [notify]);

  const continueAsGuest = useCallback(() => {
    setState((p) => ({ ...p, authMode: 'guest' }));
    notify('Browsing as Guest', 'Sign in anytime from the top bar.', 'accent');
    setView('home');
  }, [notify]);

  const signOut = useCallback(() => {
    setState((p) => ({ ...p, authMode: 'gate' }));
    setMenuOpen(false);
    setView('home');
    notify('Signed out', undefined, 'accent');
  }, [notify]);

  const openAuthGate = useCallback(() => {
    setState((p) => ({ ...p, authMode: 'gate' }));
    setMenuOpen(false);
  }, []);

  const postSlot: CtxValue['postSlot'] = useCallback((input) => {
    const nowIso = new Date().toISOString();
    const code = randomCode();
    const created: SlotListing = {
      ...input,
      id: `t-${Date.now()}`,
      code,
      sellerId: currentUser.id,
      pinCode: randomPin(),
      bookingRefMasked: maskRef(input.bookingRef || code),
      status: 'available',
      verified: true,
      isNewDrop: true,
      createdAt: nowIso,
    };
    setState((p) => ({
      ...p,
      slots: [created, ...p.slots],
      notifications: [
        {
          id: `n-${Date.now()}`,
          title: `Posted: ${created.title}`,
          body: `${created.venue} · ${created.price === 0 ? 'FREE' : formatMoney(created.price)}`,
          at: nowIso,
          read: false,
          slotId: created.id,
          view: 'browse',
        },
        ...p.notifications,
      ],
    }));
    notify('Listing posted!', `${code} is now live for anyone to grab.`, 'ok');
    return created;
  }, [currentUser.id, notify]);

  const toggleSave = useCallback((id: string) => {
    setState((p) => {
      const exists = p.savedIds.includes(id);
      return {
        ...p,
        savedIds: exists ? p.savedIds.filter((x) => x !== id) : [...p.savedIds, id],
      };
    });
  }, []);

  const buySlot = useCallback((id: string, qty = 1): boolean => {
    const slot = state.slots.find((s) => s.id === id);
    if (!slot) return false;
    if (slot.sellerId === currentUser.id) {
      notify('This is your own listing', 'Switch user in Menu to test buying it.', 'err');
      return false;
    }
    const unit = slot.allowSplit && slot.quantity > 1 ? slot.price / slot.quantity : slot.price;
    const total = slot.allowSplit ? Math.round(unit * qty * 100) / 100 : slot.price;
    if (total > currentUser.walletBalance) {
      notify('Not enough wallet balance', `Top up ${formatMoney(total - currentUser.walletBalance)} in Wallet.`, 'err');
      return false;
    }
    const savedAmt = Math.max(0, (slot.originalPrice / Math.max(1, slot.quantity)) * qty - total);
    const nowIso = new Date().toISOString();

    setState((p) => ({
      ...p,
      slots: p.slots.map((s) =>
        s.id === id
          ? {
              ...s,
              status: 'confirmed',
              buyerId: currentUser.id,
              quantityAvailable: Math.max(0, s.quantityAvailable - qty),
            }
          : s,
      ),
      users: p.users.map((u) => {
        if (u.id === currentUser.id) {
          return {
            ...u,
            walletBalance: Math.round((u.walletBalance - total) * 100) / 100,
            totalSaved: Math.round((u.totalSaved + savedAmt) * 100) / 100,
          };
        }
        return u;
      }),
      walletEntries: [
        {
          id: `we-${Date.now()}`,
          userId: currentUser.id,
          type: 'paid',
          amount: -total,
          label: `${slot.title} (${qty}x)`,
          at: nowIso,
          refCode: `TX-${Math.floor(10000 + Math.random() * 89999)}`,
        },
        ...p.walletEntries,
      ],
      messages: [
        ...p.messages,
        {
          id: `msg-${Date.now()}`,
          slotId: id,
          senderId: 'system',
          kind: 'system',
          at: nowIso,
          text: `Claimed by ${currentUser.name} (${qty}x). Booking ref ${slot.bookingRef} and check-in PIN unlocked.`,
        },
      ],
      notifications: [
        {
          id: `n-${Date.now()}`,
          title: `Ticket Unlocked: ${slot.code}`,
          body: `${slot.title} is yours. Show PIN ${slot.pinCode} to confirm entry.`,
          at: nowIso,
          read: false,
          slotId: id,
          view: 'bookings',
        },
        ...p.notifications,
      ],
    }));
    notify('You got it!', `Ticket & booking reference unlocked for ${slot.code}.`, 'ok');
    return true;
  }, [state.slots, currentUser, notify]);

  const sendOffer: CtxValue['sendOffer'] = useCallback((payload) => {
    const nowIso = new Date().toISOString();
    setState((p) => ({
      ...p,
      offers: [
        {
          id: `of-${Date.now()}`,
          ...payload,
          fromUserId: currentUser.id,
          status: 'pending',
          createdAt: nowIso,
        },
        ...p.offers,
      ],
    }));
    notify(payload.type === 'swap' ? 'Swap sent!' : 'Offer sent!', 'Check My Bookings to track replies.', 'ok');
  }, [currentUser.id, notify]);

  const respondOffer = useCallback((offerId: string, decision: 'accepted' | 'declined') => {
    const offer = state.offers.find((o) => o.id === offerId);
    if (!offer) return;
    setState((p) => ({
      ...p,
      offers: p.offers.map((o) => (o.id === offerId ? { ...o, status: decision } : o)),
      slots:
        decision === 'accepted'
          ? p.slots.map((s) =>
              s.id === offer.slotId
                ? {
                    ...s,
                    status: 'confirmed',
                    buyerId: offer.fromUserId,
                    price: offer.type === 'offer' && offer.amount ? offer.amount : s.price,
                  }
                : s,
            )
          : p.slots,
    }));
    notify(`Offer ${decision}`, undefined, decision === 'accepted' ? 'ok' : 'accent');
  }, [state.offers, notify]);

  const confirmPin = useCallback((slotId: string, pin: string): boolean => {
    const slot = state.slots.find((s) => s.id === slotId);
    if (!slot) return false;
    if (pin.trim() !== slot.pinCode) {
      notify('Wrong PIN', 'Check the 6-digit PIN on the ticket stub.', 'err');
      return false;
    }
    const nowIso = new Date().toISOString();
    setState((p) => ({
      ...p,
      slots: p.slots.map((s) => (s.id === slotId ? { ...s, status: 'completed' } : s)),
      users: p.users.map((u) => {
        if (u.id === slot.sellerId) {
          return {
            ...u,
            walletBalance: Math.round((u.walletBalance + slot.price) * 100) / 100,
            totalRecovered: Math.round((u.totalRecovered + slot.price) * 100) / 100,
            completedTransfers: u.completedTransfers + 1,
          };
        }
        return u;
      }),
      walletEntries: [
        {
          id: `we-${Date.now()}`,
          userId: slot.sellerId,
          type: 'received',
          amount: slot.price,
          label: `Completed transfer — ${slot.title}`,
          at: nowIso,
          refCode: `TX-${Math.floor(10000 + Math.random() * 89999)}`,
        },
        ...p.walletEntries,
      ],
    }));
    notify('Transfer complete!', `${formatMoney(slot.price)} released to seller.`, 'ok');
    return true;
  }, [state.slots, notify]);

  const updateSlotStatus = useCallback((slotId: string, status: SlotListing['status']) => {
    setState((p) => ({
      ...p,
      slots: p.slots.map((s) => (s.id === slotId ? { ...s, status } : s)),
    }));
    notify('Updated listing status', status.toUpperCase(), 'ok');
  }, [notify]);

  const deleteSlot = useCallback((slotId: string) => {
    setState((p) => ({
      ...p,
      slots: p.slots.filter((s) => s.id !== slotId),
      savedIds: p.savedIds.filter((x) => x !== slotId),
    }));
    if (activeSlotId === slotId) setActiveSlotId(null);
    notify('Listing deleted');
  }, [activeSlotId, notify]);

  const sendMessage = useCallback((slotId: string, text: string) => {
    if (!text.trim()) return;
    setState((p) => ({
      ...p,
      messages: [
        ...p.messages,
        {
          id: `msg-${Date.now()}`,
          slotId,
          senderId: currentUser.id,
          text: text.trim(),
          at: new Date().toISOString(),
          kind: 'user',
        },
      ],
    }));
  }, [currentUser.id]);

  const createAlert = useCallback((label: string, category: SlotCategory | 'All', area: string, maxPrice: number) => {
    setState((p) => ({
      ...p,
      alerts: [
        {
          id: `al-${Date.now()}`,
          label: label.trim() || `${category} under ₹${maxPrice.toLocaleString('en-IN')}`,
          category,
          area: area.trim() || 'Any',
          maxPrice,
          active: true,
          createdAt: new Date().toISOString(),
        },
        ...p.alerts,
      ],
    }));
    notify('Alert saved!', 'We will flag new matches here.', 'ok');
  }, [notify]);

  const toggleAlert = useCallback((id: string) => {
    setState((p) => ({
      ...p,
      alerts: p.alerts.map((a) => (a.id === id ? { ...a, active: !a.active } : a)),
    }));
  }, []);

  const deleteAlert = useCallback((id: string) => {
    setState((p) => ({ ...p, alerts: p.alerts.filter((a) => a.id !== id) }));
  }, []);

  const walletAction = useCallback((type: 'top_up' | 'withdraw', amount: number) => {
    if (amount <= 0) return;
    if (type === 'withdraw' && amount > currentUser.walletBalance) {
      notify('Not enough balance', undefined, 'err');
      return;
    }
    const delta = type === 'top_up' ? amount : -amount;
    setState((p) => ({
      ...p,
      users: p.users.map((u) =>
        u.id === currentUser.id
          ? { ...u, walletBalance: Math.round((u.walletBalance + delta) * 100) / 100 }
          : u,
      ),
      walletEntries: [
        {
          id: `we-${Date.now()}`,
          userId: currentUser.id,
          type,
          amount: delta,
          label: type === 'top_up' ? 'Wallet Top-Up (UPI)' : 'Bank Withdrawal (UPI)',
          at: new Date().toISOString(),
          refCode: `TX-${Math.floor(10000 + Math.random() * 89999)}`,
        },
        ...p.walletEntries,
      ],
    }));
    notify(type === 'top_up' ? 'Added to wallet' : 'Withdrawal started', formatMoney(amount), 'ok');
  }, [currentUser, notify]);

  const addReview = useCallback((sellerId: string, itemTitle: string, rating: number, comment: string) => {
    setState((p) => ({
      ...p,
      users: p.users.map((u) => {
        if (u.id !== sellerId) return u;
        const rc = u.reviewCount + 1;
        const avg = Math.round(((u.rating * u.reviewCount + rating) / rc) * 10) / 10;
        return {
          ...u,
          rating: avg,
          reviewCount: rc,
          reviews: [
            { id: `rev-${Date.now()}`, byName: currentUser.name, rating, comment, itemTitle, createdAt: new Date().toISOString() },
            ...u.reviews,
          ],
        };
      }),
    }));
    notify('Review posted!', undefined, 'ok');
  }, [currentUser.name, notify]);

  const markAllRead = useCallback(() => {
    setState((p) => ({ ...p, notifications: p.notifications.map((n) => ({ ...n, read: true })) }));
  }, []);

  const dropSampleTicket = useCallback(() => {
    const sample = EXTRA_DROPS[dropRef.current % EXTRA_DROPS.length];
    dropRef.current += 1;
    const nowIso = new Date().toISOString();
    const startOffset = (3 + dropRef.current) * 3600000;
    const code = randomCode();
    const item: SlotListing = {
      id: `t-drop-${Date.now()}`,
      code,
      title: sample.title,
      subtitle: sample.subtitle,
      category: sample.category,
      venue: sample.venue,
      address: sample.area,
      area: sample.area,
      city: 'Bengaluru',
      startAt: new Date(Date.now() + startOffset).toISOString(),
      endAt: new Date(Date.now() + startOffset + sample.durationMins * 60000).toISOString(),
      durationMins: sample.durationMins,
      quantity: 2,
      quantityAvailable: 2,
      allowSplit: true,
      originalPrice: sample.originalPrice,
      price: sample.price,
      mode: sample.price === 0 ? 'free' : 'instant',
      handover: 'QR Ticket Transfer',
      bookingRef: `SS-${code.slice(-4)}X`,
      bookingRefMasked: `SS-•••X`,
      notes: 'Freshly listed by someone who can no longer attend.',
      tags: [sample.price === 0 ? 'Free Pass' : 'Just Listed'],
      details: sample.details,
      status: 'available',
      sellerId: 'u-priya',
      pinCode: randomPin(),
      createdAt: nowIso,
      verified: true,
      isNewDrop: true,
    };
    setState((p) => ({
      ...p,
      slots: [item, ...p.slots],
      notifications: [
        {
          id: `n-${Date.now()}`,
          title: `New: ${item.title}`,
          body: `${item.venue} · ${item.price === 0 ? 'FREE' : formatMoney(item.price)}`,
          at: nowIso,
          read: false,
          slotId: item.id,
          view: 'browse',
        },
        ...p.notifications,
      ],
    }));
    notify('New ticket posted!', item.title, 'ok');
  }, [notify]);

  const resetDemo = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(SEED_STATE);
    setActiveSlotId(null);
    notify('Reset complete');
  }, [notify]);

  return (
    <SlotShareContext.Provider
      value={{
        state,
        currentUser,
        view,
        setView,
        browseCategory,
        setBrowseCategory,
        openBrowse,
        activeSlotId,
        activeSlot,
        openSlot,
        menuOpen,
        setMenuOpen,
        searchOpen,
        setSearchOpen,
        activeThreadId,
        setActiveThreadId,
        toasts,
        dismissToast,
        notify,
        setTheme,
        switchUser,
        authMode,
        signIn,
        signUp,
        continueAsGuest,
        signOut,
        openAuthGate,
        postSlot,
        toggleSave,
        buySlot,
        sendOffer,
        respondOffer,
        confirmPin,
        updateSlotStatus,
        deleteSlot,
        sendMessage,
        createAlert,
        toggleAlert,
        deleteAlert,
        walletAction,
        addReview,
        markAllRead,
        dropSampleTicket,
        resetDemo,
      }}
    >
      {children}
    </SlotShareContext.Provider>
  );
};

export function useSlotShare(): CtxValue {
  const ctx = useContext(SlotShareContext);
  if (!ctx) throw new Error('useSlotShare must be used inside SlotShareProvider');
  return ctx;
}
