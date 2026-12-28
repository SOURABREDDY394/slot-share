# SlotShare

Pass on spare **movie tickets**, **concert passes**, **restaurant reservations**, **sports courts**, **hotel stays**, **clinic openings**, **classes**, and **exam slots** — with exact event details up front.

## Features

- **Sign In / Create Account + Guest Mode** (split welcome screen with quick demo accounts and `₹5,000` starter demo balance for new accounts)
- **Rich event & ticket details** for every category:
  - Movies: format (`IMAX 70mm`, `Dolby Atmos`, `4DX`), language, screen/hall, exact seat numbers, runtime, rating
  - Concerts & Events: artist, section/row, gate, doors open time, transfer app
  - Restaurants: cuisine, seating area, party size, prepaid deposit included
  - Sports & Courts, Travel & Hotels, Salon & Clinics, Classes, Exams
- **Browse, Filter & Search** (`Ctrl+K` quick search) across all categories and listing types (`Buy Now`, `Free`, `Offer`, `Swap`)
- **Post a Listing** with category-specific fields and a live ticket card preview
- **Ticket Stub & QR** with masked-to-unlocked booking reference, 6-digit check-in PIN, `.ics` calendar export, and copyable venue transfer message
- **Swaps & Alerts**, **My Tickets & Posts**, **Messages**, **Wallet** (CSV export), and **Profile & Reviews**
- Cross-tab live sync via `BroadcastChannel` + `localStorage` persistence

## Tech Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS v4
- Lucide Icons

## Live Demo

- **Vercel:** https://slotshare-phi.vercel.app

## Local Development

```bash
pnpm install
pnpm run dev
```

Build for production:

```bash
pnpm run build
```
