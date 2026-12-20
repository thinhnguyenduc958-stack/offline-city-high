import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BUILDINGS, INITIAL_ISOMETRIC_CAMERA } from '../../data/buildings';
import { DISTRICTS } from '../../data/districts';
import {
  CharacterPreviewCamera,
  ThirdPersonCamera,
} from '../../game/camera/ThirdPersonCamera';
import { NPCGroup } from '../../game/npc/NPC';
import { Player } from '../../game/player/Player';
import { PlayerController } from '../../game/player/PlayerController';
import { AutoShowroomExterior } from '../../game/world/AutoShowroomExterior';
import { AutoShowroomInterior } from '../../game/world/AutoShowroomInterior';
import { DrivableVehicle } from '../../game/world/DrivableVehicle';
import { SandboxWorld } from '../../game/world/SandboxWorld';
import { WeatherAndSky } from '../../game/world/WeatherAndSky';
import { useCityStore } from '../../store/cityStore';
import { useGameStore } from '../../store/gameStore';
import { createCityTextures } from '../../utils/textures';
import { detectSoftwareGl } from '../../utils/webgl';
import { CityCamera } from '../camera/CityCamera';
import { CityDistrict } from './CityDistrict';
import { CityEnvironment } from './CityEnvironment';
import { CityRoads } from './CityRoads';
import { CityTerrain } from './CityTerrain';

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    if ('environmentIntensity' in scene) {
      scene.environmentIntensity = 0.42;
    }
    pmrem.dispose();
    return () => {
      scene.environment = null;
      envTex.dispose();
    };
  }, [gl, scene]);
  return null;
}

function TitleShowcaseCamera({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const { camera, invalidate } = useThree();
  const angleRef = useRef(0.62);

  useEffect(() => {
    camera.position.set(68, 42, 74);
    camera.lookAt(-8, 5, -10);
    invalidate();
  }, [camera, invalidate]);

  useFrame((_, rawDelta) => {
    if (isSoftwareGl) return;
    angleRef.current += Math.min(rawDelta, 0.05) * 0.045;
    const radius = 84;
    const cx = -6 + Math.sin(angleRef.current) * radius;
    const cz = -6 + Math.cos(angleRef.current) * radius;
    camera.position.set(cx, 38, cz);
    camera.lookAt(-4, 5, -10);
  });

  return null;
}

function CameraFovSync() {
  const { camera, invalidate } = useThree();
  const gamePhase = useGameStore((s) => s.gamePhase);
  const viewMode = useGameStore((s) => s.viewMode);
  const cameraMode = useGameStore((s) => s.cameraMode);

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const targetFov =
      gamePhase === 'title' || viewMode === 'map'
        ? 38
        : gamePhase === 'creator'
          ? 36
          : cameraMode === 'first'
            ? 62
            : 48;
    if (Math.abs(camera.fov - targetFov) > 0.1) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
      invalidate();
    }
  }, [camera, gamePhase, viewMode, cameraMode, invalidate]);

  return null;
}

