import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { useSlotShare } from '../context/SlotShareContext';
import { downloadTextFile, formatDateTime, formatMoney } from '../utils/format';

export const WalletPage: React.FC = () => {
  const { state, currentUser, walletAction, notify } = useSlotShare();
  const [amount, setAmount] = useState(1000);

  const entries = state.walletEntries.filter((w) => w.userId === currentUser.id);

  const exportCsv = () => {
    const csv = ['Ref,Date,Type,Description,Amount']
      .concat(entries.map((e) => `${e.refCode},"${e.at}",${e.type},"${e.label}",${e.amount}`))
      .join('\n');
    downloadTextFile(csv, 'slotshare-wallet.csv', 'text/csv');
    notify('Exported CSV', undefined, 'ok');
  };

  return (
    <div className="min-h-screen bg-[#fbf7ef] pb-24 lg:pb-20">
      <div className="border-b-[2.5px] border-[#15131a] bg-[#f6c445] py-10">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-4 md:flex-row md:items-end md:justify-between md:px-6">
          <div>
            <span className="dl-mark text-[#15131a]/75">BALANCE &amp; PAYOUTS</span>
            <h1 className="dl-h2 mt-1 text-[#15131a]">Wallet</h1>
          </div>
          <button onClick={exportCsv} className="dl-btn dl-btn-paper !py-2 !text-xs">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-[1320px] px-4 pt-8 md:px-6 space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="dl-card bg-[#1f4fa3] p-6 text-white">
            <div className="text-xs font-bold uppercase tracking-wider text-[#f6c445]">Available</div>
            <div className="font-display text-5xl mt-1 tabular">{formatMoney(currentUser.walletBalance)}</div>
          </div>
          <div className="dl-card bg-[#2f9e7a] p-6 text-white">
            <div className="text-xs font-bold uppercase tracking-wider text-[#fbf7ef]/85">Money Saved</div>
            <div className="font-display text-5xl mt-1 tabular">{formatMoney(currentUser.totalSaved)}</div>
          </div>
          <div className="dl-card bg-[#ff8fb1] p-6 text-[#15131a]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#15131a]/80">Earned Selling</div>
            <div className="font-display text-5xl mt-1 tabular">{formatMoney(currentUser.totalRecovered)}</div>
          </div>
        </div>

        <div className="dl-card flex flex-wrap items-center gap-3 bg-white p-5">
          <input type="number" min={50} step={100} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="dl-input !w-[140px] font-bold tabular" />
          <button onClick={() => walletAction('top_up', amount)} className="dl-btn dl-btn-red !py-2 !text-xs">
            + Add funds
          </button>
          <button onClick={() => walletAction('withdraw', amount)} className="dl-btn dl-btn-paper !py-2 !text-xs">
            Withdraw
          </button>
        </div>

        <div className="dl-card divide-y-2 divide-[#15131a]/15 bg-white overflow-hidden">
          {entries.map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-4 px-5 py-4">
              <div>
                <div className="font-bold text-sm text-[#15131a]">{e.label}</div>
                <div className="text-xs text-[#15131a]/65">{e.refCode} · {formatDateTime(e.at)}</div>
              </div>
              <div className={`font-display text-2xl tabular ${e.amount >= 0 ? 'text-[#2f9e7a]' : 'text-[#15131a]'}`}>
                {formatMoney(e.amount, true)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
