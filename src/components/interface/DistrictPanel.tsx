import { useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { BUILDINGS } from '../../data/buildings';
import { DISTRICT_MAP, DISTRICTS } from '../../data/districts';
import { useCityStore } from '../../store/cityStore';
import { filterBuildings, getCitySummaryStats } from '../../utils/cityLogic';

export function DistrictPanel() {
  const isOpen = useCityStore((s) => s.isLeftPanelOpen);
  const toggleLeftPanel = useCityStore((s) => s.toggleLeftPanel);
  const activeDistrictFilter = useCityStore((s) => s.activeDistrictFilter);
  const setDistrictFilter = useCityStore((s) => s.setDistrictFilter);
  const searchQuery = useCityStore((s) => s.searchQuery);
  const setSearchQuery = useCityStore((s) => s.setSearchQuery);
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const selectBuilding = useCityStore((s) => s.selectBuilding);

  const stats = useMemo(() => getCitySummaryStats(BUILDINGS), []);
  const filteredBuildings = useMemo(
    () => filterBuildings(BUILDINGS, activeDistrictFilter, searchQuery),
    [activeDistrictFilter, searchQuery],
  );

  if (!isOpen) {
    return (
      <div className="pointer-events-auto absolute left-3 top-3 z-20 sm:left-4 sm:top-4">
        <button
          type="button"
          onClick={toggleLeftPanel}
          className="flex items-center gap-2 rounded-lg border border-slate-900/10 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
          aria-label="Mở bảng phân khu và tòa nhà"
          aria-expanded="false"
        >
          <MapPin className="h-4 w-4 text-blue-600" aria-hidden="true" />
          <span className="whitespace-nowrap">Phân khu</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <aside
      className="pointer-events-auto absolute bottom-20 left-3 top-3 z-20 flex w-[264px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-xl border border-slate-900/10 bg-white/95 shadow-md sm:bottom-20 sm:left-4 sm:top-4 sm:w-[272px]"
      aria-label="Điều hướng phân khu và danh sách tòa nhà"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-900/8 px-3.5 py-2.5">
        <h2 className="text-sm font-semibold text-slate-900">Bản đồ phân khu</h2>
        <button
          type="button"
          onClick={toggleLeftPanel}
          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
          aria-label="Thu gọn bảng phân khu"
          aria-expanded="true"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Search */}
      <div className="border-b border-slate-900/8 px-3 py-2.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tòa nhà..."
            aria-label="Tìm kiếm tòa nhà"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              aria-label="Xóa từ khóa tìm kiếm"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* District Navigation */}
      <nav
        className="border-b border-slate-900/8 px-2.5 py-2"
        aria-label="Lọc theo phân khu"
      >
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => setDistrictFilter('all', true)}
            className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
              activeDistrictFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="truncate">Toàn bộ thành phố</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                activeDistrictFilter === 'all' ? 'text-slate-300' : 'text-slate-400'
              }`}
            >
              {stats.totalBuildings}
            </span>
          </button>

          {DISTRICTS.map((district) => {
            const isActive = activeDistrictFilter === district.id;
            return (
              <button
                key={district.id}
                type="button"
                onClick={() => setDistrictFilter(district.id, true)}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: district.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{district.name}</span>
                </span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isActive ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {stats.countsByDistrict[district.id]}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Building List Header */}
      <div className="flex items-center justify-between px-3.5 pb-1.5 pt-2.5">
        <span className="text-[11px] font-semibold text-slate-500">
          Danh sách tòa nhà
        </span>
        <span className="font-mono text-[11px] tabular-nums text-slate-400">
          {filteredBuildings.length} kết quả
        </span>
      </div>

      {/* Building List */}
      <div className="city-scroll flex-1 overflow-y-auto px-2 pb-2.5">
        {filteredBuildings.length === 0 ? (
          <div className="px-2 py-8 text-center text-xs text-slate-500">
            Không tìm thấy tòa nhà phù hợp.
          </div>
        ) : (
          <ul className="flex flex-col gap-0.5" role="list">
            {filteredBuildings.map((building) => {
              const isSelected = selectedBuildingId === building.id;
              const district = DISTRICT_MAP[building.districtId];
              return (
                <li key={building.id}>
                  <button
                    type="button"
                    onClick={() => selectBuilding(building.id, true)}
                    className={`flex w-full flex-col rounded-lg px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                      isSelected
                        ? 'bg-blue-50 text-blue-950 ring-1 ring-inset ring-blue-600/30'
                        : 'text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate text-xs font-semibold leading-snug">
                      {building.name}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-slate-500">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: district.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{district.shortName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{building.type}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
