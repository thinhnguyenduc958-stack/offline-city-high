import { Compass, Map as MapIcon, Navigation, X } from 'lucide-react';
import { BUILDINGS } from '../../data/buildings';
import { DISTRICTS } from '../../data/districts';
import { CITY_BLOCKS, ROAD_COORDS, ROAD_WIDTH } from '../../data/layout';
import { NPCS } from '../../data/npcData';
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

  const px = toMap(playerRuntime.x);
  const pz = toMap(playerRuntime.z);

  return (
    <div
      data-testid="world-map-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/78 p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col gap-4 rounded-2xl border border-white/15 bg-slate-950/96 p-5 shadow-2xl md:flex-row">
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

              {BUILDINGS.map((b) => (
                <g
                  key={b.id}
                  onClick={() => setWaypoint({ x: b.position[0], z: b.position[2], label: b.name })}
                  className="cursor-pointer"
                >
                  <rect
                    x={toMap(b.position[0] - b.footprint[0] / 2)}
                    y={toMap(b.position[2] - b.footprint[1] / 2)}
                    width={Math.max(8, (b.footprint[0] / WORLD_SPAN) * MAP_PX)}
                    height={Math.max(8, (b.footprint[1] / WORLD_SPAN) * MAP_PX)}
                    rx={2}
                    fill={b.id === 'biz-hq' ? '#60a5fa' : '#94a3b8'}
                    fillOpacity={0.85}
                  />
                </g>
              ))}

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

        <div className="flex flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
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

            <div className="mt-3 space-y-1.5 text-xs">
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
            </div>

            <div className="mt-4 space-y-1.5 text-xs">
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
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
          >
            <Navigation className="h-3.5 w-3.5" />
            Mở chế độ Bản đồ 3D Kiến trúc
          </button>
        </div>
      </div>
    </div>
  );
}
