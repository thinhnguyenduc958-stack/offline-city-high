import { useState } from 'react';
import { Backpack, Shield, Trash2, X } from 'lucide-react';
import {
  ITEM_CATEGORY_LABELS,
  ITEM_MAP,
  ITEM_RARITY_LABELS,
} from '../data/itemsData';
import type { ItemCategory } from '../types/gameTypes';
import { useGameStore } from '../../store/gameStore';

const CATEGORIES: Array<{ id: ItemCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'clothing', label: ITEM_CATEGORY_LABELS.clothing },
  { id: 'accessory', label: ITEM_CATEGORY_LABELS.accessory },
  { id: 'consumable', label: ITEM_CATEGORY_LABELS.consumable },
  { id: 'document', label: ITEM_CATEGORY_LABELS.document },
  { id: 'quest', label: ITEM_CATEGORY_LABELS.quest },
  { id: 'misc', label: ITEM_CATEGORY_LABELS.misc },
];

const RARITY_COLOR = {
  common: 'border-slate-600 text-slate-300',
  uncommon: 'border-emerald-500/60 text-emerald-300',
  rare: 'border-sky-400/70 text-sky-300',
  epic: 'border-amber-400/80 text-amber-300',
};

export function InventoryModal() {
  const inventory = useGameStore((s) => s.inventory);
  const equipped = useGameStore((s) => s.equipped);
  const useItem = useGameStore((s) => s.useItem);
  const equipItem = useGameStore((s) => s.equipItem);
  const unequipSlot = useGameStore((s) => s.unequipSlot);
  const dropItem = useGameStore((s) => s.dropItem);
  const closeModal = useGameStore((s) => s.closeModal);

  const [category, setCategory] = useState<ItemCategory | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(inventory[0]?.itemId ?? null);

  const filtered = inventory.filter((entry) => {
    const def = ITEM_MAP[entry.itemId];
    if (!def) return false;
    return category === 'all' || def.category === category;
  });

  const selectedDef = selectedId ? ITEM_MAP[selectedId] : null;
  const selectedEntry = selectedId ? inventory.find((e) => e.itemId === selectedId) : null;

  const isEquipped =
    selectedDef &&
    ((selectedDef.equipSlot === 'outfit' && equipped.outfit === selectedDef.id) ||
      (selectedDef.equipSlot === 'accessory' && equipped.accessory === selectedDef.id));

  return (
    <div
      data-testid="inventory-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4"
    >
      <div className="flex max-h-[86vh] w-full max-w-3xl flex-col rounded-2xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Backpack className="h-4 w-4 text-teal-300" />
            <h2 className="text-base font-bold text-white">Túi đồ &amp; Trang bị</h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                category === c.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid flex-1 grid-cols-1 gap-4 overflow-hidden md:grid-cols-3">
          {/* Item Grid */}
          <div className="grid max-h-[340px] grid-cols-2 content-start gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:col-span-2">
            {filtered.map((entry) => {
              const def = ITEM_MAP[entry.itemId];
              if (!def) return null;
              const active = selectedId === def.id;
              const eq = equipped.outfit === def.id || equipped.accessory === def.id;
              return (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => setSelectedId(def.id)}
                  className={`flex cursor-pointer flex-col justify-between rounded-xl border p-2.5 text-left transition ${
                    active ? 'border-amber-400 bg-slate-800' : 'border-white/10 bg-slate-900 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className={`rounded border px-1 py-0.5 text-[9px] font-bold ${RARITY_COLOR[def.rarity]}`}>
                      {ITEM_RARITY_LABELS[def.rarity]}
                    </span>
                    <span className="text-[10px] font-bold tabular-nums text-slate-300">
                      x{entry.quantity}
                    </span>
                  </div>
                  <div className="mt-2 line-clamp-2 text-xs font-semibold text-white">{def.name}</div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                    <span>{ITEM_CATEGORY_LABELS[def.category]}</span>
                    {eq && <span className="font-bold text-emerald-300">Đang mặc</span>}
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="col-span-full py-10 text-center text-xs text-slate-400">
                Không có vật phẩm nào trong danh mục này.
              </div>
            )}
          </div>

          {/* Detail & Equipped Sidebar */}
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-900 p-3.5 text-xs">
            <div className="space-y-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-sky-300">
                <Shield className="h-3.5 w-3.5" />
                Đang trang bị
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Trang phục:</span>
                <span className="truncate pl-2 font-semibold text-white">
                  {equipped.outfit ? ITEM_MAP[equipped.outfit]?.name : 'Mặc định'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Phụ kiện:</span>
                <span className="truncate pl-2 font-semibold text-white">
                  {equipped.accessory ? ITEM_MAP[equipped.accessory]?.name : 'Không'}
                </span>
              </div>
            </div>

            {selectedDef && selectedEntry ? (
              <div className="flex flex-1 flex-col justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-white">{selectedDef.name}</div>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    {ITEM_CATEGORY_LABELS[selectedDef.category]} · {ITEM_RARITY_LABELS[selectedDef.rarity]}
                  </div>
                  <p className="mt-2 leading-relaxed text-slate-200">{selectedDef.description}</p>
                </div>

                <div className="flex flex-col gap-1.5">
                  {selectedDef.category === 'consumable' && (
                    <button
                      type="button"
                      onClick={() => useItem(selectedDef.id)}
                      className="cursor-pointer rounded-xl bg-emerald-500 py-2 font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      Sử dụng
                    </button>
                  )}
                  {selectedDef.equipSlot && (
                    <button
                      type="button"
                      onClick={() =>
                        isEquipped
                          ? unequipSlot(selectedDef.equipSlot!)
                          : equipItem(selectedDef.id)
                      }
                      className="cursor-pointer rounded-xl bg-amber-400 py-2 font-bold text-slate-950 hover:bg-amber-300"
                    >
                      {isEquipped ? 'Tháo trang bị' : 'Trang bị ngay'}
                    </button>
                  )}
                  {selectedDef.droppable && (
                    <button
                      type="button"
                      onClick={() => dropItem(selectedDef.id)}
                      className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-rose-500/30 bg-rose-950/40 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-900/50"
                    >
                      <Trash2 className="h-3 w-3" />
                      Bỏ vật phẩm
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 py-6 text-center text-slate-400">
                Chọn một vật phẩm để xem chi tiết.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
