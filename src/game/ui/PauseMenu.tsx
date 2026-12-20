import { FolderOpen, Home, Map, Play, Save, Settings } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export function PauseMenu() {
  const resumeGame = useGameStore((s) => s.resumeGame);
  const saveGame = useGameStore((s) => s.saveGame);
  const openSettings = useGameStore((s) => s.openSettings);
  const openModal = useGameStore((s) => s.openModal);
  const setViewMode = useGameStore((s) => s.setViewMode);
  const returnToMainMenu = useGameStore((s) => s.returnToMainMenu);

  return (
    <div
      data-testid="pause-menu"
      className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/65 p-4"
    >
      <div className="w-full max-w-xs rounded-2xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl">
        <h2 className="text-center text-lg font-extrabold tracking-wide text-white">
          Tạm dừng
        </h2>
        <p className="mt-0.5 text-center text-xs text-slate-400">
          OFFICE LIFE: OPEN WORLD · V2
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={resumeGame}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
          >
            <Play className="h-4 w-4 fill-slate-950" />
            Tiếp tục chơi
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => saveGame('slot-1')}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:border-emerald-400/50 hover:bg-slate-800"
            >
              <Save className="h-3.5 w-3.5 text-emerald-300" />
              Lưu nhanh
            </button>
            <button
              type="button"
              onClick={() => openModal('save_load')}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:border-sky-400/50 hover:bg-slate-800"
            >
              <FolderOpen className="h-3.5 w-3.5 text-sky-300" />
              Ô lưu / Tải
            </button>
          </div>

          <button
            type="button"
            onClick={() => openSettings('paused')}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:border-sky-400/50 hover:bg-slate-800"
          >
            <Settings className="h-4 w-4 text-sky-300" />
            Cài đặt
          </button>

          <button
            type="button"
            onClick={() => setViewMode('map')}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:border-sky-400/50 hover:bg-slate-800"
          >
            <Map className="h-4 w-4 text-amber-300" />
            Bản đồ thành phố 3D
          </button>

          <button
            type="button"
            onClick={returnToMainMenu}
            className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-950/50 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-900/60"
          >
            <Home className="h-4 w-4" />
            Quay về menu chính
          </button>
        </div>
      </div>
    </div>
  );
}
