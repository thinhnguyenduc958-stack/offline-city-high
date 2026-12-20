import { useEffect } from 'react';
import { Award, FolderOpen, Info, Play, RotateCcw, Settings } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export function MainMenu() {
  const hasSaveData = useGameStore((s) => s.hasSaveData);
  const openCharacterCreator = useGameStore((s) => s.openCharacterCreator);
  const continueGame = useGameStore((s) => s.continueGame);
  const openSettings = useGameStore((s) => s.openSettings);
  const openModal = useGameStore((s) => s.openModal);
  const activeModal = useGameStore((s) => s.activeModal);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeModal) return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        openCharacterCreator();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, openCharacterCreator]);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-6 md:p-10">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(125deg, rgba(15,23,42,0.78) 0%, rgba(15,23,42,0.38) 40%, rgba(15,23,42,0.06) 72%, rgba(15,23,42,0.28) 100%)',
        }}
      />

      <div className="relative z-10 flex max-w-md flex-col gap-5 pt-4 md:pt-8">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-3">
            <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect width="48" height="48" rx="12" fill="rgba(15,23,42,0.92)" stroke="#38bdf8" strokeWidth="2" />
              <path d="M11 36V22L18 18V36H11Z" fill="#38bdf8" fillOpacity="0.88" />
              <path d="M20 36V12L28 9V36H20Z" fill="#f8fafc" />
              <path d="M30 36V17L37 21V36H30Z" fill="#0ea5e9" fillOpacity="0.9" />
              <path d="M7 36H41" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-300">
              Mô phỏng cuộc sống đô thị 3D · V2
            </div>
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.06] tracking-tight text-white drop-shadow-[0_4px_16px_rgba(15,23,42,0.75)] md:text-5xl">
            OFFICE LIFE
            <span className="mt-1 block text-2xl font-bold tracking-[0.14em] text-amber-300 md:text-3xl">
              OPEN WORLD
            </span>
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-slate-100/90">
            Xây dựng nhân vật, phát triển sự nghiệp, mua xe, sở hữu bất động sản và khám phá thành phố Skyline sống động suốt ngày đêm.
          </p>
        </div>

        <div className="pointer-events-auto flex w-64 flex-col gap-2">
          <button
            type="button"
            data-start="true"
            onClick={openCharacterCreator}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-amber-300 active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-slate-950" />
            Chơi mới
          </button>

          <button
            type="button"
            onClick={continueGame}
            disabled={!hasSaveData}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/25 bg-slate-950/85 px-5 py-2 text-sm font-semibold text-white transition hover:border-sky-300/60 hover:bg-slate-900 disabled:cursor-not-allowed disabled:text-slate-300 disabled:opacity-70"
          >
            <RotateCcw className="h-4 w-4 text-sky-300" />
            Tiếp tục
          </button>

          <button
            type="button"
            onClick={() => openModal('save_load')}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-950/80 px-5 py-2 text-xs font-semibold text-slate-100 transition hover:border-white/35 hover:bg-slate-900"
          >
            <FolderOpen className="h-3.5 w-3.5 text-emerald-300" />
            Tải game
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => openSettings('title')}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-xs font-medium text-slate-100 transition hover:border-white/35 hover:bg-slate-900"
            >
              <Settings className="h-3.5 w-3.5 text-slate-300" />
              Cài đặt
            </button>
            <button
              type="button"
              onClick={() => openModal('achievements')}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-xs font-medium text-slate-100 transition hover:border-white/35 hover:bg-slate-900"
            >
              <Award className="h-3.5 w-3.5 text-amber-300" />
              Thành tựu
            </button>
          </div>

          <button
            type="button"
            onClick={() => openModal('credits')}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-1.5 text-[11px] font-medium text-slate-300 transition hover:bg-slate-900/80 hover:text-white"
          >
            <Info className="h-3.5 w-3.5" />
            Giới thiệu &amp; Ghi công
          </button>
        </div>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-[11px] font-medium tracking-wide text-slate-100/90">
        <div className="rounded-lg bg-slate-950/75 px-3 py-1.5">
          WASD Di chuyển · TAB Điện thoại · I Túi đồ · J Nhiệm vụ · K Kỹ năng · F Lái xe · M Bản đồ
        </div>
        <div className="rounded-lg bg-slate-950/75 px-3 py-1.5 text-sky-200">
          Skyline Commercial Edition · V2.0
        </div>
      </div>
    </div>
  );
}
