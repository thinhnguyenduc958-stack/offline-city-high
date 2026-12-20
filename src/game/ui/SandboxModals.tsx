import { useState } from 'react';
import {
  Award,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  Flag,
  Lock,
  MapPin,
  Package,
  Play,
  ShieldAlert,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';
import {
  CITY_LOCATIONS,
  COLLECTIBLES_CATALOG,
  CRIMINAL_MISSIONS,
  DELIVERY_JOBS,
  DRIVING_CHALLENGES,
  FACTIONS_META,
  STREET_RACES,
  TAXI_FARES,
} from '../data/sandboxData';
import { calculateJailFine, computeFactionLevel } from '../systems/SandboxSystem';
import { useGameStore } from '../../store/gameStore';
import { formatNumberVi } from '../../utils/cityLogic';

type ActivityTab = 'race' | 'taxi' | 'delivery' | 'challenge' | 'collect';

export function ActivitiesModal() {
  const closeModal = useGameStore((s) => s.closeModal);
  const startActivity = useGameStore((s) => s.startActivity);
  const activeActivity = useGameStore((s) => s.activeActivity);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const completedActivities = useGameStore((s) => s.completedActivities);
  const collectiblesFound = useGameStore((s) => s.collectiblesFound);
  const setWaypoint = useGameStore((s) => s.setWaypoint);
  const [tab, setTab] = useState<ActivityTab>('race');

  const tabs: Array<{ id: ActivityTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'race', label: 'Đua xe', icon: Flag },
    { id: 'taxi', label: 'Taxi', icon: Car },
    { id: 'delivery', label: 'Giao hàng', icon: Package },
    { id: 'challenge', label: 'Thử thách', icon: Timer },
    { id: 'collect', label: `Khám phá (${collectiblesFound.length}/${COLLECTIBLES_CATALOG.length})`, icon: Sparkles },
  ];

  return (
    <div
      data-testid="activities-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Flag className="h-5 w-5 text-orange-400" />
            <div>
              <h2 className="text-base font-bold text-white">Hoạt động đường phố Skyline</h2>
              <p className="text-[11px] text-slate-400">
                Chọn giải đua, cuốc Taxi, đơn giao hàng hoặc thu thập thẻ khám phá.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-slate-900/70 px-5 py-2.5">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              data-testid={`activity-tab-${id}`}
              onClick={() => setTab(id)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-orange-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {activeActivity && (
          <div className="flex items-center justify-between border-b border-amber-400/25 bg-amber-500/12 px-5 py-2 text-xs">
            <div className="text-amber-200">
              Đang tham gia: <b className="text-white">{activeActivity.title}</b> · {activeActivity.targetLabel}
            </div>
            <button
              type="button"
              onClick={cancelActivity}
              className="cursor-pointer rounded-lg bg-rose-500/85 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
            >
              Hủy hoạt động
            </button>
          </div>
        )}

        <div className="flex-1 space-y-2.5 overflow-y-auto p-5 text-xs">
          {tab === 'race' &&
            STREET_RACES.map((r) => {
              const done = completedActivities.includes(r.id);
              return (
                <div
                  key={r.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-900 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{r.title}</span>
                      {done && (
                        <span className="flex items-center gap-1 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> Đã hoàn thành
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-300">{r.description}</p>
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
                      <span>Thưởng: <b className="text-amber-300">{formatNumberVi(r.rewardMoney)} đ</b></span>
                      <span>XP: <b className="text-sky-300">+{r.rewardXp}</b></span>
                      <span>Giới hạn: <b className="text-white">{r.timeLimitSec}s</b></span>
                      <span>Đối thủ: <b className="text-orange-300">{r.opponents.length} tay đua AI</b></span>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid={`start-race-${r.id}`}
                    onClick={() => startActivity('race', r.id)}
                    className="flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-orange-400"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Bắt đầu đua
                  </button>
                </div>
              );
            })}

          {tab === 'taxi' &&
            TAXI_FARES.map((t) => {
              const done = completedActivities.includes(t.id);
              return (
                <div
                  key={t.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-900 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{t.passengerName}</span>
                      {done && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          Đã chở
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Đón tại <b>{t.pickupLabel}</b> → Trả tại <b>{t.dropoffLabel}</b>
                    </p>
                    <div className="flex gap-3 text-[11px] text-slate-400">
                      <span>Thưởng: <b className="text-amber-300">{formatNumberVi(t.rewardMoney)} đ</b></span>
                      <span>XP: <b className="text-sky-300">+{t.rewardXp}</b></span>
                      <span>Giới hạn: <b className="text-white">{t.timeLimitSec}s</b></span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startActivity('taxi', t.id)}
                    className="shrink-0 cursor-pointer rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                  >
                    Nhận cuốc
                  </button>
                </div>
              );
            })}

          {tab === 'delivery' &&
            DELIVERY_JOBS.map((d) => {
              const done = completedActivities.includes(d.id);
              return (
                <div
                  key={d.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-900 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{d.title}</span>
                      {done && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          Đã giao
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Kiện hàng: <b>{d.parcelLabel}</b> → <b>{d.dropoffLabel}</b>
                    </p>
                    <div className="flex gap-3 text-[11px] text-slate-400">
                      <span>Thưởng: <b className="text-amber-300">{formatNumberVi(d.rewardMoney)} đ</b></span>
                      <span>XP: <b className="text-sky-300">+{d.rewardXp}</b></span>
                      <span>Giới hạn: <b className="text-white">{d.timeLimitSec}s</b></span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startActivity('delivery', d.id)}
                    className="shrink-0 cursor-pointer rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
                  >
                    Nhận đơn
                  </button>
                </div>
              );
            })}

          {tab === 'challenge' &&
            DRIVING_CHALLENGES.map((c) => {
              const done = completedActivities.includes(c.id);
              return (
                <div
                  key={c.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-900 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{c.title}</span>
                      {done && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          Hoàn tất
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-300">{c.description}</p>
                    <div className="flex gap-3 text-[11px] text-slate-400">
                      <span>Thưởng: <b className="text-amber-300">{formatNumberVi(c.rewardMoney)} đ</b></span>
                      <span>XP: <b className="text-sky-300">+{c.rewardXp}</b></span>
                      <span>Giới hạn: <b className="text-white">{c.timeLimitSec}s</b></span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startActivity('challenge', c.id)}
                    className="shrink-0 cursor-pointer rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    Bắt đầu
                  </button>
                </div>
              );
            })}

          {tab === 'collect' && (
            <div className="grid gap-2 sm:grid-cols-2">
              {COLLECTIBLES_CATALOG.map((col) => {
                const found = collectiblesFound.includes(col.id);
                return (
                  <div
                    key={col.id}
                    className={`flex items-center justify-between rounded-xl border p-3 ${
                      found
                        ? 'border-amber-400/35 bg-amber-500/10'
                        : 'border-white/10 bg-slate-900'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">{col.label}</div>
                      <div className="text-[10px] text-slate-400">
                        +{formatNumberVi(col.rewardMoney)} đ · +{col.rewardXp} XP
                      </div>
                    </div>
                    {found ? (
                      <span className="rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        Đã nhặt
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setWaypoint({ x: col.x, z: col.z, label: col.label });
                          closeModal();
                        }}
                        className="flex cursor-pointer items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[10px] font-semibold text-sky-300 hover:bg-slate-700"
                      >
                        <Compass className="h-3 w-3" />
                        Chỉ đường
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CriminalMissionsModal() {
  const closeModal = useGameStore((s) => s.closeModal);
  const criminalMissions = useGameStore((s) => s.criminalMissions);
  const factions = useGameStore((s) => s.factions);
  const startCriminalMission = useGameStore((s) => s.startCriminalMission);
  const abandonCriminalMission = useGameStore((s) => s.abandonCriminalMission);
  const uwLevel = computeFactionLevel(factions.underworld).level;
  const nowMs = Date.now();

  return (
    <div
      data-testid="criminal-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/82 p-4"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-purple-400/30 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-purple-400" />
            <div>
              <h2 className="text-base font-bold text-white">Hợp đồng Thế giới ngầm</h2>
              <p className="text-[11px] text-slate-400">
                Uy tín Ngầm hiện tại: <b className="text-purple-300">Cấp {uwLevel}</b> ({factions.underworld} điểm)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-4 text-xs">
          {CRIMINAL_MISSIONS.map((m) => {
            const prog = criminalMissions[m.id];
            const isActive = prog?.status === 'active';
            const locked = uwLevel < m.requiredUnderworldLevel;
            const cooldownLeft =
              prog && prog.cooldownUntilMs > nowMs
                ? Math.ceil((prog.cooldownUntilMs - nowMs) / 1000)
                : 0;

            return (
              <div
                key={m.id}
                className={`rounded-xl border p-3 ${
                  isActive
                    ? 'border-purple-400/60 bg-purple-950/30'
                    : locked
                      ? 'border-white/10 bg-slate-900/60 opacity-75'
                      : 'border-white/10 bg-slate-900'
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">{m.title}</span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-purple-300">
                        {m.contactName}
                      </span>
                      {prog && prog.completions > 0 && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          Đã làm {prog.completions}x
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-300">{m.briefing}</p>
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
                      <span>Thưởng: <b className="text-amber-300">{formatNumberVi(m.rewardMoney)} đ</b></span>
                      <span>XP: <b className="text-sky-300">+{m.rewardXp}</b></span>
                      <span>Ngầm: <b className="text-purple-300">+{m.underworldRep}</b></span>
                      <span>Rủi ro truy nã: <b className="text-rose-400">+{m.heatAdded} Heat</b></span>
                      <span>Số giai đoạn: <b className="text-white">{m.stages.length}</b></span>
                    </div>
                    {isActive && (
                      <div className="rounded-lg bg-purple-500/15 px-2.5 py-1 text-[11px] font-semibold text-purple-200">
                        Giai đoạn {prog.stageIdx + 1}/{m.stages.length}: {m.stages[prog.stageIdx]?.label}
                      </div>
                    )}
                  </div>

                  <div className="shrink-0">
                    {isActive ? (
                      <button
                        type="button"
                        onClick={() => abandonCriminalMission(m.id)}
                        className="cursor-pointer rounded-xl bg-rose-500/85 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-500"
                      >
                        Hủy hợp đồng
                      </button>
                    ) : locked ? (
                      <div className="flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-2 text-[11px] font-semibold text-slate-400">
                        <Lock className="h-3.5 w-3.5" />
                        Cần Ngầm Cấp {m.requiredUnderworldLevel}
                      </div>
                    ) : cooldownLeft > 0 ? (
                      <div className="flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-2 text-[11px] font-semibold text-amber-300">
                        <Clock className="h-3.5 w-3.5" />
                        Hồi {cooldownLeft}s
                      </div>
                    ) : (
                      <button
                        type="button"
                        data-testid={`start-criminal-${m.id}`}
                        onClick={() => startCriminalMission(m.id)}
                        className="cursor-pointer rounded-xl bg-purple-500 px-4 py-2 text-xs font-bold text-white hover:bg-purple-400"
                      >
                        Nhận hợp đồng
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function FactionsModal() {
  const closeModal = useGameStore((s) => s.closeModal);
  const factions = useGameStore((s) => s.factions);

  return (
    <div
      data-testid="factions-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-white">Danh tiếng & Phe phái</h2>
              <p className="text-[11px] text-slate-400">
                5 hệ thống uy tín mở khóa quyền lợi và phản ứng của thành phố.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-4 text-xs">
          {FACTIONS_META.map((fm) => {
            const pts = factions[fm.id];
            const info = computeFactionLevel(pts);
            return (
              <div key={fm.id} className="rounded-xl border border-white/10 bg-slate-900 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-white">{fm.label}</div>
                    <div className="text-[11px] text-slate-400">{fm.description}</div>
                  </div>
                  <div className="text-right">
                    <span
                      className="rounded-lg px-2 py-0.5 text-xs font-extrabold text-slate-950"
                      style={{ backgroundColor: fm.color }}
                    >
                      Cấp {info.level}
                    </span>
                    <div className="mt-1 text-[10px] tabular-nums text-slate-300">
                      {pts} / {info.nextThreshold}
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{ width: `${info.progressPct}%`, backgroundColor: fm.color }}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {fm.perks.map((perk) => {
                    const unlocked = info.level >= perk.level;
                    return (
                      <span
                        key={perk.level}
                        className={`rounded-md border px-2 py-0.5 text-[10px] ${
                          unlocked
                            ? 'border-emerald-400/40 bg-emerald-500/15 font-semibold text-emerald-300'
                            : 'border-white/10 bg-slate-800/70 text-slate-400'
                        }`}
                      >
                        C{perk.level}: {perk.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function LocationServiceModal() {
  const activeLocationId = useGameStore((s) => s.activeLocationId);
  const closeModal = useGameStore((s) => s.closeModal);
  const performLocationService = useGameStore((s) => s.performLocationService);
  const setWaypoint = useGameStore((s) => s.setWaypoint);
  const money = useGameStore((s) => s.playerStats.money);
  const wantedLevel = useGameStore((s) => s.wanted.level);
  const civilianPoints = useGameStore((s) => s.factions.civilian);
  const impoundedCount = useGameStore((s) => s.ownedVehicles.filter((o) => o.isImpounded).length);
  const civDiscount = computeFactionLevel(civilianPoints).level >= 4 ? 0.8 : 1;
  const liveClearFee =
    wantedLevel > 0 ? Math.round(calculateJailFine(wantedLevel, false) * 0.85 * civDiscount) : 0;

  const loc = CITY_LOCATIONS.find((l) => l.id === activeLocationId);
  if (!loc) return null;

  return (
    <div
      data-testid="location-service-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/78 p-4"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl">
        <div
          className="flex items-center justify-between border-b border-white/10 px-5 py-3.5"
          style={{ borderTop: `4px solid ${loc.color}` }}
        >
          <div className="flex items-center gap-2.5">
            <MapPin className="h-5 w-5" style={{ color: loc.color }} />
            <div>
              <h2 className="text-base font-bold text-white">{loc.name}</h2>
              <p className="text-[11px] text-slate-400">
                Tiền mặt hiện có: <b className="text-amber-300">{formatNumberVi(money)} đ</b>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-5 text-xs">
          <p className="text-slate-300">{loc.description}</p>
          {loc.kind === 'police_station' && (
            <div className="flex gap-3 rounded-xl bg-blue-500/12 px-3 py-2 text-[11px] text-blue-200">
              <span>Truy nã hiện tại: <b className="text-white">{wantedLevel} sao</b></span>
              <span>Xe tạm giữ: <b className="text-amber-300">{impoundedCount}</b></span>
            </div>
          )}
          <div className="space-y-2">
            {loc.services.map((srv) => (
              <div
                key={srv.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900 p-3"
              >
                <div>
                  <div className="font-bold text-white">{srv.label}</div>
                  <div className="text-[10px] text-slate-400">{srv.description}</div>
                </div>
                <button
                  type="button"
                  data-testid={`loc-service-${srv.id}`}
                  onClick={() => performLocationService(loc.id, srv.id)}
                  className="shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:opacity-90"
                  style={{ backgroundColor: loc.color }}
                >
                  {srv.id === 'clear_wanted'
                    ? wantedLevel > 0
                      ? `${formatNumberVi(liveClearFee)} đ`
                      : 'Không truy nã'
                    : srv.cost > 0
                      ? `${formatNumberVi(srv.cost)} đ`
                      : 'Thực hiện'}
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setWaypoint({ x: loc.x, z: loc.z, label: loc.name });
              closeModal();
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-800 py-2 text-xs font-semibold text-sky-300 hover:bg-slate-700"
          >
            <Compass className="h-3.5 w-3.5" />
            Chỉ đường đến địa điểm này
          </button>
        </div>
      </div>
    </div>
  );
}

export function ArrestOverlay() {
  const arrestOverlay = useGameStore((s) => s.arrestOverlay);
  const dismissArrestOverlay = useGameStore((s) => s.dismissArrestOverlay);
  if (!arrestOverlay) return null;

  return (
    <div
      data-testid="arrest-overlay"
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-rose-500/50 bg-slate-950 p-6 text-center shadow-2xl">
        <div className="text-xs font-bold uppercase tracking-widest text-rose-400">
          Sở Cảnh Sát Skyline
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-white">BẠN ĐÃ BỊ BẮT GIỮ</h2>
        <div className="mt-4 space-y-2 rounded-xl border border-white/10 bg-slate-900 p-4 text-xs text-slate-200">
          <div className="flex justify-between">
            <span>Mức truy nã đã xóa:</span>
            <b className="text-amber-300">{arrestOverlay.wantedLevelCleared} sao → 0</b>
          </div>
          <div className="flex justify-between">
            <span>Tiền phạt hành chính:</span>
            <b className="text-rose-400">-{formatNumberVi(arrestOverlay.finePaid)} đ</b>
          </div>
          {arrestOverlay.impoundedVehicleName && (
            <div className="flex justify-between">
              <span>Phương tiện bị tạm giữ:</span>
              <b className="text-orange-300">{arrestOverlay.impoundedVehicleName}</b>
            </div>
          )}
        </div>
        <p className="mt-3 text-[11px] text-slate-400">
          Tiến trình nhân vật, tài sản và nhiệm vụ vẫn được giữ nguyên.
        </p>
        <button
          type="button"
          data-testid="arrest-continue-btn"
          onClick={dismissArrestOverlay}
          className="mt-5 w-full cursor-pointer rounded-xl bg-sky-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-400"
        >
          Tiếp tục tại Sở Cảnh Sát
        </button>
      </div>
    </div>
  );
}

export function TheftProgressBar() {
  const activeTheft = useGameStore((s) => s.activeTheft);
  const cancelTheft = useGameStore((s) => s.cancelTheft);
  if (!activeTheft) return null;

  const pct = Math.min(100, Math.round((activeTheft.elapsed / Math.max(0.1, activeTheft.duration)) * 100));

  return (
    <div
      data-testid="theft-progress-bar"
      className="pointer-events-auto absolute left-1/2 top-28 z-30 w-72 -translate-x-1/2 rounded-xl border border-amber-400/50 bg-slate-950/92 p-3 shadow-2xl"
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="truncate font-bold text-amber-300">Đang mở khóa · {activeTheft.name}</span>
        <span className="font-bold tabular-nums text-white">{pct}%</span>
      </div>
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-amber-400 transition-[width] duration-100"
          style={{ width: `${pct}%` }}
        />
      </div>
      <button
        type="button"
        onClick={cancelTheft}
        className="mt-2 w-full cursor-pointer rounded-lg bg-slate-800 py-1 text-[10px] font-semibold text-slate-300 hover:bg-slate-700"
      >
        Hủy bỏ
      </button>
    </div>
  );
}
