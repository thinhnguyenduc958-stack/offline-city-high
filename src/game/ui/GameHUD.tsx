import { useEffect, useState } from 'react';
import {
  Award,
  Backpack,
  Car,
  Clock,
  Cloud,
  CloudRain,
  Compass,
  Eye,
  Flag,
  Heart,
  Home,
  Map,
  MapPin,
  Pause,
  RotateCcw,
  ShieldAlert,
  ShoppingBag,
  Smartphone,
  Star,
  Sun,
  Target,
  User,
  Utensils,
  Wallet,
  X,
  Zap,
  Navigation,
  LogOut,
} from 'lucide-react';
import { CRIMINAL_MISSIONS } from '../data/sandboxData';
import { BUILDINGS } from '../../data/buildings';
import { CITY_BLOCKS, ROAD_COORDS, ROAD_WIDTH } from '../../data/layout';
import { NPCS } from '../../data/npcData';
import { TUTORIAL_TIPS } from '../data/settingsData';
import { AUTO_DEALERSHIP_ID } from '../data/worldCatalogData';
import type { WeatherType } from '../types/gameTypes';
import { useCityStore } from '../../store/cityStore';
import { npcRuntimeMap, playerRuntime, useGameStore } from '../../store/gameStore';
import { formatGameTime, formatNumberVi } from '../../utils/cityLogic';

const WORLD_SPAN = 132;
const MAP_SIZE = 128;

function toMapCoord(worldVal: number): number {
  return ((worldVal + WORLD_SPAN / 2) / WORLD_SPAN) * MAP_SIZE;
}

function MeterBar({
  icon: Icon,
  label,
  value,
  barClass,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  barClass: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 shrink-0 text-slate-200" />
      <div className="flex flex-1 flex-col gap-0.5">
        <div className="flex items-center justify-between text-[10px] leading-none">
          <span className="font-medium text-slate-300">{label}</span>
          <span className="font-semibold tabular-nums text-white">{pct}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div className={`h-full rounded-full transition-[width] duration-200 ${barClass}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

function MiniMap({ rewardClaimed }: { rewardClaimed: boolean }) {
  const waypoint = useGameStore((s) => s.waypoint);
  const openModal = useGameStore((s) => s.openModal);
  const [pose, setPose] = useState({ x: playerRuntime.x, z: playerRuntime.z, yaw: playerRuntime.yaw });

  useEffect(() => {
    const id = window.setInterval(() => {
      setPose({ x: playerRuntime.x, z: playerRuntime.z, yaw: playerRuntime.yaw });
    }, 125);
    return () => window.clearInterval(id);
  }, []);

  const px = toMapCoord(pose.x);
  const pz = toMapCoord(pose.z);
  const deg = (-pose.yaw * 180) / Math.PI;

  return (
    <button
      type="button"
      onClick={() => openModal('world_map')}
      title="Mở bản đồ thế giới (M)"
      className="relative block cursor-pointer overflow-hidden rounded-lg border border-white/15 bg-slate-900"
    >
      <svg width={MAP_SIZE} height={MAP_SIZE} viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`} className="block">
        <rect width={MAP_SIZE} height={MAP_SIZE} fill="#2d4131" />
        {CITY_BLOCKS.map((b) => (
          <rect
            key={`${b.cx}-${b.cz}`}
            x={toMapCoord(b.cx - 14.5)}
            y={toMapCoord(b.cz - 14.5)}
            width={(29 / WORLD_SPAN) * MAP_SIZE}
            height={(29 / WORLD_SPAN) * MAP_SIZE}
            rx={1.5}
            fill={b.districtId === 'recreation' ? '#3d6b41' : '#334155'}
          />
        ))}
        {ROAD_COORDS.map((rc) => {
          const rw = (ROAD_WIDTH / WORLD_SPAN) * MAP_SIZE;
          return (
            <g key={rc}>
              <rect x={0} y={toMapCoord(rc) - rw / 2} width={MAP_SIZE} height={rw} fill="#1e293b" />
              <rect x={toMapCoord(rc) - rw / 2} y={0} width={rw} height={MAP_SIZE} fill="#1e293b" />
            </g>
          );
        })}
        <ellipse cx={toMapCoord(-0.8)} cy={toMapCoord(-0.8)} rx={5.5} ry={3.8} fill="#0ea5e9" fillOpacity={0.78} />
        {BUILDINGS.map((b) => (
          <rect
            key={b.id}
            x={toMapCoord(b.position[0] - b.footprint[0] / 2)}
            y={toMapCoord(b.position[2] - b.footprint[1] / 2)}
            width={Math.max(2, (b.footprint[0] / WORLD_SPAN) * MAP_SIZE)}
            height={Math.max(2, (b.footprint[1] / WORLD_SPAN) * MAP_SIZE)}
            rx={0.6}
            fill={
              b.id === AUTO_DEALERSHIP_ID
                ? '#0ea5e9'
                : b.id === 'biz-hq'
                  ? '#60a5fa'
                  : b.id === 'biz-reception'
                    ? '#93c5fd'
                    : '#64748b'
            }
          />
        ))}
        {NPCS.map((npc) => {
          const st = npcRuntimeMap[npc.id];
          if (npc.isQuestGiver) return null;
          return (
            <circle
              key={npc.id}
              cx={toMapCoord(st ? st.x : npc.waypoints[0][0])}
              cy={toMapCoord(st ? st.z : npc.waypoints[0][1])}
              r={1.7}
              fill="#cbd5e1"
            />
          );
        })}
        {waypoint && (
          <g transform={`translate(${toMapCoord(waypoint.x)}, ${toMapCoord(waypoint.z)})`}>
            <circle r={4.6} fill={rewardClaimed ? '#38bdf8' : '#fbbf24'} fillOpacity={0.3} />
            <circle r={2.5} fill={rewardClaimed ? '#38bdf8' : '#fbbf24'} stroke="#0f172a" strokeWidth={0.7} />
          </g>
        )}
        <g transform={`translate(${px}, ${pz}) rotate(${deg})`}>
          <polygon points="0,-5 3.6,3.8 0,1.6 -3.6,3.8" fill="#38bdf8" stroke="#0f172a" strokeWidth={0.9} />
        </g>
      </svg>
      <div className="pointer-events-none absolute right-1 top-1 flex items-center gap-0.5 rounded bg-slate-950/80 px-1 py-0.5 text-[9px] font-bold text-slate-200">
        <Compass className="h-2.5 w-2.5 text-sky-300" />
        B
      </div>
    </button>
  );
}

