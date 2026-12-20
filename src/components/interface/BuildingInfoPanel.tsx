import { Lock, X } from 'lucide-react';
import { BUILDINGS } from '../../data/buildings';
import { DISTRICT_MAP } from '../../data/districts';
import { useCityStore } from '../../store/cityStore';
import { formatNumberVi } from '../../utils/cityLogic';

export function BuildingInfoPanel() {
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const selectBuilding = useCityStore((s) => s.selectBuilding);

  const building = selectedBuildingId
    ? BUILDINGS.find((b) => b.id === selectedBuildingId)
    : undefined;

  if (!building) {
    return null;
  }

  const district = DISTRICT_MAP[building.districtId];

  return (
    <aside
      className="pointer-events-auto absolute right-3 top-3 z-20 flex max-h-[calc(100%-6.25rem)] w-[290px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-xl border border-slate-900/10 bg-white/95 shadow-md sm:right-4 sm:top-4 sm:w-[308px]"
      aria-label="Thông tin tòa nhà đã chọn"
      data-testid="building-info-panel"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-900/8 px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: district.color }}
              aria-hidden="true"
            />
            <span className="truncate">{district.name}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{building.type}</span>
          </div>
          <h2 className="mt-1 text-base font-bold leading-snug text-slate-900">
            {building.name}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => selectBuilding(null, false)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
          aria-label="Đóng bảng thông tin tòa nhà"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="city-scroll flex-1 overflow-y-auto px-4 py-3.5">
        {/* Description */}
        <p className="text-xs leading-relaxed text-slate-600">{building.description}</p>

        {/* Stats Table (clean hairline separators, no nested cards) */}
        <div className="mt-4">
          <h3 className="text-[11px] font-semibold text-slate-500">Thông số công trình</h3>
          <dl className="mt-2 divide-y divide-slate-900/8 border-y border-slate-900/8 text-xs">
            <div className="flex items-center justify-between py-2">
              <dt className="text-slate-500">Số tầng</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {building.stats.floors} tầng
              </dd>
            </div>
            <div className="flex items-center justify-between py-2">
              <dt className="text-slate-500">Sức chứa</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {formatNumberVi(building.stats.capacity)} người
              </dd>
            </div>
            <div className="flex items-center justify-between py-2">
              <dt className="text-slate-500">Diện tích sàn</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {formatNumberVi(building.stats.areaSqm)} m²
              </dd>
            </div>
            <div className="flex items-center justify-between py-2">
              <dt className="text-slate-500">Điện năng tiêu thụ</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {formatNumberVi(building.stats.energyKw)} kW
              </dd>
            </div>
            <div className="flex items-center justify-between py-2">
              <dt className="text-slate-500">Năm hoàn thành</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {building.stats.yearBuilt}
              </dd>
            </div>
          </dl>
        </div>

        {/* Future Interactions clearly marked as unavailable */}
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-semibold text-slate-500">
              Tính năng mở rộng
            </h3>
            <span className="text-[11px] text-slate-400">Chưa khả dụng</span>
          </div>
          <div className="mt-2 flex flex-col gap-1.5">
            {building.futureActions.map((actionLabel) => (
              <button
                key={actionLabel}
                type="button"
                disabled
                aria-disabled="true"
                className="flex w-full cursor-not-allowed items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-400"
              >
                <span className="truncate">{actionLabel}</span>
                <Lock className="ml-2 h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer ID hint */}
      <div className="flex items-center justify-between border-t border-slate-900/8 bg-slate-50/80 px-4 py-2 text-[11px] text-slate-500">
        <span>Mã công trình</span>
        <span className="font-mono text-slate-700">{building.id}</span>
      </div>
    </aside>
  );
}
