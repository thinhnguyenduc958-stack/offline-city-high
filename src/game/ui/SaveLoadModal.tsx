import { useState } from 'react';
import { FolderOpen, Save, Trash2, X } from 'lucide-react';
import type { SaveSlotId } from '../systems/SaveSystem';
import { useGameStore } from '../../store/gameStore';
import { formatNumberVi } from '../../utils/cityLogic';

export function SaveLoadModal() {
  const gamePhase = useGameStore((s) => s.gamePhase);
  const getSaveSlots = useGameStore((s) => s.getSaveSlots);
  const saveToSlot = useGameStore((s) => s.saveToSlot);
  const loadFromSlot = useGameStore((s) => s.loadFromSlot);
  const deleteSlot = useGameStore((s) => s.deleteSlot);
  const closeModal = useGameStore((s) => s.closeModal);

  const [refreshTick, setRefreshTick] = useState(0);
  const [confirmOverwrite, setConfirmOverwrite] = useState<SaveSlotId | null>(null);

  const slots = getSaveSlots();
  void refreshTick;

  const canSave = gamePhase === 'playing' || gamePhase === 'paused';

  const handleSave = (slotId: SaveSlotId, exists: boolean) => {
    if (exists && confirmOverwrite !== slotId) {
      setConfirmOverwrite(slotId);
      return;
    }
    saveToSlot(slotId);
    setConfirmOverwrite(null);
    setRefreshTick((t) => t + 1);
  };

  return (
    <div
      data-testid="save-load-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-emerald-300" />
            <h2 className="text-base font-bold text-white">Quản lý bản lưu</h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {slots.map((slot) => (
            <div
              key={slot.slotId}
              className="flex flex-col gap-2 rounded-xl border border-white/10 bg-slate-900/90 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-amber-300">{slot.label}</div>
                  {slot.exists ? (
                    <div className="mt-0.5 text-[11px] text-slate-200">
                      {slot.characterName} · Cấp {slot.level} ·{' '}
                      <span className="tabular-nums text-emerald-300">
                        {formatNumberVi(slot.totalMoney || 0)}
                      </span>
                    </div>
                  ) : slot.corrupted ? (
                    <div className="mt-0.5 text-[11px] text-rose-400">
                      Dữ liệu lưu bị hỏng
                    </div>
                  ) : (
                    <div className="mt-0.5 text-[11px] text-slate-400">Ô lưu trống</div>
                  )}
                  {slot.savedAt && (
                    <div className="text-[10px] text-slate-500">
                      {new Date(slot.savedAt).toLocaleString('vi-VN')}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {slot.exists && (
                    <button
                      type="button"
                      onClick={() => loadFromSlot(slot.slotId)}
                      className="cursor-pointer rounded-lg bg-sky-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-sky-400"
                    >
                      Tải
                    </button>
                  )}
                  {canSave && slot.slotId !== 'autosave' && (
                    <button
                      type="button"
                      onClick={() => handleSave(slot.slotId, slot.exists)}
                      className="flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      <Save className="h-3 w-3" />
                      {confirmOverwrite === slot.slotId ? 'Xác nhận ghi đè' : 'Lưu'}
                    </button>
                  )}
                  {(slot.exists || slot.corrupted) && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteSlot(slot.slotId);
                        setConfirmOverwrite(null);
                        setRefreshTick((t) => t + 1);
                      }}
                      className="cursor-pointer rounded-lg border border-rose-500/30 bg-rose-950/50 p-1.5 text-rose-300 hover:bg-rose-900/60"
                      aria-label="Xóa bản lưu"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
