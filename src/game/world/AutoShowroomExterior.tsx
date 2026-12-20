import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { PAD_Y } from '../../data/layout';
import { SHOWROOM_DELIVERY_POS } from '../data/worldCatalogData';
import { useGameStore } from '../../store/gameStore';

function createBannerTexture(text: string, bg: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = accent;
    ctx.fillRect(0, canvas.height - 10, canvas.width, 10);
    ctx.font = 'bold 54px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 - 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Exterior delivery parking lot & signage immediately east of AUTO SHOWROOM.
 * Also displays an unobtrusive delivery beacon when a purchased car awaits pickup.
 */
export function AutoShowroomExterior() {
  const pendingDeliveryId = useGameStore((s) => s.pendingDeliveryVehicleId);
  const ownedVehicles = useGameStore((s) => s.ownedVehicles);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const viewMode = useGameStore((s) => s.viewMode);
  const inShowroomInterior = useGameStore((s) => s.inShowroomInterior);

  const deliverySignTex = useMemo(
    () => createBannerTexture('KHU GIAO XE', '#0f172a', '#0ea5e9'),
    [],
  );
  const pickupSignTex = useMemo(
    () => createBannerTexture('XE MỚI CHỜ NHẬN', '#0c4a6e', '#fbbf24'),
    [],
  );

  useEffect(() => {
    return () => {
      deliverySignTex.dispose();
      pickupSignTex.dispose();
    };
  }, [deliverySignTex, pickupSignTex]);

  const waitingForPickup =
    Boolean(pendingDeliveryId) &&
    ownedVehicles.some((v) => v.vehicleId === pendingDeliveryId && v.deliverySpot === 'dealership');

  return (
    <group name="auto-showroom-exterior-delivery">
      {/* Exterior asphalt delivery bay apron east of showroom (X: -29.8 .. -22.2, Z: 22.4 .. 29.4) */}
      <mesh position={[-26.2, PAD_Y + 0.012, 25.9]} receiveShadow>
        <boxGeometry args={[7.4, 0.03, 6.8]} />
        <meshStandardMaterial color="#2c3542" roughness={0.86} />
      </mesh>

      {/* Painted lane lines for 2 delivery bays */}
      {[-28.9, -26.2, -23.5].map((lx) => (
        <mesh key={lx} position={[lx, PAD_Y + 0.032, 25.9]}>
          <boxGeometry args={[0.14, 0.01, 5.4]} />
          <meshStandardMaterial color={waitingForPickup && lx === -26.2 ? '#38bdf8' : '#e2e8f0'} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[-26.2, PAD_Y + 0.032, 28.6]}>
        <boxGeometry args={[5.8, 0.01, 0.16]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.45} />
      </mesh>

      {/* Overhead gantry frame at south end of delivery bay */}
      <group position={[-26.2, PAD_Y, 29.0]}>
        <mesh position={[-2.9, 1.55, 0]} castShadow>
          <boxGeometry args={[0.2, 3.1, 0.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.65} />
        </mesh>
        <mesh position={[2.9, 1.55, 0]} castShadow>
          <boxGeometry args={[0.2, 3.1, 0.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.65} />
        </mesh>
        <mesh position={[0, 3.05, 0]} castShadow>
          <boxGeometry args={[6.1, 0.85, 0.22]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0, 3.05, -0.12]}>
          <planeGeometry args={[5.6, 0.7]} />
          <meshBasicMaterial map={deliverySignTex} />
        </mesh>
        <mesh position={[0, 3.05, 0.12]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[5.6, 0.7]} />
          <meshBasicMaterial map={deliverySignTex} />
        </mesh>
      </group>

      {/* Glowing pickup marker when a newly bought car is waiting in delivery lot */}
      {waitingForPickup && gamePhase === 'playing' && viewMode === 'play' && !inShowroomInterior && (
        <group position={[SHOWROOM_DELIVERY_POS[0], PAD_Y + 2.75, SHOWROOM_DELIVERY_POS[2]]}>
          <mesh rotation={[0, Math.PI / 4, 0]}>
            <octahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={1.1}
            />
          </mesh>
          <mesh position={[0, 0.78, 0]}>
            <planeGeometry args={[2.2, 0.55]} />
            <meshBasicMaterial map={pickupSignTex} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
}