function CityWorld({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const { gl, invalidate } = useThree();
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const hoveredBuildingId = useCityStore((s) => s.hoveredBuildingId);
  const isOverviewMode = useCityStore((s) => s.isOverviewMode);
  const selectBuilding = useCityStore((s) => s.selectBuilding);
  const setHoveredBuilding = useCityStore((s) => s.setHoveredBuilding);

  const gamePhase = useGameStore((s) => s.gamePhase);
  const viewMode = useGameStore((s) => s.viewMode);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const cameraResetVersion = useGameStore((s) => s.cameraResetVersion);
  const rewardClaimed = useGameStore((s) => s.quest.rewardClaimed);
  const appearance = useGameStore((s) => s.appearance);
  const activeVehicleId = useGameStore((s) => s.activeVehicleId);
  const inShowroomInterior = useGameStore((s) => s.inShowroomInterior);
  const pendingDeliveryVehicleId = useGameStore((s) => s.pendingDeliveryVehicleId);
  const weather = useGameStore((s) => s.weather);
  const wantedLevel = useGameStore((s) => s.wanted.level);
  const activeActivityDefId = useGameStore((s) => s.activeActivity?.defId ?? null);
  const trafficCount = useGameStore((s) => s.trafficVehicles.length);
  const collectiblesCount = useGameStore((s) => s.collectiblesFound.length);
  const activeLocationId = useGameStore((s) => s.activeLocationId);

  const isMapMode = gamePhase !== 'title' && gamePhase !== 'creator' && viewMode === 'map';
  const isPlayCamera = (gamePhase === 'playing' || gamePhase === 'paused') && viewMode === 'play';

  const textures = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy ? gl.capabilities.getMaxAnisotropy() : 4;
    return createCityTextures(maxAniso);
  }, [gl]);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  useEffect(() => {
    invalidate();
  }, [
    selectedBuildingId,
    hoveredBuildingId,
    isOverviewMode,
    gamePhase,
    viewMode,
    cameraMode,
    cameraResetVersion,
    rewardClaimed,
    appearance,
    activeVehicleId,
    inShowroomInterior,
    pendingDeliveryVehicleId,
    weather,
    wantedLevel,
    activeActivityDefId,
    trafficCount,
    collectiblesCount,
    activeLocationId,
    invalidate,
  ]);

  const buildingsByDistrict = useMemo(() => {
    const map: Record<string, typeof BUILDINGS> = {};
    for (const d of DISTRICTS) {
      map[d.id] = BUILDINGS.filter((b) => b.districtId === d.id);
    }
    return map;
  }, []);

  return (
    <>
      <StudioEnvironment />
      <CameraFovSync />
      <WeatherAndSky isSoftwareGl={isSoftwareGl} />

      {gamePhase === 'title' && <TitleShowcaseCamera isSoftwareGl={isSoftwareGl} />}
      {gamePhase === 'creator' && <CharacterPreviewCamera isSoftwareGl={isSoftwareGl} />}
      {isMapMode && <CityCamera isSoftwareGl={isSoftwareGl} />}
      {isPlayCamera && <ThirdPersonCamera isSoftwareGl={isSoftwareGl} />}

      <CityTerrain
        textures={textures}
        onGroundClick={() => {
          if (isMapMode) selectBuilding(null, false);
        }}
      />
      <CityRoads textures={textures} />
      <CityEnvironment isSoftwareGl={isSoftwareGl} />

      {DISTRICTS.map((district) => (
        <CityDistrict
          key={district.id}
          district={district}
          buildings={buildingsByDistrict[district.id] || []}
          textures={textures}
          selectedBuildingId={isMapMode ? selectedBuildingId : null}
          hoveredBuildingId={isMapMode ? hoveredBuildingId : null}
          isOverviewMode={isMapMode && isOverviewMode}
          onSelectBuilding={(id) => {
            if (isMapMode) selectBuilding(id, true);
          }}
          onHoverBuilding={(id) => {
            if (isMapMode) setHoveredBuilding(id);
          }}
        />
      ))}

      {/* Playable open-world characters, Auto Showroom & drivable vehicle */}
      <AutoShowroomExterior />
      <AutoShowroomInterior />
      <NPCGroup isSoftwareGl={isSoftwareGl} />
      <SandboxWorld />
      <DrivableVehicle />
      <Player isSoftwareGl={isSoftwareGl} />
      <PlayerController isSoftwareGl={isSoftwareGl} />
    </>
  );
}

export function CityScene() {
  const [isSoftwareGl] = useState(() => detectSoftwareGl());
  const [contextLost, setContextLost] = useState(false);
  const resolutionScale = useGameStore((s) => s.settings.resolutionScale);
  const antialiasing = useGameStore((s) => s.settings.antialiasing);

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#b2cadf] p-6 text-center text-slate-800">
        <p className="text-base font-semibold">Không gian 3D tạm thời bị gián đoạn</p>
        <p className="mt-1 text-sm text-slate-600">
          Trình duyệt đã thu hồi ngữ cảnh đồ họa WebGL.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Tải lại thành phố
        </button>
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full"
      data-testid="city-canvas-container"
      onContextMenu={(e) => e.preventDefault()}
    >
      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : Math.min(2, Math.max(0.75, resolutionScale))}
        frameloop={isSoftwareGl ? 'demand' : 'always'}
        camera={{
          position: INITIAL_ISOMETRIC_CAMERA.position,
          fov: 38,
          near: 0.5,
          far: 600,
        }}
        gl={{
          antialias: !isSoftwareGl && antialiasing,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.92,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          canvas.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
        onPointerMissed={() => {
          const gs = useGameStore.getState();
          if (gs.gamePhase !== 'title' && gs.gamePhase !== 'creator' && gs.viewMode === 'map') {
            useCityStore.getState().selectBuilding(null, false);
          }
        }}
      >
        <CityWorld isSoftwareGl={isSoftwareGl} />
      </Canvas>
    </div>
  );
}
