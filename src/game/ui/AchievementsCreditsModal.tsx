import { Award, CheckCircle2, Info, Lock, X } from 'lucide-react';
import { ACHIEVEMENTS_CATALOG } from '../data/worldCatalogData';
import { useGameStore } from '../../store/gameStore';
import { formatNumberVi } from '../../utils/cityLogic';

export function AchievementsModal() {
  const unlocked = useGameStore((s) => s.unlockedAchievements);
  const closeModal = useGameStore((s) => s.closeModal);

  return (
    <div
      data-testid="achievements-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4"
    >
      <div className="flex max-h-[84vh] w-full max-w-lg flex-col rounded-2xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-300" />
            <h2 className="text-base font-bold text-white">
              Thành tựu ({unlocked.length}/{ACHIEVEMENTS_CATALOG.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 grid flex-1 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {ACHIEVEMENTS_CATALOG.map((a) => {
            const done = unlocked.includes(a.id);
            return (
              <div
                key={a.id}
                className={`rounded-xl border p-3 ${
                  done
                    ? 'border-amber-400/40 bg-amber-400/10'
                    : 'border-white/10 bg-slate-900/80 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-bold text-white">{a.title}</div>
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  )}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-300">{a.description}</p>
                <div className="mt-2 text-[10px] font-bold tabular-nums text-amber-300">
                  +{formatNumberVi(a.rewardMoney)} · +{a.rewardXp} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function CreditsModal() {
  const closeModal = useGameStore((s) => s.closeModal);

  return (
    <div
      data-testid="credits-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4"
    >
      <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-slate-950/95 p-5 text-center shadow-2xl">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
          <Info className="h-5 w-5" />
        </div>
        <h2 className="mt-3 text-lg font-extrabold text-white">OFFICE LIFE: OPEN WORLD</h2>
        <p className="text-xs font-semibold text-amber-300">Commercial Experience Upgrade V2</p>
        <p className="mt-3 text-xs leading-relaxed text-slate-300">
          Thành phố 3D tương tác, nhân vật tùy biến trực tiếp, xe hơi vật lý, bất động sản, sự nghiệp, hệ thống thời tiết &amp; ngày đêm động cùng âm thanh Web Audio API tổng hợp.
        </p>
        <button
          type="button"
          onClick={closeModal}
          className="mt-5 w-full cursor-pointer rounded-xl bg-amber-400 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
        >
          Đóng
        </button>
      </div>
    </div>
  );
}
