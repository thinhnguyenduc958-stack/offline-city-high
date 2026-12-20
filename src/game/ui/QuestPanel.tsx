import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Circle, Target } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { formatNumberVi } from '../../utils/cityLogic';

export function QuestPanel() {
  const quests = useGameStore((s) => s.quests);
  const openModal = useGameStore((s) => s.openModal);
  const [expanded, setExpanded] = useState(true);

  // Track the first active main quest, or fallback to latest completed welcome quest
  const quest =
    quests.find((q) => q.category === 'main' && q.status === 'active') ??
    quests.find((q) => q.status === 'active') ??
    quests[0];

  if (!quest) return null;

  const completedCount = quest.objectives.filter((o) => o.completed).length;
  const totalCount = quest.objectives.length;

  return (
    <div
      data-testid="quest-panel"
      className="pointer-events-auto absolute left-3.5 top-[78px] z-20 w-[264px] rounded-xl border border-white/15 bg-slate-950/94 shadow-xl"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left"
      >
        <div className="flex min-w-0 items-center gap-2">
          <Target className="h-4 w-4 shrink-0 text-amber-300" />
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              Nhiệm vụ chính · {completedCount}/{totalCount}
            </div>
            <div className="truncate text-xs font-bold text-white">{quest.title}</div>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-300" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-300" />
        )}
      </button>

      {expanded && (
        <div className="border-t border-white/10 px-3 pb-2.5 pt-2">
          <ul className="space-y-1.5">
            {quest.objectives.map((obj) => (
              <li key={obj.id} className="flex items-start gap-2 text-[11px] leading-snug">
                {obj.completed ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                )}
                <span className={obj.completed ? 'text-slate-400 line-through' : 'text-slate-100'}>
                  {obj.label}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="text-[10px] font-bold tabular-nums text-amber-300">
              {quest.rewardClaimed
                ? 'Đã nhận thưởng'
                : `+${formatNumberVi(quest.rewardMoney)} · +${quest.rewardXp} XP`}
            </div>
            <button
              type="button"
              onClick={() => openModal('quests')}
              className="cursor-pointer rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-sky-300 hover:bg-slate-700"
            >
              Nhật ký (J)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
