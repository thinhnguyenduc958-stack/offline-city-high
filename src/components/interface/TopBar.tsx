import { useEffect, useMemo } from 'react';
import { Building2, Clock, Users } from 'lucide-react';
import { BUILDINGS } from '../../data/buildings';
import { useCityStore } from '../../store/cityStore';
import {
  formatGameTime,
  formatNumberVi,
  getCitySummaryStats,
} from '../../utils/cityLogic';

export function TopBar() {
  const cityName = useCityStore((s) => s.cityName);
  const gameTimeMinutes = useCityStore((s) => s.gameTimeMinutes);
  const tickGameTime = useCityStore((s) => s.tickGameTime);
  const resetCamera = useCityStore((s) => s.resetCamera);

  const stats = useMemo(() => getCitySummaryStats(BUILDINGS), []);

  useEffect(() => {
    const id = window.setInterval(() => {
      tickGameTime(1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [tickGameTime]);

  return (
    <header
      className="pointer-events-auto flex h-14 w-full items-center justify-between gap-4 border-b border-slate-900/10 bg-white/95 px-4 shadow-xs sm:px-5"
      aria-label="Thanh thông tin thành phố"
    >
      {/* Logo & City Name */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={resetCamera}
          className="flex shrink-0 items-center gap-2 rounded-lg text-left transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          aria-label="Đặt lại góc nhìn Office City 3D"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            OFFICE CITY 3D
          </span>
        </button>

        <span className="hidden h-4 w-px bg-slate-300 md:inline-block" aria-hidden="true" />
        <span className="hidden truncate text-sm font-medium text-slate-600 md:inline-block">
          {cityName}
        </span>
      </div>

      {/* Key City Metrics — Clean unboxed tabular numerals */}
      <div className="flex shrink-0 items-center gap-4 text-xs sm:gap-6 sm:text-sm">
        <div
          className="flex items-center gap-1.5 text-slate-700"
          title="Thời gian trong thành phố"
        >
          <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="font-mono font-semibold tabular-nums text-slate-900">
            {formatGameTime(gameTimeMinutes)}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 text-slate-700"
          title="Tổng sức chứa dân số"
        >
          <Users className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="hidden text-slate-500 sm:inline">Dân số</span>
          <span className="font-mono font-semibold tabular-nums text-slate-900">
            {formatNumberVi(stats.totalPopulation)}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 text-slate-700"
          title="Tổng số tòa nhà"
        >
          <Building2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="hidden text-slate-500 sm:inline">Tòa nhà</span>
          <span className="font-mono font-semibold tabular-nums text-slate-900">
            {stats.totalBuildings}
          </span>
        </div>
      </div>
    </header>
  );
}
