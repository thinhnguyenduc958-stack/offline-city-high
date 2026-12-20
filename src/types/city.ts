export type DistrictId =
  | 'business'
  | 'technology'
  | 'commercial'
  | 'residential'
  | 'recreation';

export type BuildingVariant =
  | 'corp_hq'
  | 'office_meridian'
  | 'office_capital'
  | 'reception_pavilion'
  | 'ai_center'
  | 'tech_office'
  | 'data_center'
  | 'shopping_mall'
  | 'restaurant_bistro'
  | 'garden_cafe'
  | 'apt_green'
  | 'apt_sunny'
  | 'apt_lake'
  | 'clubhouse'
  | 'park_pavilion'
  | 'sports_center'
  | 'auto_dealership';

export interface DistrictData {
  id: DistrictId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  groundTint: string;
  center: [number, number, number];
  cameraPosition: [number, number, number];
}

export interface BuildingStats {
  floors: number;
  capacity: number;
  areaSqm: number;
  energyKw: number;
  yearBuilt: number;
}

export interface BuildingData {
  id: string;
  name: string;
  districtId: DistrictId;
  type: string;
  description: string;
  variant: BuildingVariant;
  position: [number, number, number];
  rotationY: number;
  footprint: [number, number]; // width (X), depth (Z)
  height: number;
  accentColor: string;
  stats: BuildingStats;
  futureActions: string[];
}

export interface CameraTargetState {
  position: [number, number, number];
  target: [number, number, number];
  version: number;
}
