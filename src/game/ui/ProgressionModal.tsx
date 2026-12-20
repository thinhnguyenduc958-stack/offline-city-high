import { Award, Plus, X, Zap } from 'lucide-react';
import { SKILL_META } from '../data/worldCatalogData';
import type { SkillCategory } from '../types/gameTypes';
import { useGameStore } from '../../store/gameStore';

const SKILL_KEYS: SkillCategory[] = [
  'business',
  'technology',
  'communication',
  'driving',
  'lifestyle',
];

export function ProgressionModal() {
  const skills = useGameStore((s) => s.skills);
  const reputation = useGameStore((s) => s.reputation);
  const upgradeSkill = useGameStore((s) => s.upgradeSkill);
  const openModal = useGameStore((s) => s.openModal);
  const closeModal = useGameStore((s) => s.closeModal);

  return (
    <div data-testid="progression-modal" className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-300" />
            <h2 className="text-base font-bold text-white">Cây kỹ năng &amp; Danh tiếng</h2>
          </div>
          <button type="button" onClick={closeModal} className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-xs text-slate-200">
          <span>Điểm kỹ năng khả dụng: <b className="tabular-nums text-amber-300">{skills.pointsAvailable}</b></span>
          <span>Danh tiếng xã hội: <b className="tabular-nums text-sky-300">{reputation}</b></span>
        </div>

        <div className="mt-3 space-y-2.5">
          {SKILL_KEYS.map((key) => {
            const meta = SKILL_META[key];
            const lvl = skills[key];
            return (
              <div key={key} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900 p-3">
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-bold ${meta.color}`}>{meta.label}</span>
                    <span className="tabular-nums text-slate-300">Cấp {lvl}/5</span>
                  </div>
                  <div className="mt-1 text-[10px] text-slate-400">{meta.bonusLabel}</div>
                  <div className="mt-1.5 flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        className={`h-1.5 flex-1 rounded-full ${n <= lvl ? 'bg-amber-400' : 'bg-slate-800'}`}
                      />
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={skills.pointsAvailable <= 0 || lvl >= 5}
                  onClick={() => upgradeSkill(key)}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-amber-400 text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label={`Nâng ${meta.label}`}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => openModal('achievements')}
          className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/20"
        >
          <Award className="h-4 w-4" />
          Xem Bộ sưu tập Thành tựu
        </button>
      </div>
    </div>
  );
}
