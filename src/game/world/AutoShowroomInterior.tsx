import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SHOWROOM_INTERIOR_ORIGIN, VEHICLES_CATALOG } from '../data/worldCatalogData';
import { ArticulatedHuman } from '../player/PlayerAnimations';
import type { PlayerAnimState } from '../types/gameTypes';
import { useGameStore } from '../../store/gameStore';
import { VehicleModel3D } from './VehicleModel3D';

export const SHOWROOM_DISPLAY_SLOTS: Array<{
  vehicleId: string;
  x: number; // local offset relative to SHOWROOM_INTERIOR_ORIGIN
  z: number;
  yaw: number;
}> = [
  { vehicleId: 'veh-exec-sedan', x: -8.2, z: -2.8, yaw: 0.45 },
  { vehicleId: 'veh-utility-suv', x: -2.6, z: -4.2, yaw: 0.12 },
  { vehicleId: 'veh-sport-coupe', x: 3.4, z: -4.2, yaw: -0.2 },
  { vehicleId: 'veh-apex-luxury', x: 8.6, z: -2.4, yaw: -0.5 },
  { vehicleId: 'veh-compact-ev', x: -8.2, z: 3.6, yaw: 1.15 },
];

export const SHOWROOM_RECEPTION_LOCAL: [number, number] = [0.2, 1.8];
export const SHOWROOM_KIOSK_LOCAL: [number, number] = [5.2, 2.8];
export const SHOWROOM_EXIT_LOCAL: [number, number] = [0, 8.2];

