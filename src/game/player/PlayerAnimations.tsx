import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  AccessoryId,
  FacePresetId,
  HairstyleId,
  PlayerAnimState,
} from '../types/gameTypes';

export interface CharacterPalette {
  jacket: string;
  shirt: string;
  pants: string;
  shoes: string;
  skin: string;
  hair: string;
  backpack?: string;
}

interface ArticulatedHumanProps {
  palette: CharacterPalette;
  animStateRef: React.MutableRefObject<PlayerAnimState>;
  speedRef?: React.MutableRefObject<number>;
  landingTimerRef?: React.MutableRefObject<number>;
  isSoftwareGl?: boolean;
  showBackpack?: boolean;
  hairstyle?: HairstyleId;
  facePreset?: FacePresetId;
  accessory?: AccessoryId;
  scale?: number;
  visible?: boolean;
}

const DEFAULT_ZERO = { current: 0 };

/**
 * Modular articulated human character (pivot at ground plane y = 0).
 * Supports live customization: hairstyles, face presets, outfit palettes, and 3D accessories.
 */
export function ArticulatedHuman({
  palette,
  animStateRef,
  speedRef = DEFAULT_ZERO,
  landingTimerRef = DEFAULT_ZERO,
  showBackpack = false,
  hairstyle = 'short',
  facePreset = 'classic',
  accessory = 'none',
  scale = 1,
  visible = true,
}: ArticulatedHumanProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const phaseRef = useRef(0);

  const shadowTexture = useMemo(() => {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
      grad.addColorStop(0, 'rgba(12, 18, 28, 0.48)');
      grad.addColorStop(0.55, 'rgba(12, 18, 28, 0.2)');
      grad.addColorStop(1, 'rgba(12, 18, 28, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      shadowTexture.dispose();
    };
  }, [shadowTexture]);

  useFrame((_, delta) => {
    const root = rootRef.current;
    const body = bodyRef.current;
    const head = headRef.current;
    const lArm = leftArmRef.current;
    const rArm = rightArmRef.current;
    const lFore = leftForearmRef.current;
    const rFore = rightForearmRef.current;
    const lLeg = leftLegRef.current;
    const rLeg = rightLegRef.current;
    const lShin = leftShinRef.current;
    const rShin = rightShinRef.current;
    if (!root || !body || !head || !lArm || !rArm || !lFore || !rFore || !lLeg || !rLeg || !lShin || !rShin) {
      return;
    }

    const dt = Math.min(delta, 0.05);
    const anim = animStateRef.current;
    const speed = speedRef.current;

    if (anim === 'run') {
      phaseRef.current += dt * Math.max(9.5, speed * 1.15);
    } else if (anim === 'walk') {
      phaseRef.current += dt * Math.max(5.5, speed * 1.35);
    } else {
      phaseRef.current += dt * 2.1;
    }
    const p = phaseRef.current;

    let bodyY = 0.86;
    let bodyPitch = 0;
    let scaleY = 1;
    let scaleXZ = 1;

    let lLegX = 0;
    let rLegX = 0;
    let lShinX = 0;
    let rShinX = 0;
    let lArmX = 0;
    let rArmX = 0;
    let lForeX = -0.15;
    let rForeX = -0.15;
    let headPitch = 0;

    if (anim === 'idle') {
      bodyY = 0.86 + Math.sin(p) * 0.012;
      lArmX = Math.sin(p * 0.7) * 0.04;
      rArmX = -Math.sin(p * 0.7) * 0.04;
      lForeX = -0.12;
      rForeX = -0.12;
      headPitch = Math.sin(p * 0.5) * 0.025;
    } else if (anim === 'walk') {
      const s = Math.sin(p);
      bodyY = 0.86 + Math.abs(Math.cos(p)) * 0.032;
      bodyPitch = 0.06;
      lLegX = s * 0.52;
      rLegX = -s * 0.52;
      lShinX = Math.max(0, -Math.sin(p + 0.4)) * 0.55;
      rShinX = Math.max(0, Math.sin(p + 0.4)) * 0.55;
      lArmX = -s * 0.44;
      rArmX = s * 0.44;
      lForeX = -0.25 - Math.max(0, s) * 0.25;
      rForeX = -0.25 - Math.max(0, -s) * 0.25;
      headPitch = -0.04;
    } else if (anim === 'run') {
      const s = Math.sin(p);
      bodyY = 0.88 + Math.abs(Math.cos(p)) * 0.075;
      bodyPitch = 0.19;
      lLegX = s * 0.85;
      rLegX = -s * 0.85;
      lShinX = Math.max(0, -Math.sin(p + 0.5)) * 0.95;
      rShinX = Math.max(0, Math.sin(p + 0.5)) * 0.95;
      lArmX = -s * 0.82;
      rArmX = s * 0.82;
      lForeX = -0.78;
      rForeX = -0.78;
      headPitch = -0.12;
    } else if (anim === 'jump') {
      bodyY = 0.92;
      bodyPitch = 0.1;
      lLegX = -0.35;
      rLegX = 0.28;
      lShinX = 0.65;
      rShinX = 0.32;
      lArmX = -0.65;
      rArmX = -0.52;
      lForeX = -0.5;
      rForeX = -0.45;
      scaleY = 1.05;
      scaleXZ = 0.97;
    } else if (anim === 'land') {
      const k = Math.min(1, landingTimerRef.current / 0.18);
      bodyY = 0.8 - k * 0.07;
      scaleY = 1 - k * 0.1;
      scaleXZ = 1 + k * 0.07;
      lLegX = -0.18 * k;
      rLegX = -0.18 * k;
      lShinX = 0.34 * k;
      rShinX = 0.34 * k;
      lArmX = 0.2 * k;
      rArmX = 0.2 * k;
    }

    const blend = Math.min(1, dt * 16);
    body.position.y = THREE.MathUtils.lerp(body.position.y, bodyY, blend);
    body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, bodyPitch, blend);
    body.scale.set(
      THREE.MathUtils.lerp(body.scale.x, scaleXZ, blend),
      THREE.MathUtils.lerp(body.scale.y, scaleY, blend),
      THREE.MathUtils.lerp(body.scale.z, scaleXZ, blend),
    );

    head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, headPitch, blend);
    lLeg.rotation.x = THREE.MathUtils.lerp(lLeg.rotation.x, lLegX, blend);
    rLeg.rotation.x = THREE.MathUtils.lerp(rLeg.rotation.x, rLegX, blend);
    lShin.rotation.x = THREE.MathUtils.lerp(lShin.rotation.x, lShinX, blend);
    rShin.rotation.x = THREE.MathUtils.lerp(rShin.rotation.x, rShinX, blend);
    lArm.rotation.x = THREE.MathUtils.lerp(lArm.rotation.x, lArmX, blend);
    rArm.rotation.x = THREE.MathUtils.lerp(rArm.rotation.x, rArmX, blend);
    lFore.rotation.x = THREE.MathUtils.lerp(lFore.rotation.x, lForeX, blend);
    rFore.rotation.x = THREE.MathUtils.lerp(rFore.rotation.x, rForeX, blend);
  });

  const hasBackpack = showBackpack || accessory === 'backpack';
  const browTilt = facePreset === 'sharp' ? 0.2 : facePreset === 'friendly' ? -0.1 : 0;

  return (
    <group ref={rootRef} scale={scale} visible={visible}>
      {/* Soft radial contact shadow grounded beneath feet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]} renderOrder={1}>
        <planeGeometry args={[1.1, 1.1]} />
        <meshBasicMaterial
          map={shadowTexture}
          transparent
          depthWrite={false}
          opacity={0.92}
        />
      </mesh>

      {/* Hip-centered articulated body group (front faces -Z) */}
      <group ref={bodyRef} position={[0, 0.86, 0]}>
        {/* Pelvis / Belt */}
        <mesh position={[0, 0.02, 0]} castShadow>
          <boxGeometry args={[0.36, 0.16, 0.22]} />
          <meshStandardMaterial color={palette.pants} roughness={0.78} metalness={0.04} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[0.375, 0.048, 0.235]} />
          <meshStandardMaterial color="#1f1b18" roughness={0.5} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.09, -0.12]}>
          <boxGeometry args={[0.06, 0.045, 0.02]} />
          <meshStandardMaterial color="#c9a86b" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Torso / Jacket */}
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[0.42, 0.48, 0.24]} />
          <meshStandardMaterial color={palette.jacket} roughness={0.72} metalness={0.06} />
        </mesh>
        <mesh position={[0, 0.37, -0.122]}>
          <boxGeometry args={[0.14, 0.38, 0.015]} />
          <meshStandardMaterial color={palette.shirt} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.57, -0.02]} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 0.08, 12]} />
          <meshStandardMaterial color={palette.jacket} roughness={0.7} />
        </mesh>

        {/* Shoulders */}
        <mesh position={[-0.205, 0.5, 0]} castShadow>
          <sphereGeometry args={[0.072, 10, 8]} />
          <meshStandardMaterial color={palette.jacket} roughness={0.72} />
        </mesh>
        <mesh position={[0.205, 0.5, 0]} castShadow>
          <sphereGeometry args={[0.072, 10, 8]} />
          <meshStandardMaterial color={palette.jacket} roughness={0.72} />
        </mesh>

        {/* Backpack accessory */}
        {hasBackpack && (
          <group position={[0, 0.34, 0.16]}>
            <mesh castShadow>
              <boxGeometry args={[0.31, 0.37, 0.13]} />
              <meshStandardMaterial
                color={palette.backpack ?? '#334155'}
                roughness={0.8}
                metalness={0.08}
              />
            </mesh>
            <mesh position={[0, -0.06, 0.07]}>
              <boxGeometry args={[0.24, 0.15, 0.04]} />
              <meshStandardMaterial color="#1e293b" roughness={0.76} />
            </mesh>
            <mesh position={[0, 0.21, -0.01]}>
              <boxGeometry args={[0.1, 0.04, 0.05]} />
              <meshStandardMaterial color="#475569" roughness={0.6} />
            </mesh>
          </group>
        )}

        {/* Neck & Head */}
        <group ref={headRef} position={[0, 0.62, 0]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.058, 0.066, 0.1, 10]} />
            <meshStandardMaterial color={palette.skin} roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.18, 0]} scale={[0.95, 1.05, 0.98]} castShadow>
            <sphereGeometry args={[0.145, 16, 14]} />
            <meshStandardMaterial color={palette.skin} roughness={0.64} />
          </mesh>

          {/* Hairstyles */}
          <mesh position={[0, 0.225, 0.025]} castShadow>
            <sphereGeometry args={[0.15, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={palette.hair} roughness={0.82} />
          </mesh>
          {hairstyle === 'short' && (
            <mesh position={[0, 0.25, -0.08]} rotation={[0.35, 0, 0]}>
              <boxGeometry args={[0.22, 0.07, 0.11]} />
              <meshStandardMaterial color={palette.hair} roughness={0.82} />
            </mesh>
          )}
          {hairstyle === 'quiff' && (
            <group>
              <mesh position={[0, 0.305, -0.055]} rotation={[0.28, 0, 0]} scale={[1.15, 0.72, 1.08]} castShadow>
                <sphereGeometry args={[0.092, 12, 10]} />
                <meshStandardMaterial color={palette.hair} roughness={0.8} />
              </mesh>
              <mesh position={[0.02, 0.315, -0.11]} rotation={[0.55, 0.15, -0.1]} scale={[1.0, 0.52, 0.78]} castShadow>
                <sphereGeometry args={[0.07, 10, 8]} />
                <meshStandardMaterial color={palette.hair} roughness={0.8} />
              </mesh>
            </group>
          )}
          {hairstyle === 'bob' && (
            <>
              <mesh position={[-0.125, 0.15, 0.02]}>
                <boxGeometry args={[0.06, 0.21, 0.19]} />
                <meshStandardMaterial color={palette.hair} roughness={0.82} />
              </mesh>
              <mesh position={[0.125, 0.15, 0.02]}>
                <boxGeometry args={[0.06, 0.21, 0.19]} />
                <meshStandardMaterial color={palette.hair} roughness={0.82} />
              </mesh>
              <mesh position={[0, 0.15, 0.1]}>
                <boxGeometry args={[0.27, 0.21, 0.09]} />
                <meshStandardMaterial color={palette.hair} roughness={0.82} />
              </mesh>
            </>
          )}
          {hairstyle === 'ponytail' && (
            <mesh position={[0, 0.14, 0.16]} rotation={[-0.35, 0, 0]} castShadow>
              <capsuleGeometry args={[0.052, 0.18, 6, 8]} />
              <meshStandardMaterial color={palette.hair} roughness={0.82} />
            </mesh>
          )}

          {/* Ears */}
          <mesh position={[-0.138, 0.18, 0.01]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color={palette.skin} roughness={0.68} />
          </mesh>
          <mesh position={[0.138, 0.18, 0.01]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color={palette.skin} roughness={0.68} />
          </mesh>

          {/* Eyes & Brows */}
          <mesh position={[-0.048, 0.182, -0.132]}>
            <sphereGeometry args={[facePreset === 'friendly' ? 0.019 : 0.016, 8, 8]} />
            <meshStandardMaterial color="#18181b" roughness={0.25} />
          </mesh>
          <mesh position={[0.048, 0.182, -0.132]}>
            <sphereGeometry args={[facePreset === 'friendly' ? 0.019 : 0.016, 8, 8]} />
            <meshStandardMaterial color="#18181b" roughness={0.25} />
          </mesh>
          <mesh position={[-0.048, 0.216, -0.128]} rotation={[0, 0, browTilt]}>
            <boxGeometry args={[0.045, 0.012, 0.012]} />
            <meshStandardMaterial color={palette.hair} roughness={0.85} />
          </mesh>
          <mesh position={[0.048, 0.216, -0.128]} rotation={[0, 0, -browTilt]}>
            <boxGeometry args={[0.045, 0.012, 0.012]} />
            <meshStandardMaterial color={palette.hair} roughness={0.85} />
          </mesh>

          {/* Head Accessories */}
          {accessory === 'glasses' && (
            <group position={[0, 0.185, -0.135]}>
              <mesh position={[-0.048, 0, 0]}>
                <boxGeometry args={[0.068, 0.046, 0.016]} />
                <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.6} />
              </mesh>
              <mesh position={[0.048, 0, 0]}>
                <boxGeometry args={[0.068, 0.046, 0.016]} />
                <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.6} />
              </mesh>
              <mesh position={[0, 0.008, 0]}>
                <boxGeometry args={[0.036, 0.012, 0.016]} />
                <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
              </mesh>
            </group>
          )}
          {accessory === 'cap' && (
            <group position={[0, 0.265, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.155, 0.16, 0.11, 14]} />
                <meshStandardMaterial color="#0f172a" roughness={0.75} />
              </mesh>
              <mesh position={[0, -0.04, -0.16]} rotation={[0.08, 0, 0]} castShadow>
                <boxGeometry args={[0.24, 0.025, 0.16]} />
                <meshStandardMaterial color="#fbbf24" roughness={0.65} />
              </mesh>
            </group>
          )}
          {accessory === 'headphones' && (
            <group position={[0, 0.2, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.16, 0.018, 8, 18, Math.PI]} />
                <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.6} />
              </mesh>
              <mesh position={[-0.16, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.055, 0.055, 0.045, 12]} />
                <meshStandardMaterial color="#0ea5e9" roughness={0.3} metalness={0.5} />
              </mesh>
              <mesh position={[0.16, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.055, 0.055, 0.045, 12]} />
                <meshStandardMaterial color="#0ea5e9" roughness={0.3} metalness={0.5} />
              </mesh>
            </group>
          )}
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.27, 0.5, 0]}>
          <mesh position={[0, -0.13, 0]} castShadow>
            <capsuleGeometry args={[0.056, 0.18, 6, 10]} />
            <meshStandardMaterial color={palette.jacket} roughness={0.72} />
          </mesh>
          <group ref={leftForearmRef} position={[0, -0.26, 0]}>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.047, 0.16, 6, 10]} />
              <meshStandardMaterial color={palette.jacket} roughness={0.74} />
            </mesh>
            {accessory === 'watch' && (
              <mesh position={[0, -0.185, 0]}>
                <cylinderGeometry args={[0.055, 0.055, 0.036, 10]} />
                <meshStandardMaterial color="#fbbf24" roughness={0.25} metalness={0.85} />
              </mesh>
            )}
            <mesh position={[0, -0.23, 0]}>
              <sphereGeometry args={[0.046, 8, 8]} />
              <meshStandardMaterial color={palette.skin} roughness={0.65} />
            </mesh>
          </group>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.27, 0.5, 0]}>
          <mesh position={[0, -0.13, 0]} castShadow>
            <capsuleGeometry args={[0.056, 0.18, 6, 10]} />
            <meshStandardMaterial color={palette.jacket} roughness={0.72} />
          </mesh>
          <group ref={rightForearmRef} position={[0, -0.26, 0]}>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.047, 0.16, 6, 10]} />
              <meshStandardMaterial color={palette.jacket} roughness={0.74} />
            </mesh>
            <mesh position={[0, -0.23, 0]}>
              <sphereGeometry args={[0.046, 8, 8]} />
              <meshStandardMaterial color={palette.skin} roughness={0.65} />
            </mesh>
          </group>
        </group>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.1, -0.02, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.25, 6, 10]} />
            <meshStandardMaterial color={palette.pants} roughness={0.8} />
          </mesh>
          <group ref={leftShinRef} position={[0, -0.4, 0]}>
            <mesh position={[0, -0.18, 0]} castShadow>
              <capsuleGeometry args={[0.06, 0.24, 6, 10]} />
              <meshStandardMaterial color={palette.pants} roughness={0.8} />
            </mesh>
            <group position={[0, -0.37, -0.04]}>
              <mesh castShadow>
                <boxGeometry args={[0.125, 0.088, 0.25]} />
                <meshStandardMaterial color={palette.shoes} roughness={0.65} />
              </mesh>
              <mesh position={[0, -0.042, 0]}>
                <boxGeometry args={[0.132, 0.026, 0.26]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.1, -0.02, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.25, 6, 10]} />
            <meshStandardMaterial color={palette.pants} roughness={0.8} />
          </mesh>
          <group ref={rightShinRef} position={[0, -0.4, 0]}>
            <mesh position={[0, -0.18, 0]} castShadow>
              <capsuleGeometry args={[0.06, 0.24, 6, 10]} />
              <meshStandardMaterial color={palette.pants} roughness={0.8} />
            </mesh>
            <group position={[0, -0.37, -0.04]}>
              <mesh castShadow>
                <boxGeometry args={[0.125, 0.088, 0.25]} />
                <meshStandardMaterial color={palette.shoes} roughness={0.65} />
              </mesh>
              <mesh position={[0, -0.042, 0]}>
                <boxGeometry args={[0.132, 0.026, 0.26]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
