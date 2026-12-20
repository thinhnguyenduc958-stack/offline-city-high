import { Car, Compass, Map as MapIcon, Navigation, X } from 'lucide-react';
import { BUILDINGS } from '../../data/buildings';
import { DISTRICTS } from '../../data/districts';
import { CITY_BLOCKS, ROAD_COORDS, ROAD_WIDTH } from '../../data/layout';
import { NPCS } from '../../data/npcData';
import { CITY_LOCATIONS } from '../data/sandboxData';
import { playerRuntime, useGameStore } from '../../store/gameStore';

const WORLD_SPAN = 132;
const MAP_PX = 420;

const toMap = (v: number) => ((v + WORLD_SPAN / 2) / WORLD_SPAN) * MAP_PX;

export function WorldMapModal() {
  const closeModal = useGameStore((s) => s.closeModal);
  const setViewMode = useGameStore((s) => s.setViewMode);
  const waypoint = useGameStore((s) => s.waypoint);
  const setWaypoint = useGameStore((s) => s.setWaypoint);
  const exploredDistricts = useGameStore((s) => s.exploredDistricts);
  const worldEvents = useGameStore((s) => s.worldEvents);
  const claimWorldEvent = useGameStore((s) => s.claimWorldEvent);
  const openLocation = useGameStore((s) => s.openLocation);
  const activeActivity = useGameStore((s) => s.activeActivity);
  const policeUnits = useGameStore((s) => s.policeUnits);
  const wantedLevel = useGameStore((s) => s.wanted.level);

  const px = toMap(playerRuntime.x);
  const pz = toMap(playerRuntime.z);

  return (
    <div
      data-testid="world-map-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/78 p-4"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col gap-4 overflow-hidden rounded-2xl border border-white/15 bg-slate-950 p-5 shadow-2xl md:flex-row">
        <div className="flex flex-col items-center">
          <div className="relative overflow-hidden rounded-xl border border-white/15 bg-slate-900">
            <svg width={MAP_PX} height={MAP_PX} viewBox={`0 0 ${MAP_PX} ${MAP_PX}`} className="block max-h-[68vh] w-full max-w-[420px]">
              <rect width={MAP_PX} height={MAP_PX} fill="#283d2c" />
              {CITY_BLOCKS.map((b) => (
                <rect
                  key={`${b.cx}-${b.cz}`}
                  x={toMap(b.cx - 14.5)}
                  y={toMap(b.cz - 14.5)}
                  width={(29 / WORLD_SPAN) * MAP_PX}
                  height={(29 / WORLD_SPAN) * MAP_PX}
                  rx={4}
                  fill={b.districtId === 'recreation' ? '#365f3a' : '#334155'}
                />
              ))}
              {ROAD_COORDS.map((rc) => {
                const rw = (ROAD_WIDTH / WORLD_SPAN) * MAP_PX;
                return (
                  <g key={rc}>
                    <rect x={0} y={toMap(rc) - rw / 2} width={MAP_PX} height={rw} fill="#1e293b" />
                    <rect x={toMap(rc) - rw / 2} y={0} width={rw} height={MAP_PX} fill="#1e293b" />
                  </g>
                );
              })}
              <ellipse cx={toMap(-0.8)} cy={toMap(-0.8)} rx={18} ry={12} fill="#0ea5e9" fillOpacity={0.75} />

              {BUILDINGS.map((b) => {
                const isDealer = b.id === 'auto_dealership_01';
                return (
                  <g
                    key={b.id}
                    onClick={() =>
                      setWaypoint({
                        x: b.position[0],
                        z: b.position[2],
                        label: isDealer ? 'Showroom ô tô' : b.name,
                      })
                    }
                    className="cursor-pointer"
                  >
                    <rect
                      x={toMap(b.position[0] - b.footprint[0] / 2)}
                      y={toMap(b.position[2] - b.footprint[1] / 2)}
                      width={Math.max(8, (b.footprint[0] / WORLD_SPAN) * MAP_PX)}
                      height={Math.max(8, (b.footprint[1] / WORLD_SPAN) * MAP_PX)}
                      rx={2}
                      fill={isDealer ? '#0ea5e9' : b.id === 'biz-hq' ? '#60a5fa' : '#94a3b8'}
                      fillOpacity={isDealer ? 0.96 : 0.85}
                      stroke={isDealer ? '#e0f2fe' : undefined}
                      strokeWidth={isDealer ? 1.4 : 0}
                    />
                    {isDealer && (
                      <text
                        x={toMap(b.position[0])}
                        y={toMap(b.position[2]) + 3}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="bold"
                        fill="#0f172a"
                      >
                        AUTO
                      </text>
                    )}
                  </g>
                );
              })}

              {NPCS.map((n) => (
                <circle
                  key={n.id}
                  cx={toMap(n.waypoints[0][0])}
                  cy={toMap(n.waypoints[0][1])}
                  r={n.isQuestGiver ? 6 : 3.5}
                  fill={n.isQuestGiver ? '#fbbf24' : '#e2e8f0'}
                  stroke="#0f172a"
                  strokeWidth={1.2}
                />
              ))}

              {/* All 12 Interactive City Locations */}
              {CITY_LOCATIONS.map((loc) => (
                <g
                  key={loc.id}
                  onClick={() => openLocation(loc.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={toMap(loc.x)}
                    cy={toMap(loc.z)}
                    r={6.5}
                    fill={loc.color}
                    stroke="#0f172a"
                    strokeWidth={1.4}
                  />
                  <circle cx={toMap(loc.x)} cy={toMap(loc.z)} r={2.2} fill="#f8fafc" />
                </g>
              ))}

              {/* Police Units visible when wanted or nearby */}
              {policeUnits
                .filter(
                  (p) =>
                    p.active &&
                    (wantedLevel > 0 || Math.hypot(p.x - playerRuntime.x, p.z - playerRuntime.z) < 30),
                )
                .map((p) => (
                  <g key={p.id} transform={`translate(${toMap(p.x)}, ${toMap(p.z)})`}>
                    <rect x={-3.5} y={-3.5} width={7} height={7} rx={1} fill="#ef4444" stroke="#3b82f6" strokeWidth={1.5} />
                  </g>
                ))}

              {/* Active Activity Checkpoint */}
              {activeActivity && (
                <g transform={`translate(${toMap(activeActivity.targetX)}, ${toMap(activeActivity.targetZ)})`}>
                  <circle r={12} fill="#f97316" fillOpacity={0.28} stroke="#f97316" strokeWidth={2} />
                  <circle r={4.5} fill="#fb923c" />
                </g>
              )}

              {waypoint && (
                <g transform={`translate(${toMap(waypoint.x)}, ${toMap(waypoint.z)})`}>
                  <circle r={11} fill="#38bdf8" fillOpacity={0.25} stroke="#38bdf8" strokeWidth={1.5} />
                  <circle r={4} fill="#38bdf8" />
                </g>
              )}

              <g transform={`translate(${px}, ${pz})`}>
                <circle r={7} fill="#fbbf24" stroke="#0f172a" strokeWidth={1.8} />
              </g>
            </svg>
            <div className="pointer-events-none absolute right-2 top-2 flex items-center gap-1 rounded bg-slate-950/85 px-2 py-0.5 text-[10px] font-bold text-slate-200">
              <Compass className="h-3 w-3 text-sky-300" />
              BẮC
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Nhấn vào tòa nhà để đặt điểm chỉ đường (Waypoint).
          </p>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-2">
              <MapIcon className="h-4 w-4 text-emerald-300" />
              <h2 className="text-base font-bold text-white">Bản đồ thế giới Skyline</h2>
            </div>
            <button
              type="button"
              onClick={closeModal}
              className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1 text-xs">
            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-slate-200">
                Phân khu đã khám phá ({exploredDistricts.length}/5)
              </div>
              {DISTRICTS.map((d) => {
                const visited = exploredDistricts.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setWaypoint({ x: d.center[0], z: d.center[2], label: d.name })}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg bg-slate-900 px-2.5 py-1.5 hover:bg-slate-800"
                  >
                    <span className="flex items-center gap-2 text-slate-100">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                      {d.name}
                    </span>
                    <span className={visited ? 'text-[10px] font-bold text-emerald-300' : 'text-[10px] text-slate-500'}>
                      {visited ? 'Đã đến' : 'Chưa đến'}
                    </span>
                  </button>
                );
              })}
              {/* Featured Dealership Marker */}
              <button
                type="button"
                data-testid="map-waypoint-dealership"
                onClick={() => {
                  setWaypoint({ x: -38.5, z: 21.8, label: 'Showroom ô tô' });
                  closeModal();
                }}
                className="mt-2 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-2 text-left hover:bg-sky-500/25"
              >
                <span className="flex min-w-0 items-center gap-2 text-sky-200">
                  <Car className="h-4 w-4 shrink-0 text-sky-300" />
                  <span className="min-w-0">
                    <b className="block truncate text-xs text-white">Showroom ô tô</b>
                    <span className="block truncate text-[10px] text-sky-300">Khu Thương Mại · AUTO SHOWROOM</span>
                  </span>
                </span>
                <span className="shrink-0 whitespace-nowrap rounded bg-sky-500 px-2.5 py-1 text-[10px] font-bold text-slate-950">
                  Chỉ đường
                </span>
              </button>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-slate-200">
                Địa điểm dịch vụ ({CITY_LOCATIONS.length})
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {CITY_LOCATIONS.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    data-testid={`map-loc-${loc.id}`}
                    onClick={() => openLocation(loc.id)}
                    className="flex cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-2 py-1.5 text-left hover:bg-slate-800"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: loc.color }}
                    />
                    <span className="truncate text-[11px] font-medium text-slate-100">
                      {loc.shortLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-amber-300">Sự kiện thành phố</div>
              {worldEvents.map((ev) => {
                const canClaim = exploredDistricts.includes(ev.districtId) && !ev.completed;
                return (
                  <div key={ev.id} className="rounded-lg border border-white/10 bg-slate-900 p-2">
                    <div className="font-bold text-white">{ev.title}</div>
                    <div className="text-[10px] text-slate-300">{ev.description}</div>
                    {ev.completed ? (
                      <div className="mt-1 text-[10px] font-bold text-emerald-400">Đã nhận thưởng</div>
                    ) : canClaim ? (
                      <button
                        type="button"
                        onClick={() => claimWorldEvent(ev.id)}
                        className="mt-1.5 cursor-pointer rounded bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950"
                      >
                        Nhận thưởng (+{ev.rewardMoney})
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setViewMode('map')}
            className="flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
          >
            <Navigation className="h-3.5 w-3.5" />
            Mở chế độ Bản đồ 3D Kiến trúc
          </button>
        </div>
      </div>
    </div>
  );
}