function FpsBadge() {
  const [fps, setFps] = useState(60);
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let rafId = 0;
    const loop = (now: number) => {
      frames += 1;
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);
  return (
    <div className="rounded bg-slate-950/85 px-2 py-0.5 text-[10px] font-bold tabular-nums text-emerald-300">
      {fps} FPS
    </div>
  );
}

const WEATHER_ORDER: WeatherType[] = ['clear', 'cloudy', 'rain'];

function WaypointPill() {
  const waypoint = useGameStore((s) => s.waypoint);
  const setWaypoint = useGameStore((s) => s.setWaypoint);
  const inShowroomInterior = useGameStore((s) => s.inShowroomInterior);
  const [nav, setNav] = useState({ dist: 0, angleDeg: 0 });

  useEffect(() => {
    if (!waypoint || inShowroomInterior) return;
    const update = () => {
      const dx = waypoint.x - playerRuntime.x;
      const dz = waypoint.z - playerRuntime.z;
      const dist = Math.round(Math.hypot(dx, dz));
      // Relative heading angle relative to camera/player yaw
      const targetAngle = Math.atan2(dx, -dz);
      const rel = targetAngle - playerRuntime.yaw;
      setNav({ dist, angleDeg: (rel * 180) / Math.PI });
    };
    update();
    const id = window.setInterval(update, 180);
    return () => window.clearInterval(id);
  }, [waypoint, inShowroomInterior]);

  if (!waypoint || inShowroomInterior) return null;

  return (
    <div
      data-testid="hud-waypoint-pill"
      className="pointer-events-auto absolute left-1/2 top-3.5 z-20 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-amber-400/45 bg-slate-950/90 px-3 py-1.5 text-xs shadow-xl"
    >
      <Navigation
        className="h-3.5 w-3.5 shrink-0 text-amber-300 transition-transform duration-150"
        style={{ transform: `rotate(${Math.round(nav.angleDeg)}deg)` }}
      />
      <span className="max-w-[190px] truncate font-semibold text-white">{waypoint.label}</span>
      <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-amber-300">
        {nav.dist}m
      </span>
      <button
        type="button"
        onClick={() => setWaypoint(null)}
        aria-label="Hủy điểm đánh dấu"
        className="cursor-pointer rounded p-0.5 text-slate-400 hover:text-white"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

export function GameHUD() {
  const playerStats = useGameStore((s) => s.playerStats);
  const weather = useGameStore((s) => s.weather);
  const weatherLabel = useGameStore((s) => s.weatherLabel);
  const setWeather = useGameStore((s) => s.setWeather);
  const currentDistrictName = useGameStore((s) => s.currentDistrictName);
  const activePrompt = useGameStore((s) => s.activePrompt);
  const activeModal = useGameStore((s) => s.activeModal);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const notifications = useGameStore((s) => s.notifications);
  const dismissNotification = useGameStore((s) => s.dismissNotification);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const rewardClaimed = useGameStore((s) => s.quest.rewardClaimed);
  const settings = useGameStore((s) => s.settings);
  const isDriving = useGameStore((s) => s.isDriving);
  const vehicleHud = useGameStore((s) => s.vehicleHud);
  const tutorialDismissed = useGameStore((s) => s.tutorialDismissed);
  const tutorialIndex = useGameStore((s) => s.tutorialIndex);
  const nextTutorial = useGameStore((s) => s.nextTutorial);
  const dismissTutorials = useGameStore((s) => s.dismissTutorials);

  const setCameraMode = useGameStore((s) => s.setCameraMode);
  const resetCameraBehindPlayer = useGameStore((s) => s.resetCameraBehindPlayer);
  const openModal = useGameStore((s) => s.openModal);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const interactWithCurrent = useGameStore((s) => s.interactWithCurrent);
  const toggleDriving = useGameStore((s) => s.toggleDriving);
  const inShowroomInterior = useGameStore((s) => s.inShowroomInterior);
  const exitShowroom = useGameStore((s) => s.exitShowroom);
  const unreadMessages = useGameStore((s) => s.messages.filter((m) => !m.read).length);
  const wanted = useGameStore((s) => s.wanted);
  const activeActivity = useGameStore((s) => s.activeActivity);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const criminalMissions = useGameStore((s) => s.criminalMissions);
  const abandonCriminalMission = useGameStore((s) => s.abandonCriminalMission);

  const activeCriminalEntry = (() => {
    for (const def of CRIMINAL_MISSIONS) {
      const prog = criminalMissions[def.id];
      if (prog?.status === 'active') {
        return { def, prog };
      }
    }
    return null;
  })();

  const gameTimeMinutes = useCityStore((s) => s.gameTimeMinutes);

  if (!settings.hudVisible) return null;

  const xpPct = Math.max(0, Math.min(100, Math.round((playerStats.xp / playerStats.xpToNext) * 100)));
  const WeatherIcon = weather === 'rain' ? CloudRain : weather === 'cloudy' ? Cloud : Sun;
  const activeTip =
    settings.tutorialsEnabled && !tutorialDismissed
      ? TUTORIAL_TIPS[tutorialIndex % TUTORIAL_TIPS.length]
      : null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {/* Top-Left: Player Profile */}
      <div className="pointer-events-auto absolute left-3.5 top-3.5 flex items-center gap-3 rounded-xl border border-white/15 bg-slate-950/85 px-3 py-2.5 shadow-xl">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-950/80 text-sky-300">
          <User className="h-5 w-5" />
        </div>
        <div className="min-w-[146px]">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-bold text-white">{playerStats.name}</span>
            <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-amber-300">
              Cấp {playerStats.level}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-sky-400 transition-[width] duration-300" style={{ width: `${xpPct}%` }} />
            </div>
            <span className="text-[10px] font-medium tabular-nums text-slate-300">
              {playerStats.xp}/{playerStats.xpToNext}
            </span>
          </div>
        </div>
      </div>

      {/* Top-Right: Money, Time, Weather & Quick Action Toolbar */}
      <div className="pointer-events-auto absolute right-3.5 top-3.5 flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-slate-950/85 px-3.5 py-2 text-xs shadow-xl">
          <div className="flex items-center gap-1.5 font-bold tabular-nums text-amber-300" data-testid="hud-money">
            <Wallet className="h-3.5 w-3.5 text-amber-400" />
            {formatNumberVi(playerStats.money)}
          </div>
          <span className="h-3.5 w-px bg-white/15" />
          <div className="flex items-center gap-1.5 font-medium tabular-nums text-slate-100">
            <Clock className="h-3.5 w-3.5 text-sky-300" />
            {formatGameTime(gameTimeMinutes)}
          </div>
          <span className="h-3.5 w-px bg-white/15" />
          <button
            type="button"
            onClick={() => {
              const next = WEATHER_ORDER[(WEATHER_ORDER.indexOf(weather) + 1) % WEATHER_ORDER.length];
              setWeather(next);
            }}
            title="Nhấn để chuyển thời tiết"
            className="flex cursor-pointer items-center gap-1 text-slate-200 hover:text-white"
          >
            <WeatherIcon className="h-3.5 w-3.5 text-amber-300" />
            <span>{weatherLabel}</span>
          </button>
          {settings.showFps && <FpsBadge />}
        </div>

        {/* Compact commercial utility strip */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-testid="hud-phone-btn"
            onClick={() => openModal('smartphone')}
            title="Điện thoại (TAB)"
            className="relative flex cursor-pointer items-center gap-1 rounded-lg border border-sky-400/40 bg-slate-950/88 px-2 py-1.5 text-[11px] font-semibold text-sky-200 hover:bg-slate-900"
          >
            <Smartphone className="h-3.5 w-3.5" />
            {unreadMessages > 0 && (
              <span className="flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                {unreadMessages}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => openModal('inventory')}
            title="Túi đồ (I)"
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-950/85 p-1.5 text-teal-300 hover:bg-slate-900"
          >
            <Backpack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openModal('quests')}
            title="Nhật ký nhiệm vụ (J)"
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-950/85 p-1.5 text-amber-300 hover:bg-slate-900"
          >
            <Target className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openModal('progression')}
            title="Kỹ năng & Danh tiếng (K)"
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-950/85 p-1.5 text-indigo-300 hover:bg-slate-900"
          >
            <Zap className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openModal('shop')}
            title="Cửa hàng Grand Plaza"
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-950/85 p-1.5 text-amber-200 hover:bg-slate-900"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-testid="hud-dealership-btn"
            onClick={() => openModal('dealership')}
            title="Auto Showroom"
            className="cursor-pointer rounded-lg border border-sky-400/40 bg-slate-950/88 p-1.5 text-sky-300 hover:bg-slate-900"
          >
            <Car className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openModal('property')}
            title="Bất động sản"
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-950/85 p-1.5 text-emerald-300 hover:bg-slate-900"
          >
            <Home className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-testid="hud-activities-btn"
            onClick={() => openModal('activities')}
            title="Hoạt động đường phố (G)"
            className="cursor-pointer rounded-lg border border-orange-400/40 bg-slate-950/88 p-1.5 text-orange-300 hover:bg-slate-900"
          >
            <Flag className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-testid="hud-criminal-btn"
            onClick={() => openModal('criminal')}
            title="Hợp đồng thế giới ngầm"
            className="cursor-pointer rounded-lg border border-purple-400/40 bg-slate-950/88 p-1.5 text-purple-300 hover:bg-slate-900"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-testid="hud-factions-btn"
            onClick={() => openModal('factions')}
            title="Danh tiếng & Phe phái (Q)"
            className="cursor-pointer rounded-lg border border-amber-400/40 bg-slate-950/88 p-1.5 text-amber-300 hover:bg-slate-900"
          >
            <Award className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={resetCameraBehindPlayer}
            title="Đặt lại camera"
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-950/85 p-1.5 text-slate-200 hover:bg-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCameraMode(cameraMode === 'third' ? 'first' : 'third')}
            title="Đổi góc nhìn 3 / 1"
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-950/85 p-1.5 text-slate-200 hover:bg-slate-900"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openModal('world_map')}
            title="Bản đồ thế giới (M)"
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-950/85 p-1.5 text-emerald-300 hover:bg-slate-900"
          >
            <Map className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={pauseGame}
            title="Tạm dừng (Esc)"
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-950/85 p-1.5 text-slate-100 hover:bg-slate-900"
            aria-label="Tạm dừng"
          >
            <Pause className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Wanted Stars Bar */}
        {wanted.level > 0 && (
          <div
            data-testid="hud-wanted-stars"
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 shadow-xl ${
              wanted.isSpotted
                ? 'animate-pulse border-rose-500/80 bg-rose-950/92'
                : 'border-amber-400/70 bg-slate-950/92'
            }`}
          >
            <span className="mr-1 text-[10px] font-extrabold uppercase tracking-wider text-rose-200">
              {wanted.isSpotted ? 'TRUY NÃ' : `TÌM KIẾM ${Math.ceil(wanted.searchTimer)}s`}
            </span>
            {[1, 2, 3, 4, 5].map((starIdx) => (
              <Star
                key={starIdx}
                className={`h-4 w-4 ${
                  starIdx <= wanted.level
                    ? wanted.isSpotted
                      ? 'fill-amber-400 text-rose-400'
                      : 'fill-amber-300 text-amber-300'
                    : 'fill-slate-800 text-slate-700'
                }`}
              />
            ))}
          </div>
        )}

        {/* Arrest Meter */}
        {wanted.arrestProgress > 0.05 && (
          <div
            data-testid="hud-arrest-meter"
            className="w-52 rounded-xl border border-rose-500/70 bg-slate-950/92 p-2 shadow-xl"
          >
            <div className="flex justify-between text-[10px] font-extrabold text-rose-300">
              <span>ĐANG BỊ BẮT GIỮ!</span>
              <span>{Math.round(wanted.arrestProgress * 100)}%</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-rose-500 transition-[width] duration-100"
                style={{ width: `${Math.round(wanted.arrestProgress * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Active Activity or Criminal Mission Banner (stacked cleanly below toolbar/wanted) */}
        {(activeActivity || activeCriminalEntry) && !activeModal && (
          <div
            data-testid="hud-active-activity"
            className="mt-0.5 flex w-64 flex-col gap-1.5 rounded-xl border border-white/15 bg-slate-950/92 p-2.5 text-xs shadow-xl"
          >
            {activeActivity && (
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-bold text-orange-300">{activeActivity.title}</span>
                  <button
                    type="button"
                    onClick={cancelActivity}
                    className="cursor-pointer rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-rose-600 hover:text-white"
                  >
                    Hủy
                  </button>
                </div>
                <div className="text-[11px] text-slate-200">{activeActivity.targetLabel}</div>
                <div className="flex items-center justify-between text-[10px] font-semibold tabular-nums text-slate-300">
                  {activeActivity.stage === 'countdown' ? (
                    <span className="text-amber-300">Xuất phát sau: {Math.ceil(activeActivity.countdownSec)}s</span>
                  ) : (
                    <span>Còn lại: <b className="text-white">{Math.max(0, Math.ceil(activeActivity.timeLimitSec - activeActivity.elapsedSec))}s</b></span>
                  )}
                  {activeActivity.kind === 'race' && activeActivity.raceRank && (
                    <span className="rounded bg-orange-500/20 px-1.5 py-0.5 text-orange-300">
                      Hạng {activeActivity.raceRank}/3
                    </span>
                  )}
                </div>
              </div>
            )}
            {activeCriminalEntry && (
              <div className={activeActivity ? 'border-t border-white/10 pt-1.5' : ''}>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-bold text-purple-300">
                    {activeCriminalEntry.def.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => abandonCriminalMission(activeCriminalEntry.def.id)}
                    className="cursor-pointer rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-rose-600 hover:text-white"
                  >
                    Hủy
                  </button>
                </div>
                <div className="text-[10px] text-slate-200">
                  {activeCriminalEntry.def.stages[activeCriminalEntry.prog.stageIdx]?.label}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live Waypoint Navigation Pill */}
      <WaypointPill />

      {/* Top-Center: Non-blocking achievement & system notifications */}
      {notifications.length > 0 && (
        <div className="pointer-events-none absolute left-1/2 top-14 z-30 flex -translate-x-1/2 flex-col items-center gap-1.5">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => dismissNotification(n.id)}
              className="pointer-events-auto max-w-[300px] cursor-pointer rounded-xl border border-amber-300/40 bg-slate-950/95 px-3.5 py-2 text-center shadow-xl"
            >
              <div className="text-[11px] font-bold text-amber-300">{n.title}</div>
              <div className="text-[10px] text-slate-200">{n.body}</div>
            </button>
          ))}
        </div>
      )}

      {/* Bottom-Left: Survival Bars or Vehicle Driving Dashboard */}
      <div className="pointer-events-auto absolute bottom-3.5 left-3.5 flex w-52 flex-col gap-2 rounded-xl border border-white/15 bg-slate-950/85 px-3 py-2.5 shadow-xl">
        {isDriving ? (
          <>
            <div className="flex items-center justify-between text-xs font-bold text-white">
              <span className="flex items-center gap-1.5 text-sky-300">
                <Car className="h-3.5 w-3.5" />
                Đang lái xe
              </span>
              <span className="tabular-nums text-amber-300">{vehicleHud.speed} km/h</span>
            </div>
            <div className="flex justify-between text-[10px] text-slate-300">
              <span>Nhiên liệu: <b className="text-sky-300">{vehicleHud.fuel}%</b></span>
              <span>Độ bền: <b className="text-emerald-300">{vehicleHud.condition}%</b></span>
            </div>
            <button
              type="button"
              onClick={toggleDriving}
              className="cursor-pointer rounded-lg bg-amber-400 py-1 text-[10px] font-bold text-slate-950"
            >
              Xuống xe (F)
            </button>
          </>
        ) : (
          <>
            <MeterBar icon={Heart} label="Sức khỏe" value={playerStats.health} barClass="bg-rose-500" />
            <MeterBar icon={Zap} label="Năng lượng" value={playerStats.energy} barClass="bg-sky-400" />
            <MeterBar icon={Utensils} label="Đói" value={playerStats.hunger} barClass="bg-amber-400" />
            {inShowroomInterior && (
              <button
                type="button"
                data-testid="exit-showroom-btn"
                onClick={exitShowroom}
                className="mt-1 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-sky-500 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-sky-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                Ra ngoài thành phố
              </button>
            )}
          </>
        )}
      </div>

      {/* Bottom-Center: Tutorial Tip, Toast, and Interaction Prompt */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
        {activeTip && !activeModal && settings.showControlHints && (
          <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/82 px-3 py-1.5 text-[11px] text-slate-200 shadow-lg">
            <span>{activeTip.text}</span>
            <button type="button" onClick={nextTutorial} className="cursor-pointer font-bold text-sky-300 hover:underline">
              Tiếp
            </button>
            <button type="button" onClick={dismissTutorials} className="cursor-pointer text-slate-400 hover:text-white" aria-label="Ẩn hướng dẫn">
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        {toastMessage && activeModal !== 'smartphone' && (
          <div
            data-testid="hud-toast"
            className="max-w-md rounded-xl border border-amber-300/40 bg-slate-950/92 px-4 py-2 text-center text-xs font-semibold text-amber-200 shadow-xl"
          >
            {toastMessage}
          </div>
        )}
        {activePrompt && !activeModal && !isDriving && (
          <button
            type="button"
            data-testid="interaction-prompt"
            onClick={interactWithCurrent}
            className="pointer-events-auto flex cursor-pointer items-center gap-2 rounded-xl border border-sky-400/50 bg-slate-950/90 px-4 py-2 text-xs font-semibold text-white shadow-xl transition hover:bg-slate-900"
          >
            <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[11px] font-extrabold text-slate-950">
              E
            </span>
            <span>{activePrompt.promptLabel}</span>
          </button>
        )}
      </div>

      {/* Bottom-Right: Mini-Map & District */}
      <div className="pointer-events-auto absolute bottom-3.5 right-3.5 flex flex-col items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/85 p-2 shadow-xl">
        <MiniMap rewardClaimed={rewardClaimed} />
        <div className="flex w-[128px] items-center justify-center gap-1 truncate text-[10px] font-semibold text-slate-100">
          <MapPin className="h-3 w-3 shrink-0 text-amber-300" />
          <span className="truncate">{currentDistrictName}</span>
        </div>
      </div>
    </div>
  );
}
