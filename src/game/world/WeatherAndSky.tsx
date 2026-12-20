import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useCityStore } from '../../store/cityStore';
import { useGameStore } from '../../store/gameStore';
import { computeEnvironmentLighting } from '../systems/WeatherDayNightSystem';

const RAIN_COUNT = 650;

export function WeatherAndSky({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const { scene, invalidate } = useThree();
  const rainRef = useRef<THREE.Points>(null);

  const weather = useGameStore((s) => s.weather);
  const shadowQuality = useGameStore((s) => s.settings.shadowQuality);
  const gameTimeMinutes = useCityStore((s) => s.gameTimeMinutes);

  const env = computeEnvironmentLighting(gameTimeMinutes, weather);

  useEffect(() => {
    if ('environmentIntensity' in scene) {
      scene.environmentIntensity = env.envIntensity;
    }
    invalidate();
  }, [scene, env.envIntensity, env.skyColor, env.fogColor, env.sunIntensity, invalidate]);

  // Deterministic falling rain particle field
  const rainGeo = useMemo(() => {
    const positions = new Float32Array(RAIN_COUNT * 3);
    for (let i = 0; i < RAIN_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 110;
      positions[i * 3 + 1] = Math.random() * 44;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 110;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => rainGeo.dispose();
  }, [rainGeo]);

  useFrame((_, rawDelta) => {
    if (weather !== 'rain' || isSoftwareGl || !rainRef.current) return;
    const dt = Math.min(rawDelta, 0.05);
    const attr = rainRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < RAIN_COUNT; i++) {
      let y = attr.getY(i) - 34 * dt;
      if (y < 0.2) y = 42 + Math.random() * 6;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  const castShadow = !isSoftwareGl && shadowQuality !== 'off';
  const shadowSize = shadowQuality === 'high' ? 2048 : 1024;

  return (
    <>
      <color attach="background" args={[env.skyColor]} />
      <fog attach="fog" args={[env.fogColor, weather === 'rain' ? 95 : 210, weather === 'rain' ? 250 : 440]} />

      <hemisphereLight args={[env.hemiSky, env.hemiGround, env.hemiIntensity]} />
      <directionalLight
        position={env.sunPosition}
        intensity={env.sunIntensity}
        color={env.sunColor}
        castShadow={castShadow}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-78}
        shadow-camera-right={78}
        shadow-camera-top={78}
        shadow-camera-bottom={-78}
        shadow-camera-near={20}
        shadow-camera-far={240}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight
        position={[-68, 38, -58]}
        intensity={env.nightFactor > 0.5 ? 0.26 : 0.34}
        color={env.nightFactor > 0.5 ? '#6b8bd1' : '#8ab2d9'}
      />

      {/* Visible Sun & Moon discs */}
      {env.sunPosition[1] > 2 && weather !== 'rain' && (
        <mesh position={env.sunPosition}>
          <sphereGeometry args={[5.5, 16, 16]} />
          <meshBasicMaterial color="#fff3c4" fog={false} />
        </mesh>
      )}
      {env.moonPosition[1] > 2 && (
        <mesh position={env.moonPosition}>
          <sphereGeometry args={[4.2, 16, 16]} />
          <meshBasicMaterial color="#e2e8f0" fog={false} />
        </mesh>
      )}

      {/* Rain particles */}
      {weather === 'rain' && (
        <points ref={rainRef} geometry={rainGeo}>
          <pointsMaterial
            color="#cbd5e1"
            size={0.35}
            transparent
            opacity={0.62}
            depthWrite={false}
          />
        </points>
      )}
    </>
  );
}