function createSignTexture(
  title: string,
  subtitle: string,
  bg: string,
  accent: string,
  width = 768,
  height = 192,
) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = accent;
    ctx.fillRect(0, canvas.height - 12, canvas.width, 12);
    const titleSize = title.length > 18 ? 40 : title.length > 13 ? 46 : 56;
    ctx.font = `bold ${titleSize}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(title, canvas.width / 2, subtitle ? height * 0.44 : height * 0.56, canvas.width - 40);
    if (subtitle) {
      const subSize = subtitle.length > 26 ? 26 : 30;
      ctx.font = `600 ${subSize}px system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(subtitle, canvas.width / 2, height * 0.76, canvas.width - 40);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function CarPlaque({
  name,
  priceText,
  isOwned,
}: {
  name: string;
  priceText: string;
  isOwned: boolean;
}) {
  const tex = useMemo(
    () =>
      createSignTexture(
        name,
        priceText,
        '#0f172a',
        isOwned ? '#10b981' : '#38bdf8',
        512,
        144,
      ),
    [name, priceText, isOwned],
  );
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <group position={[0, 2.05, 0]}>
      <mesh>
        <planeGeometry args={[2.35, 0.66]} />
        <meshBasicMaterial map={tex} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/**
 * Full walkable luxury dealership interior hall (26m x 18m) positioned at
 * SHOWROOM_INTERIOR_ORIGIN so camera orbiting never clips exterior buildings.
 * Uses native Three.js CanvasTexture signage (no drei Html roots) for React 19 stability.
 */
export function AutoShowroomInterior() {
  const inShowroomInterior = useGameStore((s) => s.inShowroomInterior);
  const ownedVehicles = useGameStore((s) => s.ownedVehicles);
  const npcAnimRef = useRef<PlayerAnimState>('idle');

  const textures = useMemo(
    () => ({
      wall: createSignTexture('AUTO SHOWROOM', 'SKYLINE MOTORS · TRƯNG BÀY & GIAO XE', '#0f172a', '#0ea5e9'),
      kiosk: createSignTexture('BẢNG GIÁ XE', 'Nhấn [E] để xem cấu hình & đặt mua', '#0c4a6e', '#fbbf24'),
      exit: createSignTexture('CỬA RA THÀNH PHỐ', 'Nhấn [E] để ra ngoài', '#0f172a', '#38bdf8', 512, 144),
      delivery: createSignTexture('KHU BÀN GIAO XE', 'Xe mới bàn giao tại bãi ngoài', '#0f293a', '#0ea5e9', 512, 144),
      npc: createSignTexture('NHÂN VIÊN SHOWROOM', 'Nhấn [E] Tương tác', '#0f172a', '#38bdf8', 512, 144),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  if (!inShowroomInterior) return null;

  const [ox, oy, oz] = SHOWROOM_INTERIOR_ORIGIN;

  return (
    <group name="auto-showroom-interior" position={[ox, oy, oz]}>
      {/* Warm luxury interior lighting */}
      <ambientLight intensity={0.85} color="#f8fafc" />
      <directionalLight position={[6, 12, 8]} intensity={1.35} color="#ffffff" />
      <pointLight position={[-8, 5.2, -2]} intensity={22} distance={18} color="#e0f2fe" />
      <pointLight position={[8, 5.2, -2]} intensity={22} distance={18} color="#fef3c7" />
      <pointLight position={[0, 5.4, 3]} intensity={18} distance={16} color="#ffffff" />

      {/* Polished dark terrazzo floor */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[28, 0.1, 20]} />
        <meshStandardMaterial color="#1f2733" roughness={0.22} metalness={0.25} />
      </mesh>
      {/* Subtle light floor grid aisle */}
      <mesh position={[0, 0.005, 4.4]} receiveShadow>
        <boxGeometry args={[18, 0.01, 4.2]} />
        <meshStandardMaterial color="#2b3646" roughness={0.32} metalness={0.18} />
      </mesh>

      {/* Back feature wall (Z = -9.2) */}
      <mesh position={[0, 3.2, -9.2]}>
        <boxGeometry args={[27, 6.4, 0.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh position={[0, 4.1, -8.98]}>
        <planeGeometry args={[11.5, 2.8]} />
        <meshBasicMaterial map={textures.wall} />
      </mesh>

      {/* Left & Right glass-and-concrete walls */}
      <mesh position={[-13.4, 3.2, 0]}>
        <boxGeometry args={[0.4, 6.4, 19]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
      <mesh position={[13.4, 3.2, 0]}>
        <boxGeometry args={[0.4, 6.4, 19]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.16} roughness={0.1} metalness={0.6} />
      </mesh>
      {[-6, -2, 2, 6].map((mz) => (
        <mesh key={mz} position={[13.3, 3.2, mz]}>
          <boxGeometry args={[0.25, 6.4, 0.25]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.7} />
        </mesh>
      ))}

      {/* Front wall with glass exit portal (Z = +9.2) */}
      <mesh position={[-8.2, 3.2, 9.2]}>
        <boxGeometry args={[10.5, 6.4, 0.35]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.18} roughness={0.1} metalness={0.5} />
      </mesh>
      <mesh position={[8.2, 3.2, 9.2]}>
        <boxGeometry args={[10.5, 6.4, 0.35]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.18} roughness={0.1} metalness={0.5} />
      </mesh>
      {/* Exit door frame */}
      <group position={[SHOWROOM_EXIT_LOCAL[0], 0, 9.05]}>
        <mesh position={[-1.9, 1.85, 0]}>
          <boxGeometry args={[0.22, 3.7, 0.28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.7} />
        </mesh>
        <mesh position={[1.9, 1.85, 0]}>
          <boxGeometry args={[0.22, 3.7, 0.28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.7} />
        </mesh>
        <mesh position={[0, 3.7, 0]}>
          <boxGeometry args={[4.1, 0.3, 0.3]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[0, 4.35, -0.25]}>
          <planeGeometry args={[2.6, 0.7]} />
          <meshBasicMaterial map={textures.exit} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Ceiling & glowing linear light strips */}
      <mesh position={[0, 6.45, 0]}>
        <boxGeometry args={[27.2, 0.25, 19.2]} />
        <meshStandardMaterial color="#111827" roughness={0.7} />
      </mesh>
      {[-7, 0, 7].map((lx) => (
        <mesh key={lx} position={[lx, 6.26, -1]}>
          <boxGeometry args={[1.1, 0.08, 12.5]} />
          <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={1.2} />
        </mesh>
      ))}

      {/* 5 Illuminated Display Turntable Platforms + Distinct 3D Vehicles */}
      {SHOWROOM_DISPLAY_SLOTS.map((slot) => {
        const spec = VEHICLES_CATALOG.find((v) => v.id === slot.vehicleId);
        if (!spec) return null;
        const isOwned = ownedVehicles.some((o) => o.vehicleId === spec.id);
        return (
          <group key={slot.vehicleId} position={[slot.x, 0, slot.z]}>
            <mesh receiveShadow>
              <cylinderGeometry args={[2.65, 2.8, 0.16, 28]} />
              <meshStandardMaterial color="#2a3444" roughness={0.35} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[2.42, 2.58, 32]} />
              <meshBasicMaterial color={isOwned ? '#10b981' : '#38bdf8'} />
            </mesh>
            <group position={[0, 0.08, 0]} rotation={[0, slot.yaw, 0]}>
              <VehicleModel3D
                category={spec.category}
                color={spec.defaultColor}
                headlightsOn
              />
            </group>
            <CarPlaque
              name={spec.name}
              priceText={isOwned ? 'Đã sở hữu' : `${spec.price.toLocaleString('vi-VN')} đ`}
              isOwned={isOwned}
            />
          </group>
        );
      })}

      {/* Indoor Delivery Zone bay (right foreground) */}
      <group position={[8.2, 0.015, 4.4]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.4, 4.8]} />
          <meshStandardMaterial color="#0f293a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.4, 1.25]} />
          <meshBasicMaterial map={textures.delivery} />
        </mesh>
      </group>

      {/* Reception Desk + Sales Consultant NPC */}
      <group position={[SHOWROOM_RECEPTION_LOCAL[0], 0, SHOWROOM_RECEPTION_LOCAL[1]]}>
        <mesh position={[0, 0.56, 0.95]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.12, 0.85]} />
          <meshStandardMaterial color="#1e293b" roughness={0.32} metalness={0.45} />
        </mesh>
        <mesh position={[0, 1.15, 0.95]}>
          <boxGeometry args={[3.55, 0.08, 0.96]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={0.45} />
        </mesh>
        {/* Sales Consultant behind desk */}
        <group position={[0, 0, 0]} rotation={[0, Math.PI, 0]}>
          <ArticulatedHuman
            palette={{
              jacket: '#0284c7',
              shirt: '#f8fafc',
              pants: '#0f172a',
              shoes: '#111827',
              skin: '#f1c7aa',
              hair: '#1f1a17',
            }}
            animStateRef={npcAnimRef}
            hairstyle="short"
          />
        </group>
        <mesh position={[0, 2.48, 0]}>
          <planeGeometry args={[2.45, 0.68]} />
          <meshBasicMaterial map={textures.npc} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Digital Purchase Information Kiosk */}
      <group position={[SHOWROOM_KIOSK_LOCAL[0], 0, SHOWROOM_KIOSK_LOCAL[1]]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[0.9, 1.3, 0.4]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.7} />
        </mesh>
        <mesh position={[0, 1.65, 0]} castShadow>
          <boxGeometry args={[1.6, 1.05, 0.14]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[0, 1.65, 0.08]}>
          <planeGeometry args={[1.42, 0.85]} />
          <meshBasicMaterial map={textures.kiosk} />
        </mesh>
      </group>
    </group>
  );
}
