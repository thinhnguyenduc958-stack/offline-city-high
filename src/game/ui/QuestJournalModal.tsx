import { useState } from 'react';
import { CheckCircle2, Circle, Lock, RotateCcw, Target, X } from 'lucide-react';
import type { QuestStatus } from '../types/gameTypes';
import { useGameStore } from '../../store/gameStore';
import { formatNumberVi } from '../../utils/cityLogic';

const STATUS_TABS: Array<{ id: QuestStatus; label: string }> = [
  { id: 'active', label: 'Đang làm' },
  { id: 'completed', label: 'Hoàn thành' },
  { id: 'locked', label: 'Chưa mở' },
  { id: 'failed', label: 'Thất bại' },
];

const CAT_LABEL = {
  main: 'Chính',
  side: 'Phụ',
  daily: 'Hằng ngày',
};

export function QuestJournalModal() {
  const quests = useGameStore((s) => s.quests);
  const retryQuest = useGameStore((s) => s.retryQuest);
  const closeModal = useGameStore((s) => s.closeModal);

  const [tab, setTab] = useState<QuestStatus>('active');
  const filtered = quests.filter((q) => q.status === tab);

  return (
    <div
      data-testid="quest-journal-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-amber-300" />
            <h2 className="text-base font-bold text-white">Nhật ký nhiệm vụ</h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex gap-1.5">
          {STATUS_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === t.id ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 text-slate-300'
              }`}
            >
              {t.label} ({quests.filter((q) => q.status === t.id).length})
            </button>
          ))}
        </div>

        <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
          {filtered.map((q) => (
            <div key={q.id} className="rounded-xl border border-white/10 bg-slate-900 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                    {CAT_LABEL[q.category]}
                  </span>
                  <h3 className="mt-1 text-sm font-bold text-white">{q.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-300">{q.description}</p>
                </div>
                <div className="shrink-0 text-right text-[11px] font-bold tabular-nums text-amber-300">
                  +{formatNumberVi(q.rewardMoney)} · +{q.rewardXp} XP
                </div>
              </div>

              <ul className="mt-2.5 space-y-1">
                {q.objectives.map((o) => (
                  <li key={o.id} className="flex items-center gap-2 text-xs">
                    {o.completed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : q.status === 'locked' ? (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    )}
                    <span className={o.completed ? 'text-slate-400 line-through' : 'text-slate-100'}>
                      {o.label}
                      {o.optional ? ' (Tùy chọn)' : ''}
                    </span>
                  </li>
                ))}
              </ul>

              {q.status === 'failed' && q.canRetry && (
                <button
                  type="button"
                  onClick={() => retryQuest(q.id)}
                  className="mt-3 flex cursor-pointer items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Thử lại
                </button>
              )}
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="py-10 text-center text-xs text-slate-400">
              Không có nhiệm vụ nào ở mục này.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
