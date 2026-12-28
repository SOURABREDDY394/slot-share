import React from 'react';
import { LogOut, RotateCcw, Star } from 'lucide-react';
import { useSlotShare } from '../context/SlotShareContext';

export const ProfilePage: React.FC = () => {
  const { state, currentUser, switchUser, resetDemo, signOut, cloudStatus } = useSlotShare();

  return (
    <div className="min-h-screen bg-[#fbf7ef] pb-24 lg:pb-20">
      <div className="border-b-[2.5px] border-[#15131a] bg-[#2f9e7a] py-10 text-white">
        <div className="mx-auto max-w-[1200px] px-4 md:px-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-[#15131a] bg-[#f6c445] font-display text-2xl text-[#15131a] shadow-[4px_4px_0_#15131a]">
              {currentUser.initials}
            </div>
            <div>
              <h1 className="font-display text-4xl leading-none">{currentUser.name}</h1>
              <div className="mt-1 text-xs font-semibold text-[#fbf7ef]/85">
                {currentUser.handle} · {currentUser.city} · {currentUser.completedTransfers} transfers
              </div>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-[6px] border-[2.5px] border-[#15131a] bg-[#f6c445] px-4 py-2 font-display text-3xl text-[#15131a] shadow-[4px_4px_0_#15131a]">
            <Star className="h-6 w-6 fill-[#d7263d] text-[#15131a]" /> {currentUser.rating}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 pt-8 md:px-6 space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="dl-card bg-white p-6 space-y-3">
            <div className="font-display text-xl text-[#15131a]">Switch account</div>
            {state.users.map((u) => (
              <button
                key={u.id}
                onClick={() => switchUser(u.id)}
                className={`flex w-full items-center justify-between rounded-[6px] border-2 border-[#15131a] px-4 py-3 text-left font-bold cursor-pointer ${
                  u.id === currentUser.id ? 'bg-[#f6c445] shadow-[3px_3px_0_#15131a]' : 'bg-[#fbf7ef] hover:bg-white'
                }`}
              >
                <span>{u.name}</span>
                <span className="text-xs opacity-70">{u.handle}</span>
              </button>
            ))}
          </div>

          <div className="dl-card bg-white p-6 space-y-4 flex flex-col justify-between">
            <div>
              <div className="font-display text-xl text-[#15131a]">About</div>
              <p className="mt-2 text-sm text-[#15131a]/80">{currentUser.bio}</p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-[#15131a] bg-[#fbf7ef] px-3 py-1 text-xs font-bold">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-[#15131a]"
                  style={{
                    background:
                      cloudStatus === 'connected'
                        ? '#2f9e7a'
                        : cloudStatus === 'connecting'
                        ? '#f6c445'
                        : '#ff8fb1',
                  }}
                />
                {cloudStatus === 'connected'
                  ? 'Supabase Realtime Connected'
                  : cloudStatus === 'connecting'
                  ? 'Connecting to Supabase...'
                  : 'Local Demo Mode (run supabase/schema.sql)'}
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button onClick={resetDemo} className="dl-btn dl-btn-paper !text-xs">
                <RotateCcw className="h-3.5 w-3.5" /> Reset sample listings
              </button>
              <button onClick={signOut} className="dl-btn dl-btn-ink !text-xs">
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </div>
        </div>

        <div className="dl-card bg-white p-6 space-y-4">
          <div className="font-display text-xl text-[#15131a]">Reviews ({currentUser.reviews.length})</div>
          {currentUser.reviews.length === 0 ? (
            <p className="text-sm text-[#15131a]/65">No reviews yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {currentUser.reviews.map((r) => (
                <div key={r.id} className="rounded-[6px] border-2 border-[#15131a] bg-[#fbf7ef] p-4">
                  <div className="flex items-center justify-between font-bold text-sm">
                    <span>{r.byName}</span>
                    <span className="text-[#d7263d]">{r.rating}.0 ★</span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#1f4fa3] mt-0.5">{r.itemTitle}</div>
                  <p className="mt-2 text-xs text-[#15131a]/80">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
