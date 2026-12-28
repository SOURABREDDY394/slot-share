import React from 'react';
import { X } from 'lucide-react';
import { useSlotShare } from '../context/SlotShareContext';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useSlotShare();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-4 z-[70] flex w-[320px] max-w-[calc(100vw-2rem)] flex-col gap-2.5">
      {toasts.map((t) => {
        const bg =
          t.tone === 'err' ? '#d7263d' : t.tone === 'ok' ? '#2f9e7a' : '#f6c445';
        const fg = t.tone === 'err' || t.tone === 'ok' ? '#ffffff' : '#15131a';
        return (
          <div
            key={t.id}
            className="animate-pop-in flex items-start justify-between gap-3 rounded-[6px] border-[2.5px] border-[#15131a] px-4 py-3 shadow-[4px_4px_0_#15131a]"
            style={{ background: bg, color: fg }}
          >
            <div>
              <div className="text-xs font-bold uppercase tracking-wide">{t.title}</div>
              {t.body && <div className="mt-0.5 text-xs opacity-90">{t.body}</div>}
            </div>
            <button onClick={() => dismissToast(t.id)} className="cursor-pointer opacity-80 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
