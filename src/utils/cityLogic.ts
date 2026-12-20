import type { BuildingData, DistrictData, DistrictId } from '../types/city';

export interface CitySummaryStats {
  totalBuildings: number;
  totalPopulation: number;
  totalAreaSqm: number;
  totalEnergyKw: number;
  countsByDistrict: Record<DistrictId, number>;
}

/**
 * Remove Vietnamese diacritics so search matches both accented and unaccented input.
 */
export function normalizeVietnamese(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function filterBuildings(
  buildings: BuildingData[],
  districtFilter: DistrictId | 'all',
  searchQuery: string,
): BuildingData[] {
  const normalizedQuery = normalizeVietnamese(searchQuery);

  return buildings.filter((building) => {
    if (districtFilter !== 'all' && building.districtId !== districtFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = normalizeVietnamese(
      `${building.name} ${building.type} ${building.description}`,
    );
    return haystack.includes(normalizedQuery);
  });
}

export function getCitySummaryStats(buildings: BuildingData[]): CitySummaryStats {
  const countsByDistrict: Record<DistrictId, number> = {
    business: 0,
    technology: 0,
    commercial: 0,
    residential: 0,
    recreation: 0,
  };

  let totalPopulation = 0;
  let totalAreaSqm = 0;
  let totalEnergyKw = 0;

  for (const building of buildings) {
    countsByDistrict[building.districtId] += 1;
    totalPopulation += building.stats.capacity;
    totalAreaSqm += building.stats.areaSqm;
    totalEnergyKw += building.stats.energyKw;
  }

  return {
    totalBuildings: buildings.length,
    totalPopulation,
    totalAreaSqm,
    totalEnergyKw,
    countsByDistrict,
  };
}

export function formatGameTime(totalMinutes: number): string {
  const wrapped = ((Math.floor(totalMinutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(wrapped / 60);
  const minutes = wrapped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function advanceGameTime(
  currentMinutes: number,
  elapsedSeconds: number,
  minutesPerSecond = 2,
): number {
  if (elapsedSeconds <= 0) return currentMinutes;
  const next = currentMinutes + elapsedSeconds * minutesPerSecond;
  return ((next % 1440) + 1440) % 1440;
}

export function computeBuildingCameraFocus(building: BuildingData): {
  position: [number, number, number];
  target: [number, number, number];
} {
  const [x, , z] = building.position;
  const focusY = Math.max(2.5, Math.min(building.height * 0.36, 11));
  const dist = Math.max(24, building.height * 1.45 + 14);
  return {
    target: [x, focusY, z],
    position: [x + dist * 0.72, Math.max(18, focusY + dist * 0.62), z + dist * 0.78],
  };
}

export function computeDistrictCameraFocus(district: DistrictData): {
  position: [number, number, number];
  target: [number, number, number];
} {
  return {
    position: [...district.cameraPosition] as [number, number, number],
    target: [...district.center] as [number, number, number],
  };
}

export function isSoftwareGlRendererString(rendererString: string): boolean {
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererString);
}

export function formatNumberVi(value: number): string {
  return Math.round(value).toLocaleString('vi-VN');
}
