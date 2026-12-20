import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OUTFIT_VISUALS } from '../data/appearanceData';
import { playerRuntime, useGameStore, type PlayerAnimState } from '../../store/gameStore';
import { ArticulatedHuman } from './PlayerAnimations';

export function Player({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const animStateRef = useRef<PlayerAnimState>('idle');
  const speedRef = useRef(0);
  const landingTimerRef = useRef(0);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const viewMode = useGameStore((s) => s.viewMode);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const isDriving = useGameStore((s) => s.isDriving);
  const appearance = useGameStore((s) => s.appearance);

  const outfit = OUTFIT_VISUALS[appearance.outfitId] ?? OUTFIT_VISUALS.casual_navy;
  const palette = {
    jacket: outfit.jacket,
    shirt: outfit.shirt,
    pants: outfit.pants,
    shoes: outfit.shoes,
    backpack: outfit.backpack,
    skin: appearance.skinTone,
    hair: appearance.hairColor,
  };

  const visible =
    !isDriving && !(cameraMode === 'first' && viewMode === 'play' && gamePhase === 'playing');

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    group.position.set(playerRuntime.x, playerRuntime.y, playerRuntime.z);
    group.rotation.y = gamePhase === 'creator' ? Math.PI : playerRuntime.yaw;
    animStateRef.current = gamePhase === 'creator' ? 'idle' : playerRuntime.animState;
    speedRef.current = playerRuntime.speed;
    landingTimerRef.current = playerRuntime.landingTimer;
  });

  return (
    <group
      ref={groupRef}
      name="player-character"
      position={[playerRuntime.x, playerRuntime.y, playerRuntime.z]}
      rotation={[0, playerRuntime.yaw, 0]}
    >
      <ArticulatedHuman
        palette={palette}
        animStateRef={animStateRef}
        speedRef={speedRef}
        landingTimerRef={landingTimerRef}
        isSoftwareGl={isSoftwareGl}
        hairstyle={appearance.hairstyle}
        facePreset={appearance.facePreset}
        accessory={appearance.accessory}
        visible={visible}
      />
    </group>
  );
}
