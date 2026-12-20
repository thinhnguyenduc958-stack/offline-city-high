import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  Fuel,
  Gauge,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  VEHICLE_CATEGORY_LABELS,
  VEHICLE_PAINT_COLORS,
  VEHICLES_CATALOG,
} from '../data/worldCatalogData';
import type { VehicleCategory } from '../types/gameTypes';
import { useGameStore } from '../../store/gameStore';
import { formatNumberVi } from '../../utils/cityLogic';
import { VehiclePreview3D } from './VehiclePreview3D';

const CATEGORY_TABS: Array<'all' | VehicleCategory> = [
  'all',
  'sedan',
  'suv',
  'sport',
  'luxury',
  'ev',
];

export function DealershipModal() {
  const playerStats = useGameStore((s) => s.playerStats);
  const ownedVehicles = useGameStore((s) => s.ownedVehicles);
  const inShowroomInterior = useGameStore((s) => s.inShowroomInterior);
  const initialVehicleId = useGameStore((s) => s.dealershipInitialVehicleId);
  const purchaseVehicleWithDelivery = useGameStore((s) => s.purchaseVehicleWithDelivery);
  const deliverVehicleToLot = useGameStore((s) => s.deliverVehicleToLot);
  const exitShowroom = useGameStore((s) => s.exitShowroom);
  const setWaypoint = useGameStore((s) => s.setWaypoint);
  const closeModal = useGameStore((s) => s.closeModal);

  const [category, setCategory] = useState<'all' | VehicleCategory>('all');
  const [selectedId, setSelectedId] = useState(initialVehicleId || VEHICLES_CATALOG[0].id);
  const [selectedColor, setSelectedColor] = useState(VEHICLES_CATALOG[0].defaultColor);
  const [step, setStep] = useState<'browse' | 'confirm' | 'success'>('browse');

  const filtered =
    category === 'all'
      ? VEHICLES_CATALOG
      : VEHICLES_CATALOG.filter((v) => v.category === category);

  const selected =
    VEHICLES_CATALOG.find((v) => v.id === selectedId) ?? filtered[0] ?? VEHICLES_CATALOG[0];

  useEffect(() => {
    if (initialVehicleId) {
      const target = VEHICLES_CATALOG.find((v) => v.id === initialVehicleId);
      if (target) {
        setSelectedId(target.id);
        setSelectedColor(target.defaultColor);
      }
    }
  }, [initialVehicleId]);

  useEffect(() => {
    setSelectedColor(selected.defaultColor);
  }, [selected.id, selected.defaultColor]);

  const owned = ownedVehicles.find((o) => o.vehicleId === selected.id);
  const canAfford = playerStats.money >= selected.price;

  const handleConfirmPurchase = () => {
    const ok = purchaseVehicleWithDelivery(selected.id, selectedColor);
    if (ok) {
      setStep('success');
    } else {
      setStep('browse');
    }
  };

  return (
    <div
      data-testid="dealership-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-3 md:p-6"
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-sky-400/25 bg-slate-950/96 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
              <Car className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-wide text-white">
                AUTO SHOWROOM · SKYLINE MOTORS
              </h2>
              <p className="text-[11px] text-sky-300">
                Khu Thương Mại · Trưng bày &amp; Bàn giao xe chính hãng
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-bold tabular-nums text-amber-300">
              Số dư: {formatNumberVi(playerStats.money)} đ
            </div>
            <button
              type="button"
              onClick={closeModal}
              className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Đóng showroom"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Purchase Success & Delivery Screen */}
        {step === 'success' ? (
          <div
            data-testid="purchase-success-screen"
            className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <div>
              <h3 className="text-2xl font-extrabold text-white">Mua xe thành công!</h3>
              <p className="mt-1 text-sm text-slate-200">
                Chúc mừng bạn đã sở hữu <b className="text-sky-300">{selected.name}</b>.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Xe đã được chuyển đến <b>Khu Giao Xe</b> ngay bên phải Auto Showroom. Hãy đến gần và nhấn <b>[F]</b> để lên xe.
              </p>
            </div>

            <VehiclePreview3D category={selected.category} color={selectedColor} width={340} height={190} />

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                data-testid="collect-vehicle-btn"
                onClick={() => {
                  deliverVehicleToLot(selected.id);
                  if (inShowroomInterior) {
                    exitShowroom();
                  } else {
                    setWaypoint({ x: -26.2, z: 25.8, label: `Khu Giao Xe · ${selected.name}` });
                    closeModal();
                  }
                }}
                className="flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"
              >
                <MapPin className="h-4 w-4" />
                Nhận xe tại bãi giao xe
              </button>
              <button
                type="button"
                onClick={() => setStep('browse')}
                className="cursor-pointer rounded-xl border border-white/15 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Tiếp tục xem xe
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
            {/* Left column: Categories + Catalog */}
            <div className="flex w-full flex-col border-b border-white/10 p-3 md:w-72 md:border-b-0 md:border-r">
              <div className="flex flex-wrap gap-1.5 pb-2.5">
                {CATEGORY_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    data-testid={`dealer-cat-${tab}`}
                    onClick={() => {
                      setCategory(tab);
                      setStep('browse');
                      const nextList =
                        tab === 'all'
                          ? VEHICLES_CATALOG
                          : VEHICLES_CATALOG.filter((v) => v.category === tab);
                      if (nextList.length > 0 && !nextList.some((v) => v.id === selectedId)) {
                        setSelectedId(nextList[0].id);
                      }
                    }}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      category === tab
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {VEHICLE_CATEGORY_LABELS[tab]}
                  </button>
                ))}
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto pr-1">
                {filtered.map((v) => {
                  const isOwned = ownedVehicles.some((o) => o.vehicleId === v.id);
                  const active = selected.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      data-testid={`dealer-item-${v.id}`}
                      onClick={() => {
                        setSelectedId(v.id);
                        setStep('browse');
                      }}
                      className={`w-full cursor-pointer rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-sky-400 bg-sky-500/15'
                          : 'border-white/10 bg-slate-900 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                            {VEHICLE_CATEGORY_LABELS[v.category]}
                          </div>
                          <div className="text-xs font-bold text-white">{v.name}</div>
                        </div>
                        <span
                          className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                          style={{ backgroundColor: v.defaultColor }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px]">
                        <span className="font-bold tabular-nums text-amber-300">
                          {formatNumberVi(v.price)} đ
                        </span>
                        {isOwned ? (
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            Đã sở hữu
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">
                            {v.maxSpeed * 10} km/h
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right column: 3D Preview + Specs + Purchase Confirmation */}
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 md:flex-row">
              <div className="flex flex-col items-center gap-3">
                <VehiclePreview3D
                  category={selected.category}
                  color={owned ? owned.color : selectedColor}
                  width={360}
                  height={235}
                />

                {!owned && (
                  <div className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-slate-900 px-3 py-2">
                    <span className="text-[11px] font-semibold text-slate-300">Màu sơn:</span>
                    <div className="flex gap-1.5">
                      {VEHICLE_PAINT_COLORS.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          title={c.label}
                          onClick={() => setSelectedColor(c.hex)}
                          className={`h-6 w-6 cursor-pointer rounded-full border-2 transition ${
                            selectedColor === c.hex ? 'scale-110 border-amber-400' : 'border-white/25'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <p className="max-w-[360px] text-center text-xs leading-relaxed text-slate-300">
                  {selected.description}
                </p>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-300">
                      {VEHICLE_CATEGORY_LABELS[selected.category]}
                    </span>
                    {owned && (
                      <span className="flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        <ShieldCheck className="h-3 w-3" />
                        Đã sở hữu
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-xl font-extrabold text-white">{selected.name}</h3>
                  <div className="mt-1 text-lg font-extrabold tabular-nums text-amber-300">
                    {formatNumberVi(selected.price)} đ
                  </div>

                  {/* Performance Stats */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl border border-white/10 bg-slate-900 p-2.5">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Gauge className="h-3 w-3 text-sky-300" /> Tốc độ tối đa
                      </div>
                      <div className="mt-0.5 font-bold text-white">{selected.maxSpeed * 10} km/h</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900 p-2.5">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Zap className="h-3 w-3 text-amber-300" /> Tăng tốc
                      </div>
                      <div className="mt-0.5 font-bold text-white">{selected.acceleration}/25</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900 p-2.5">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Sparkles className="h-3 w-3 text-emerald-300" /> Công suất
                      </div>
                      <div className="mt-0.5 font-bold text-white">{selected.powerHp ?? 260} HP</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900 p-2.5">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Fuel className="h-3 w-3 text-cyan-300" /> Dung tích bình / pin
                      </div>
                      <div className="mt-0.5 font-bold text-white">{selected.fuelCapacity}</div>
                    </div>
                    <div className="col-span-2 flex items-center justify-between rounded-xl border border-white/10 bg-slate-900 px-3 py-2">
                      <span className="flex items-center gap-1 text-[11px] text-slate-400">
                        <Users className="h-3.5 w-3.5 text-slate-300" /> Số chỗ ngồi
                      </span>
                      <span className="font-bold text-white">{selected.seats ?? 4} chỗ</span>
                    </div>
                  </div>
                </div>

                {/* Purchase / Ownership / Confirmation Action */}
                <div className="space-y-2">
                  {owned ? (
                    <button
                      type="button"
                      onClick={() => {
                        deliverVehicleToLot(selected.id);
                        if (inShowroomInterior) exitShowroom();
                        else closeModal();
                      }}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      <MapPin className="h-4 w-4" />
                      Nhận xe tại bãi giao xe
                    </button>
                  ) : step === 'confirm' ? (
                    <div
                      data-testid="purchase-confirm-box"
                      className="rounded-xl border border-amber-400/50 bg-amber-400/10 p-3"
                    >
                      <div className="text-xs font-bold text-amber-200">
                        Xác nhận mua {selected.name}?
                      </div>
                      <div className="mt-1 text-[11px] text-slate-200">
                        Thanh toán: <b className="text-amber-300">{formatNumberVi(selected.price)} đ</b>
                        {' · '}Còn lại:{' '}
                        <b className="text-emerald-300">
                          {formatNumberVi(playerStats.money - selected.price)} đ
                        </b>
                      </div>
                      <div className="mt-2.5 flex gap-2">
                        <button
                          type="button"
                          data-testid="confirm-purchase-btn"
                          onClick={handleConfirmPurchase}
                          className="flex-1 cursor-pointer rounded-lg bg-amber-400 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                        >
                          Xác nhận mua
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep('browse')}
                          className="cursor-pointer rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200"
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {!canAfford && (
                        <div
                          data-testid="insufficient-funds-warning"
                          className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-[11px] font-semibold text-rose-200"
                        >
                          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
                          Số dư không đủ! Cần thêm {formatNumberVi(selected.price - playerStats.money)} đ để mua xe này.
                        </div>
                      )}
                      <button
                        type="button"
                        data-testid="buy-dealership-btn"
                        disabled={!canAfford}
                        onClick={() => setStep('confirm')}
                        className="w-full cursor-pointer rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                      >
                        {canAfford ? `Mua xe (${formatNumberVi(selected.price)} đ)` : 'Không đủ tiền'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
