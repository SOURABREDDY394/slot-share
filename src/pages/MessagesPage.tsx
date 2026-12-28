import React, { useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import { useSlotShare } from '../context/SlotShareContext';
import { formatRelative } from '../utils/format';

export const MessagesPage: React.FC = () => {
  const { state, currentUser, activeThreadId, setActiveThreadId, sendMessage, openSlot } = useSlotShare();
  const [draft, setDraft] = useState('');

  const threads = useMemo(() => {
    const ids = Array.from(new Set(state.messages.map((m) => m.slotId)));
    return ids
      .map((id) => ({
        slot: state.slots.find((s) => s.id === id),
        msgs: state.messages.filter((m) => m.slotId === id),
      }))
      .filter((t) => Boolean(t.slot));
  }, [state.messages, state.slots]);

  const active = threads.find((t) => t.slot?.id === activeThreadId) || threads[0];

  return (
    <div className="min-h-screen bg-[#fbf7ef] pb-20">
      <div className="border-b-[2.5px] border-[#15131a] bg-[#ff8fb1] py-10">
        <div className="mx-auto max-w-[1320px] px-4 md:px-6">
          <span className="dl-mark text-[#15131a]/80">INBOX</span>
          <h1 className="dl-h2 mt-1 text-[#15131a]">Messages</h1>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-[1320px] px-4 md:px-6">
        <div className="dl-card grid min-h-[480px] grid-cols-1 overflow-hidden bg-white md:grid-cols-[300px_1fr]">
          <div className="divide-y-2 divide-[#15131a]/15 border-b-2 md:border-b-0 md:border-r-[2.5px] border-[#15131a]">
            {threads.map(({ slot, msgs }) => {
              if (!slot) return null;
              const last = msgs[msgs.length - 1];
              const sel = active?.slot?.id === slot.id;
              return (
                <button
                  key={slot.id}
                  onClick={() => setActiveThreadId(slot.id)}
                  className={`w-full px-4 py-4 text-left transition cursor-pointer ${
                    sel ? 'bg-[#f6c445]' : 'hover:bg-[#fbf7ef]'
                  }`}
                >
                  <div className="text-[10px] font-bold text-[#1f4fa3]">{slot.code}</div>
                  <div className="truncate font-bold text-sm text-[#15131a]">{slot.title}</div>
                  <div className="truncate text-xs text-[#15131a]/70">{last?.text}</div>
                </button>
              );
            })}
          </div>

          {active?.slot ? (
            <div className="flex flex-col">
              <div className="flex items-center justify-between border-b-[2.5px] border-[#15131a] bg-[#fbf7ef] px-5 py-3.5">
                <div>
                  <div className="font-display text-xl text-[#15131a]">{active.slot.title}</div>
                  <div className="text-xs font-semibold text-[#15131a]/65">{active.slot.venue}</div>
                </div>
                <button onClick={() => openSlot(active.slot!.id)} className="dl-btn dl-btn-paper !py-1.5 !px-3 !text-xs">
                  View ticket
                </button>
              </div>
              <div className="flex-1 overflow-y-auto bg-[#fbf7ef] p-5 space-y-3">
                {active.msgs.map((m) =>
                  m.kind === 'system' ? (
                    <div key={m.id} className="text-center">
                      <span className="inline-block rounded-full border-2 border-[#15131a] bg-[#f6c445] px-3 py-0.5 text-[11px] font-bold">
                        {m.text}
                      </span>
                    </div>
                  ) : (
                    <div key={m.id} className={`flex ${m.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] rounded-[6px] border-2 border-[#15131a] px-4 py-2 text-sm shadow-[3px_3px_0_#15131a] ${
                          m.senderId === currentUser.id ? 'bg-[#1f4fa3] text-white' : 'bg-white text-[#15131a]'
                        }`}
                      >
                        <p>{m.text}</p>
                        <div className="mt-0.5 text-[10px] opacity-70">{formatRelative(m.at)}</div>
                      </div>
                    </div>
                  ),
                )}
              </div>
              <div className="flex gap-2 border-t-[2.5px] border-[#15131a] bg-white p-3">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && draft.trim()) {
                      sendMessage(active.slot!.id, draft);
                      setDraft('');
                    }
                  }}
                  placeholder="Write a message..."
                  className="dl-input"
                />
                <button
                  onClick={() => {
                    sendMessage(active.slot!.id, draft);
                    setDraft('');
                  }}
                  className="dl-btn dl-btn-red !px-4"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center p-10 text-sm text-[#15131a]/65">No conversations yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};
