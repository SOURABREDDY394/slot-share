export type ThemeMode = 'night' | 'day' | 'infra';

export type SlotCategory =
  | 'Movies'
  | 'Concerts & Events'
  | 'Restaurants'
  | 'Sports & Courts'
  | 'Travel & Hotels'
  | 'Salon & Clinics'
  | 'Classes & Studios'
  | 'Exams & Official';

export type SaleMode = 'instant' | 'free' | 'offer' | 'swap';

export type HandoverMethod =
  | 'QR Ticket Transfer'
  | 'Booking App Transfer'
  | 'Name Change at Venue'
  | 'Meet at Entrance';

export type SlotStatus =
  | 'available'
  | 'reserved'
  | 'confirmed'
  | 'completed'
  | 'paused'
  | 'disputed';

export type AppView =
  | 'home'
  | 'browse'
  | 'post'
  | 'swaps'
  | 'bookings'
  | 'messages'
  | 'wallet'
  | 'profile';

export type AuthMode = 'gate' | 'user' | 'guest';

export interface EventDetails {
  // Movies
  format?: string;       // IMAX 3D, Dolby Atmos, 4DX, 2D
  language?: string;     // English, Hindi, Japanese...
  screen?: string;       // Screen 04 / Audi 2
  seats?: string;        // F11, F12 (Center Recliner)
  runtime?: string;      // 2h 46m
  rating?: string;       // PG-13, UA, R

  // Concerts / Events
  artist?: string;       // Performers / Event Headliner
  section?: string;      // Floor Standing, Balcony B
  gate?: string;         // Gate 3
  doorsOpen?: string;    // 18:30
  ticketApp?: string;    // Ticketmaster, BookMyShow, Dice

  // Restaurants
  cuisine?: string;      // Japanese, Modern Italian
  tableArea?: string;    // Rooftop, Chef's Counter, Window Booth
  partySize?: number;    // 2, 4, 6
  depositIncluded?: number; // Prepaid deposit value

  // Sports & Courts
  courtNumber?: string;  // Court 4 (Indoor)
  equipment?: string;    // Rackets & balls included

  // Travel & Hotels
  roomType?: string;     // King Suite, Window Sleeper
  checkOut?: string;     // Next day 11:00 AM
  nights?: number;

  // Salon / Clinics / Classes / Exams
  hostName?: string;     // Dr. Maya Nair, Coach Elena
  checklist?: string;    // Bring ID, grip socks, permit
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  email?: string;
  city: string;
  initials: string;
  memberSince: string;
  verifiedEmail: boolean;
  verifiedPhone: boolean;
  verifiedId: boolean;
  completedTransfers: number;
  rating: number;
  reviewCount: number;
  walletBalance: number;
  totalSaved: number;
  totalRecovered: number;
  bio: string;
  reviews: {
    id: string;
    byName: string;
    rating: number;
    comment: string;
    itemTitle: string;
    createdAt: string;
  }[];
}

export interface SlotListing {
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  category: SlotCategory;
  venue: string;
  address: string;
  area: string;
  city: string;
  startAt: string;
  endAt: string;
  durationMins: number;
  quantity: number;
  quantityAvailable: number;
  allowSplit: boolean;
  originalPrice: number;
  price: number;
  mode: SaleMode;
  swapFor?: string;
  handover: HandoverMethod;
  bookingRef: string;
  bookingRefMasked: string;
  proofFileName?: string;
  notes: string;
  tags: string[];
  details: EventDetails;
  status: SlotStatus;
  sellerId: string;
  buyerId?: string;
  pinCode: string;
  createdAt: string;
  verified: boolean;
  reason?: string;
  isNewDrop?: boolean;
}

export interface OfferItem {
  id: string;
  slotId: string;
  fromUserId: string;
  type: 'offer' | 'swap';
  amount?: number;
  swapSlotId?: string;
  message: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface AlertItem {
  id: string;
  label: string;
  category: SlotCategory | 'All';
  area: string;
  maxPrice: number;
  active: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  slotId: string;
  senderId: string;
  text: string;
  at: string;
  kind?: 'user' | 'system';
}

export interface WalletEntry {
  id: string;
  userId: string;
  type: 'paid' | 'received' | 'refund' | 'top_up' | 'withdraw';
  amount: number;
  label: string;
  at: string;
  refCode: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  slotId?: string;
  view?: AppView;
}

export interface SlotShareState {
  theme: ThemeMode;
  authMode?: AuthMode;
  currentUserId: string;
  users: UserProfile[];
  slots: SlotListing[];
  offers: OfferItem[];
  alerts: AlertItem[];
  messages: ChatMessage[];
  walletEntries: WalletEntry[];
  notifications: NotificationItem[];
  savedIds: string[];
}
