import { useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NPCS, type NPCDefinition } from '../../data/npcData';
import {
  npcRuntimeMap,
  playerRuntime,
  useGameStore,
  type PlayerAnimState,
} from '../../store/gameStore';
import { ArticulatedHuman } from '../player/PlayerAnimations';
import { stepNPCBehavior } from './NPCBehavior';

function SingleNPC({
  npc,
  isSoftwareGl,
  showLabels,
  questActive,
}: {
  npc: NPCDefinition;
  isSoftwareGl: boolean;
  showLabels: boolean;
  questActive: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Group>(null);
  const animStateRef = useRef<PlayerAnimState>('idle');
  const speedRef = useRef(0);
  const [isNear, setIsNear] = useState(npc.isQuestGiver === true);
  const nearCheckRef = useRef(0);

  useFrame((clockState, rawDelta) => {
    const state = npcRuntimeMap[npc.id];
    const group = groupRef.current;
    if (!state || !group) return;

    const dt = Math.min(rawDelta, 0.05);
    const phase = useGameStore.getState().gamePhase;
    const viewMode = useGameStore.getState().viewMode;

    // Gentle waypoint patrol when playing on hardware GPU (stationary snapshots stay crisp on SwiftShader)
    if (!isSoftwareGl && phase === 'playing' && viewMode === 'play') {
      stepNPCBehavior(state, npc, dt);
    }

    // Face the player slightly when chatting or close by
    const dxToPlayer = playerRuntime.x - state.x;
    const dzToPlayer = playerRuntime.z - state.z;
    const distToPlayer = Math.hypot(dxToPlayer, dzToPlayer);
    if (distToPlayer < 5.5 && !state.isMoving) {
      const targetYaw = Math.atan2(-dxToPlayer, -dzToPlayer);
      let diff = targetYaw - state.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.yaw += diff * Math.min(1, dt * 6);
    }

    group.position.set(state.x, 0.14, state.z);
    group.rotation.y = state.yaw;
    animStateRef.current = state.isMoving ? 'walk' : 'idle';
    speedRef.current = state.isMoving ? npc.speed : 0;

    if (beaconRef.current) {
      const t = clockState.clock.getElapsedTime();
      beaconRef.current.position.y = 2.24 + Math.sin(t * 3.2) * 0.1;
      beaconRef.current.rotation.y = t * 1.4;
    }

    if (clockState.clock.getElapsedTime() - nearCheckRef.current > 0.25) {
      nearCheckRef.current = clockState.clock.getElapsedTime();
      const shouldShow = Boolean(npc.isQuestGiver && questActive) || distToPlayer < 13.5;
      if (shouldShow !== isNear) {
        setIsNear(shouldShow);
      }
    }
  });

  const initial = npcRuntimeMap[npc.id];
  const palette = {
    jacket: npc.shirtColor,
    shirt: '#f8fafc',
    pants: npc.pantsColor,
    shoes: '#1e293b',
    skin: npc.skinColor,
    hair: npc.hairColor,
  };

  return (
    <group
      ref={groupRef}
      name={npc.id}
      position={[initial?.x ?? npc.waypoints[0][0], 0.14, initial?.z ?? npc.waypoints[0][1]]}
    >
      <ArticulatedHuman
        palette={palette}
        animStateRef={animStateRef}
        speedRef={speedRef}
        isSoftwareGl={isSoftwareGl}
      />

      {/* Floating golden quest marker above the HQ receptionist */}
      {npc.isQuestGiver && questActive && (
        <group ref={beaconRef} position={[0, 2.24, 0]}>
          <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
            <octahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f59e0b"
              emissiveIntensity={0.85}
              roughness={0.2}
              metalness={0.6}
            />
          </mesh>
        </group>
      )}

      {showLabels && isNear && (
        <Html
          position={[0, npc.isQuestGiver && questActive ? 2.68 : 2.15, 0]}
          center
          zIndexRange={[2, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="whitespace-nowrap rounded-md border border-white/20 bg-slate-950/85 px-2 py-0.5 text-center shadow-md">
            <div className="text-[11px] font-semibold leading-tight text-white">
              {npc.isQuestGiver && questActive ? '★ ' : ''}
              {npc.name}
            </div>
            <div className="text-[9px] leading-tight text-sky-200/90">{npc.role}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

export function NPCGroup({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const gamePhase = useGameStore((s) => s.gamePhase);
  const viewMode = useGameStore((s) => s.viewMode);
  const rewardClaimed = useGameStore((s) => s.quest.rewardClaimed);
  const showLabels = gamePhase === 'playing' && viewMode === 'play';

  return (
    <group name="city-npcs">
      {NPCS.map((npc) => (
        <SingleNPC
          key={npc.id}
          npc={npc}
          isSoftwareGl={isSoftwareGl}
          showLabels={showLabels}
          questActive={!rewardClaimed}
        />
      ))}
    </group>
  );
}
