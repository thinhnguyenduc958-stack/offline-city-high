import { Car, Check, Fuel, Home, ShoppingBag, Sofa, Wrench, X } from 'lucide-react';
import { ITEM_CATEGORY_LABELS, ITEM_MAP, SHOP_ITEM_IDS } from '../data/itemsData';
import {
  FURNITURE_CATALOG,
  PROPERTIES_CATALOG,
  VEHICLE_PAINT_COLORS,
  VEHICLES_CATALOG,
} from '../data/worldCatalogData';
import { computeGameplayModifiers } from '../systems/ProgressionSystem';
import { useGameStore } from '../../store/gameStore';
import { formatNumberVi } from '../../utils/cityLogic';

export function ShopModal() {
  const playerStats = useGameStore((s) => s.playerStats);
  const skills = useGameStore((s) => s.skills);
  const equipped = useGameStore((s) => s.equipped);
  const buyItem = useGameStore((s) => s.buyItem);
  const closeModal = useGameStore((s) => s.closeModal);

  const mods = computeGameplayModifiers(skills, equipped);
  const discountPct = Math.round((1 - mods.shopDiscountMultiplier) * 100);

  return (
    <div data-testid="shop-modal" className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-amber-300" />
            <h2 className="text-base font-bold text-white">Cửa hàng Grand Plaza</h2>
            {discountPct > 0 && (
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                Giảm {discountPct}% (Giao tiếp)
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tabular-nums text-amber-300">
              {formatNumberVi(playerStats.money)}
            </span>
            <button type="button" onClick={closeModal} className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {SHOP_ITEM_IDS.map((id) => {
            const item = ITEM_MAP[id];
            const finalPrice = Math.round(item.price * mods.shopDiscountMultiplier);
            return (
              <div key={id} className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900 p-3">
                <div>
                  <div className="text-[10px] font-semibold text-sky-300">
                    {ITEM_CATEGORY_LABELS[item.category]}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-white">{item.name}</div>
                  <p className="mt-1 text-[11px] text-slate-300">{item.description}</p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-bold tabular-nums text-amber-300">
                    {formatNumberVi(finalPrice)}
                  </span>
                  <button
                    type="button"
                    onClick={() => buyItem(id)}
                    className="cursor-pointer rounded-lg bg-amber-400 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
                  >
                    Mua ngay
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function GarageModal() {
  const playerStats = useGameStore((s) => s.playerStats);
  const ownedVehicles = useGameStore((s) => s.ownedVehicles);
  const activeVehicleId = useGameStore((s) => s.activeVehicleId);
  const buyVehicle = useGameStore((s) => s.buyVehicle);
  const selectActiveVehicle = useGameStore((s) => s.selectActiveVehicle);
  const paintVehicle = useGameStore((s) => s.paintVehicle);
  const refuelVehicle = useGameStore((s) => s.refuelVehicle);
  const repairVehicle = useGameStore((s) => s.repairVehicle);
  const summonVehicle = useGameStore((s) => s.summonVehicle);
  const closeModal = useGameStore((s) => s.closeModal);

  return (
    <div data-testid="garage-modal" className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Car className="h-4 w-4 text-sky-300" />
            <h2 className="text-base font-bold text-white">Showroom &amp; Gara xe</h2>
          </div>
          <div className="flex items-center gap-2.5">
            {activeVehicleId && (
              <button
                type="button"
                data-testid="summon-vehicle-btn"
                onClick={() => {
                  summonVehicle();
                  closeModal();
                }}
                className="cursor-pointer rounded-lg border border-sky-400/40 bg-sky-500/20 px-2.5 py-1 text-[11px] font-bold text-sky-200 hover:bg-sky-500/35"
              >
                Gọi xe lại gần
              </button>
            )}
            <span className="text-xs font-bold tabular-nums text-amber-300">
              {formatNumberVi(playerStats.money)}
            </span>
            <button type="button" onClick={closeModal} className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 grid flex-1 grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          {VEHICLES_CATALOG.map((v) => {
            const owned = ownedVehicles.find((o) => o.vehicleId === v.id);
            const isActive = activeVehicleId === v.id;
            return (
              <div
                key={v.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                  isActive ? 'border-amber-400 bg-slate-900' : 'border-white/10 bg-slate-900/85'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">{v.name}</span>
                    {owned && (
                      <span
                        className="h-4 w-4 rounded-full border border-white/30"
                        style={{ backgroundColor: owned.color }}
                      />
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">{v.description}</p>
                  <div className="mt-2 grid grid-cols-3 gap-1 text-[10px] text-slate-300">
                    <div className="rounded bg-slate-800 px-1.5 py-1 text-center">
                      Tốc độ <b className="text-white">{v.maxSpeed}</b>
                    </div>
                    <div className="rounded bg-slate-800 px-1.5 py-1 text-center">
                      Tăng tốc <b className="text-white">{v.acceleration}</b>
                    </div>
                    <div className="rounded bg-slate-800 px-1.5 py-1 text-center">
                      Bình <b className="text-white">{v.fuelCapacity}</b>
                    </div>
                  </div>
                </div>

                {owned ? (
                  <div className="mt-3 space-y-2">
                    <div className="flex justify-between text-[10px] text-slate-300">
                      <span>Nhiên liệu: <b className="text-sky-300">{Math.round(owned.fuel)}</b></span>
                      <span>Độ bền: <b className="text-emerald-300">{Math.round(owned.condition)}%</b></span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {VEHICLE_PAINT_COLORS.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          title={`Sơn ${c.label} (-150)`}
                          onClick={() => paintVehicle(v.id, c.hex)}
                          className="h-5 w-5 cursor-pointer rounded-full border border-white/30"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => selectActiveVehicle(v.id)}
                        className="cursor-pointer rounded-lg bg-sky-500 py-1.5 text-slate-950"
                      >
                        {isActive ? 'Đang dùng' : 'Chọn xe'}
                      </button>
                      <button
                        type="button"
                        onClick={() => refuelVehicle(v.id)}
                        className="flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-amber-400/90 py-1.5 text-slate-950"
                      >
                        <Fuel className="h-3 w-3" />
                        Nạp
                      </button>
                      <button
                        type="button"
                        onClick={() => repairVehicle(v.id)}
                        className="flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-emerald-400/90 py-1.5 text-slate-950"
                      >
                        <Wrench className="h-3 w-3" />
                        Sửa
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-bold tabular-nums text-amber-300">
                      {formatNumberVi(v.price)}
                    </span>
                    <button
                      type="button"
                      data-testid={`buy-vehicle-${v.id}`}
                      onClick={() => buyVehicle(v.id)}
                      className="cursor-pointer rounded-lg bg-amber-400 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
                    >
                      Mua xe
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function PropertyModal() {
  const playerStats = useGameStore((s) => s.playerStats);
  const properties = useGameStore((s) => s.properties);
  const rentProperty = useGameStore((s) => s.rentProperty);
  const buyProperty = useGameStore((s) => s.buyProperty);
  const enterProperty = useGameStore((s) => s.enterProperty);
  const closeModal = useGameStore((s) => s.closeModal);

  return (
    <div data-testid="property-modal" className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Home className="h-4 w-4 text-emerald-300" />
            <h2 className="text-base font-bold text-white">Bất động sản Skyline</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tabular-nums text-amber-300">
              {formatNumberVi(playerStats.money)}
            </span>
            <button type="button" onClick={closeModal} className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 grid flex-1 grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          {PROPERTIES_CATALOG.map((p) => {
            const own = properties.find((o) => o.propertyId === p.id);
            return (
              <div key={p.id} className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900 p-3.5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">{p.name}</span>
                    {own && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        {own.mode === 'owned' ? 'Đã mua' : 'Đang thuê'}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-sky-300">{p.areaSqm} m²</div>
                  <p className="mt-1 text-[11px] text-slate-300">{p.description}</p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {own ? (
                    <button
                      type="button"
                      onClick={() => enterProperty(p.id)}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-sky-500 py-1.5 text-xs font-bold text-slate-950"
                    >
                      <Sofa className="h-3.5 w-3.5" />
                      Vào nhà &amp; Nội thất
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => rentProperty(p.id)}
                        className="flex-1 cursor-pointer rounded-lg bg-sky-500 py-1.5 text-[11px] font-bold text-slate-950"
                      >
                        Thuê ({formatNumberVi(p.rentPrice)})
                      </button>
                      <button
                        type="button"
                        onClick={() => buyProperty(p.id)}
                        className="flex-1 cursor-pointer rounded-lg bg-amber-400 py-1.5 text-[11px] font-bold text-slate-950"
                      >
                        Mua ({formatNumberVi(p.buyPrice)})
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function InteriorModal() {
  const activePropertyId = useGameStore((s) => s.activePropertyId);
  const properties = useGameStore((s) => s.properties);
  const toggleFurniture = useGameStore((s) => s.toggleFurniture);
  const restInProperty = useGameStore((s) => s.restInProperty);
  const closeModal = useGameStore((s) => s.closeModal);

  const def = PROPERTIES_CATALOG.find((p) => p.id === activePropertyId);
  const own = properties.find((o) => o.propertyId === activePropertyId);
  if (!def || !own) return null;

  return (
    <div data-testid="interior-modal" className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/78 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-slate-950/96 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h2 className="text-base font-bold text-white">{def.name}</h2>
            <p className="text-[11px] text-sky-300">Tùy chỉnh bố cục nội thất &amp; nghỉ ngơi</p>
          </div>
          <button type="button" onClick={closeModal} className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Interactive Room Floorplan Preview */}
          <div className="relative h-56 overflow-hidden rounded-xl border border-white/15 bg-[#262b36] p-3">
            <div className="absolute inset-3 rounded-lg border border-dashed border-white/15 bg-[#303746]">
              {own.furniture.includes('desk') && (
                <div className="absolute left-3 top-3 rounded bg-amber-800 px-3 py-1.5 text-[10px] font-bold text-amber-100 shadow">
                  Bàn làm việc
                </div>
              )}
              {own.furniture.includes('monitor') && (
                <div className="absolute left-4 top-12 rounded bg-sky-600 px-2 py-0.5 text-[9px] font-bold text-white shadow">
                  Màn hình 4K
                </div>
              )}
              {own.furniture.includes('sofa') && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded bg-slate-700 px-6 py-2 text-[10px] font-bold text-slate-100 shadow">
                  Sofa
                </div>
              )}
              {own.furniture.includes('plant') && (
                <div className="absolute right-3 top-3 rounded-full bg-emerald-600 px-2.5 py-2 text-[9px] font-bold text-white shadow">
                  Cây
                </div>
              )}
              {own.furniture.includes('lamp') && (
                <div className="absolute bottom-4 right-4 rounded-full bg-amber-400 px-2 py-1 text-[9px] font-bold text-slate-950 shadow">
                  Đèn
                </div>
              )}
              {own.furniture.includes('bookshelf') && (
                <div className="absolute bottom-4 left-3 rounded bg-amber-900 px-2 py-3 text-[9px] font-bold text-amber-100 shadow">
                  Kệ sách
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-2">
            <div className="space-y-1.5">
              {FURNITURE_CATALOG.map((f) => {
                const placed = own.furniture.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => toggleFurniture(def.id, f.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-1.5 text-xs transition ${
                      placed
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                        : 'border-white/10 bg-slate-900 text-slate-200 hover:border-white/30'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {placed && <Check className="h-3.5 w-3.5" />}
                      {f.name}
                    </span>
                    <span className="text-[10px] font-bold tabular-nums text-amber-300">
                      {placed ? 'Đã đặt' : formatNumberVi(f.price)}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={restInProperty}
              className="mt-2 w-full cursor-pointer rounded-xl bg-amber-400 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              Nghỉ ngơi (Hồi 100% Năng lượng)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
