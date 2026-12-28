import React from 'react';
import { CommandPalette } from './components/CommandPalette';
import { Navbar } from './components/Navbar';
import { TicketModal } from './components/TicketModal';
import { ToastStack } from './components/ToastStack';
import { SlotShareProvider, useSlotShare } from './context/SlotShareContext';
import { AuthPage } from './pages/AuthPage';
import { BookingsPage } from './pages/BookingsPage';
import { BrowsePage } from './pages/BrowsePage';
import { HomePage } from './pages/HomePage';
import { MessagesPage } from './pages/MessagesPage';
import { PostPage } from './pages/PostPage';
import { ProfilePage } from './pages/ProfilePage';
import { SwapsPage } from './pages/SwapsPage';
import { WalletPage } from './pages/WalletPage';

const Shell: React.FC = () => {
  const { view, authMode } = useSlotShare();

  if (authMode === 'gate') {
    return (
      <div className="min-h-screen bg-[#fbf7ef] text-[#15131a]">
        <AuthPage />
        <ToastStack />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf7ef] text-[#15131a]">
      <Navbar />
      <main>
        {view === 'home' && <HomePage />}
        {view === 'browse' && <BrowsePage />}
        {view === 'post' && <PostPage />}
        {view === 'swaps' && <SwapsPage />}
        {view === 'bookings' && <BookingsPage />}
        {view === 'messages' && <MessagesPage />}
        {view === 'wallet' && <WalletPage />}
        {view === 'profile' && <ProfilePage />}
      </main>
      <TicketModal />
      <CommandPalette />
      <ToastStack />
    </div>
  );
};

export default function App() {
  return (
    <SlotShareProvider>
      <Shell />
    </SlotShareProvider>
  );
}
