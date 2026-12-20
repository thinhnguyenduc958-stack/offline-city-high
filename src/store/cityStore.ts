import { create } from 'zustand';
import {
  BUILDINGS,
  DEFAULT_OVERVIEW_CAMERA,
  INITIAL_ISOMETRIC_CAMERA,
} from '../data/buildings';
import { DISTRICT_MAP } from '../data/districts';
import type { CameraTargetState, DistrictId } from '../types/city';
import {
  advanceGameTime,
  computeBuildingCameraFocus,
  computeDistrictCameraFocus,
} from '../utils/cityLogic';

export type ZoomRequestType = 'in' | 'out';

interface CityState {
  cityName: string;
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  activeDistrictFilter: DistrictId | 'all';
  searchQuery: string;
  isOverviewMode: boolean;
  isLeftPanelOpen: boolean;
  gameTimeMinutes: number;
  cameraGoal: CameraTargetState | null;
  zoomRequest: { type: ZoomRequestType; version: number } | null;

  selectBuilding: (buildingId: string | null, focusCamera?: boolean) => void;
  setHoveredBuilding: (buildingId: string | null) => void;
  setDistrictFilter: (districtId: DistrictId | 'all', focusCamera?: boolean) => void;
  setSearchQuery: (query: string) => void;
  toggleOverviewMode: () => void;
  resetCamera: () => void;
  requestZoom: (type: ZoomRequestType) => void;
  clearCameraGoal: () => void;
  clearZoomRequest: () => void;
  toggleLeftPanel: () => void;
  setLeftPanelOpen: (open: boolean) => void;
  tickGameTime: (elapsedSeconds: number) => void;
}

let cameraVersion = 1;
let zoomVersion = 1;

export const useCityStore = create<CityState>((set, get) => ({
  cityName: 'Thành Phố Doanh Nghiệp Skyline',
  selectedBuildingId: null,
  hoveredBuildingId: null,
  activeDistrictFilter: 'all',
  searchQuery: '',
  isOverviewMode: false,
  isLeftPanelOpen: true,
  gameTimeMinutes: 9 * 60 + 30, // 09:30 crisp bright morning
  cameraGoal: null,
  zoomRequest: null,

  selectBuilding: (buildingId, focusCamera = true) => {
    if (!buildingId) {
      set({ selectedBuildingId: null });
      return;
    }
    const building = BUILDINGS.find((b) => b.id === buildingId);
    if (!building) {
      set({ selectedBuildingId: null });
      return;
    }
    cameraVersion += 1;
    const focus = focusCamera ? computeBuildingCameraFocus(building) : null;
    set({
      selectedBuildingId: buildingId,
      isOverviewMode: focusCamera ? false : get().isOverviewMode,
      cameraGoal: focus
        ? {
            position: focus.position,
            target: focus.target,
            version: cameraVersion,
          }
        : get().cameraGoal,
    });
  },

  setHoveredBuilding: (buildingId) => {
    if (get().hoveredBuildingId !== buildingId) {
      set({ hoveredBuildingId: buildingId });
    }
  },

  setDistrictFilter: (districtId, focusCamera = true) => {
    cameraVersion += 1;
    if (districtId === 'all') {
      set({
        activeDistrictFilter: 'all',
        cameraGoal: focusCamera
          ? {
              position: [...INITIAL_ISOMETRIC_CAMERA.position],
              target: [...INITIAL_ISOMETRIC_CAMERA.target],
              version: cameraVersion,
            }
          : get().cameraGoal,
        isOverviewMode: false,
      });
      return;
    }
    const district = DISTRICT_MAP[districtId];
    const focus = computeDistrictCameraFocus(district);
    set({
      activeDistrictFilter: districtId,
      isOverviewMode: false,
      cameraGoal: focusCamera
        ? {
            position: focus.position,
            target: focus.target,
            version: cameraVersion,
          }
        : get().cameraGoal,
    });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  toggleOverviewMode: () => {
    const nextOverview = !get().isOverviewMode;
    cameraVersion += 1;
    const preset = nextOverview ? DEFAULT_OVERVIEW_CAMERA : INITIAL_ISOMETRIC_CAMERA;
    set({
      isOverviewMode: nextOverview,
      selectedBuildingId: nextOverview ? null : get().selectedBuildingId,
      cameraGoal: {
        position: [...preset.position],
        target: [...preset.target],
        version: cameraVersion,
      },
    });
  },

  resetCamera: () => {
    cameraVersion += 1;
    set({
      isOverviewMode: false,
      selectedBuildingId: null,
      activeDistrictFilter: 'all',
      cameraGoal: {
        position: [...INITIAL_ISOMETRIC_CAMERA.position],
        target: [...INITIAL_ISOMETRIC_CAMERA.target],
        version: cameraVersion,
      },
    });
  },

  requestZoom: (type) => {
    zoomVersion += 1;
    set({
      zoomRequest: { type, version: zoomVersion },
    });
  },

  clearCameraGoal: () => {
    if (get().cameraGoal !== null) {
      set({ cameraGoal: null });
    }
  },

  clearZoomRequest: () => {
    if (get().zoomRequest !== null) {
      set({ zoomRequest: null });
    }
  },

  toggleLeftPanel: () => set((state) => ({ isLeftPanelOpen: !state.isLeftPanelOpen })),

  setLeftPanelOpen: (open) => set({ isLeftPanelOpen: open }),

  tickGameTime: (elapsedSeconds) => {
    set((state) => ({
      gameTimeMinutes: advanceGameTime(state.gameTimeMinutes, elapsedSeconds, 1.5),
    }));
  },
}));
