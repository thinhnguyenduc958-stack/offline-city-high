import { Html } from '@react-three/drei';
import type { BuildingData, DistrictData } from '../../types/city';
import type { CityTextures } from '../../utils/textures';
import { CityBuilding } from './CityBuilding';

interface CityDistrictProps {
  district: DistrictData;
  buildings: BuildingData[];
  textures: CityTextures;
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  isOverviewMode: boolean;
  onSelectBuilding: (id: string) => void;
  onHoverBuilding: (id: string | null) => void;
}

export function CityDistrict({
  district,
  buildings,
  textures,
  selectedBuildingId,
  hoveredBuildingId,
  isOverviewMode,
  onSelectBuilding,
  onHoverBuilding,
}: CityDistrictProps) {
  return (
    <group name={`district-${district.id}`}>
      {buildings.map((building) => (
        <CityBuilding
          key={building.id}
          building={building}
          districtColor={district.color}
          textures={textures}
          isSelected={selectedBuildingId === building.id}
          isHovered={hoveredBuildingId === building.id}
          onSelect={onSelectBuilding}
          onHover={onHoverBuilding}
        />
      ))}

      {/* Clean district label shown only in City Overview mode so normal view stays pure 3D */}
      {isOverviewMode && (
        <Html
          position={[district.center[0], 4.5, district.center[2]]}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="whitespace-nowrap rounded-md border border-slate-900/15 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-900 shadow-sm">
            <span
              className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
              style={{ backgroundColor: district.color }}
            />
            {district.name}
          </div>
        </Html>
      )}
    </group>
  );
}
