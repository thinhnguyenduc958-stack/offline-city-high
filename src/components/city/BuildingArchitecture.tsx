import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { VehicleModel3D } from '../../game/world/VehicleModel3D';
import type { BuildingVariant } from '../../types/city';
import type { CityTextures } from '../../utils/textures';

interface BuildingArchitectureProps {
  variant: BuildingVariant;
  textures: CityTextures;
  accentColor: string;
  isSelected: boolean;
  isHovered: boolean;
}

export function BuildingArchitecture({
  variant,
  textures,
  accentColor,
  isSelected,
  isHovered,
}: BuildingArchitectureProps) {
  const emissiveTint = isSelected ? accentColor : isHovered ? '#4a90d9' : '#000000';
  const emissiveStrength = isSelected ? 0.22 : isHovered ? 0.08 : 0;

  const showroomSignTex = useMemo(() => {
    if (variant !== 'auto_dealership') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(0, canvas.height - 12, canvas.width, 12);
      ctx.font = 'bold 68px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AUTO SHOWROOM', canvas.width / 2, canvas.height / 2 - 4);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [variant]);

  useEffect(() => {
    return () => {
      showroomSignTex?.dispose();
    };
  }, [showroomSignTex]);

  switch (variant) {
    /* =====================================================================
     * A. BUSINESS DISTRICT — Deep Navy Glass, Steel Blue & Dark Structural Frames
     * ===================================================================== */
    case 'corp_hq':
      return (
        <group>
          {/* Granite 2-level podium */}
          <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[12.4, 3.6, 9.8]} />
            <meshStandardMaterial color="#8f98a3" roughness={0.74} metalness={0.12} />
          </mesh>
          {/* Dark architectural podium cornice ledge */}
          <mesh position={[0, 3.68, 0]} castShadow>
            <boxGeometry args={[12.75, 0.28, 10.15]} />
            <meshStandardMaterial color="#243B5A" roughness={0.5} metalness={0.45} />
          </mesh>
          {/* Glazed podium curtain-wall lobby band */}
          <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[12.52, 2.35, 8.2]} />
            <meshPhysicalMaterial
              color="#3c668a"
              roughness={0.16}
              metalness={0.45}
              clearcoat={0.8}
            />
          </mesh>
          {/* Warm recessed entrance lobby doors */}
          <mesh position={[0, 1.15, 4.94]}>
            <boxGeometry args={[4.4, 2.1, 0.14]} />
            <meshStandardMaterial
              color="#e6c88e"
              emissive="#d9a857"
              emissiveIntensity={0.28}
              roughness={0.28}
            />
          </mesh>
          {/* Dark steel porte-cochere canopy */}
          <mesh position={[0, 2.6, 5.6]} castShadow>
            <boxGeometry args={[6.6, 0.34, 2.2]} />
            <meshStandardMaterial color="#1f2937" roughness={0.42} metalness={0.62} />
          </mesh>
          {[-2.6, 2.6].map((cx) => (
            <mesh key={cx} position={[cx, 1.3, 6.25]} castShadow>
              <cylinderGeometry args={[0.17, 0.19, 2.6, 10]} />
              <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.75} />
            </mesh>
          ))}
          {/* Main navy glass tower shaft with PBR roughness variation */}
          <mesh position={[0, 13.5, -0.3]} castShadow receiveShadow>
            <boxGeometry args={[8.8, 20.4, 7.6]} />
            <meshStandardMaterial
              map={textures.windowGlassBlue}
              roughnessMap={textures.windowGlassBlueRough}
              color="#d6e6f5"
              roughness={0.72}
              metalness={0.52}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Crisp horizontal steel floor-slab belt ledges */}
          {[7.8, 12.6, 17.4, 22.2].map((ly) => (
            <mesh key={ly} position={[0, ly, -0.3]} castShadow>
              <boxGeometry args={[9.18, 0.36, 7.98]} />
              <meshStandardMaterial color="#243B5A" roughness={0.48} metalness={0.55} />
            </mesh>
          ))}
          {/* Dark anodized structural corner piers */}
          {[
            [-4.35, -4.05],
            [4.35, -4.05],
            [-4.35, 3.45],
            [4.35, 3.45],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, 14.2, pz]} castShadow>
              <boxGeometry args={[0.74, 21.8, 0.74]} />
              <meshStandardMaterial color="#1f314a" roughness={0.45} metalness={0.58} />
            </mesh>
          ))}
          {/* Vertical central mullion fins on South facade */}
          {[-2.1, 0, 2.1].map((fx) => (
            <mesh key={fx} position={[fx, 13.5, 3.56]} castShadow>
              <boxGeometry args={[0.22, 20.2, 0.24]} />
              <meshStandardMaterial color="#3b5370" roughness={0.46} metalness={0.6} />
            </mesh>
          ))}
          {/* Stepped executive setback upper tier */}
          <mesh position={[-0.6, 26.2, -0.5]} castShadow receiveShadow>
            <boxGeometry args={[6.6, 5.2, 5.6]} />
            <meshStandardMaterial
              map={textures.windowGlassBlue}
              roughnessMap={textures.windowGlassBlueRough}
              color="#c8ddf0"
              roughness={0.65}
              metalness={0.6}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Executive crown frame with subtle linear exterior light band */}
          <mesh position={[-0.6, 28.95, -0.5]} castShadow>
            <boxGeometry args={[7.2, 0.72, 6.2]} />
            <meshStandardMaterial color="#1c2f4a" roughness={0.38} metalness={0.62} />
          </mesh>
          <mesh position={[-0.6, 28.5, -0.5]}>
            <boxGeometry args={[6.88, 0.16, 5.88]} />
            <meshStandardMaterial
              color="#75AFCB"
              emissive="#4582b5"
              emissiveIntensity={0.65}
            />
          </mesh>
          {/* Helipad deck on east terrace */}
          <mesh position={[3.0, 23.95, -0.3]} castShadow receiveShadow>
            <cylinderGeometry args={[1.9, 1.9, 0.35, 20]} />
            <meshStandardMaterial color="#343B47" roughness={0.86} />
          </mesh>
          <mesh position={[3.0, 24.15, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.15, 1.4, 24]} />
            <meshBasicMaterial color="#d4a02c" />
          </mesh>
          {/* Dark rooftop HVAC unit */}
          <mesh position={[-2.2, 29.75, -0.8]} castShadow>
            <boxGeometry args={[2.1, 0.9, 1.8]} />
            <meshStandardMaterial color="#475569" roughness={0.62} metalness={0.45} />
          </mesh>
          {/* Illuminated steel spire mast */}
          <mesh position={[-1.4, 31.0, -0.6]} castShadow>
            <cylinderGeometry args={[0.1, 0.38, 4.0, 12]} />
            <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.82} />
          </mesh>
          <mesh position={[-1.4, 33.15, -0.6]}>
            <sphereGeometry args={[0.24, 12, 10]} />
            <meshStandardMaterial
              color="#75AFCB"
              emissive="#3b82f6"
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>
      );

    case 'office_meridian':
      return (
        <group>
          {/* Warm architectural stone podium */}
          <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[9.4, 3.0, 11.0]} />
            <meshStandardMaterial color="#8f8980" roughness={0.82} metalness={0.08} />
          </mesh>
          <mesh position={[0, 1.15, 5.54]}>
            <boxGeometry args={[5.2, 2.0, 0.14]} />
            <meshStandardMaterial
              color="#3d617f"
              roughness={0.18}
              metalness={0.45}
            />
          </mesh>
          <mesh position={[0, 2.38, 6.0]} castShadow>
            <boxGeometry args={[5.6, 0.22, 1.0]} />
            <meshStandardMaterial color="#2c3542" roughness={0.48} metalness={0.6} />
          </mesh>
          {/* Main steel-blue glass tower */}
          <mesh position={[0, 10.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.8, 16.0, 9.2]} />
            <meshStandardMaterial
              map={textures.windowGlassBlue}
              roughnessMap={textures.windowGlassBlueRough}
              color="#cbd8e6"
              roughness={0.72}
              metalness={0.46}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Dark bronze corner columns */}
          {[
            [-3.92, -4.62],
            [3.92, -4.62],
            [-3.92, 4.62],
            [3.92, 4.62],
          ].map(([cx, cz], idx) => (
            <mesh key={idx} position={[cx, 10.8, cz]} castShadow>
              <boxGeometry args={[0.48, 16.4, 0.48]} />
              <meshStandardMaterial color="#4a3c31" roughness={0.48} metalness={0.58} />
            </mesh>
          ))}
          {/* Warm bronze horizontal sunshade fins */}
          {[5.5, 8.5, 11.5, 14.5, 17.5].map((fy) => (
            <mesh key={fy} position={[0, fy, 0]} castShadow>
              <boxGeometry args={[8.25, 0.34, 9.65]} />
              <meshStandardMaterial color="#7e6144" roughness={0.48} metalness={0.55} />
            </mesh>
          ))}
          {/* Upper crown setback + rooftop green terrace */}
          <mesh position={[0, 20.1, -1.0]} castShadow receiveShadow>
            <boxGeometry args={[6.2, 2.8, 6.2]} />
            <meshStandardMaterial color="#677280" roughness={0.7} metalness={0.22} />
          </mesh>
          <mesh position={[0, 21.6, -1.0]} castShadow>
            <boxGeometry args={[6.5, 0.32, 6.5]} />
            <meshStandardMaterial color="#243B5A" roughness={0.5} metalness={0.45} />
          </mesh>
          <mesh position={[0, 18.95, 3.0]} receiveShadow>
            <boxGeometry args={[6.8, 0.28, 2.2]} />
            <meshStandardMaterial color="#426B48" roughness={0.92} />
          </mesh>
          {/* Mechanical penthouse */}
          <mesh position={[0, 22.3, -1.0]} castShadow>
            <boxGeometry args={[3.4, 1.2, 3.2]} />
            <meshStandardMaterial color="#3c4654" roughness={0.58} metalness={0.45} />
          </mesh>
        </group>
      );

    case 'office_capital':
      return (
        <group>
          {/* Warm gray concrete base volume */}
          <mesh position={[0, 3.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[9.0, 7.6, 10.2]} />
            <meshStandardMaterial color="#9aa1aa" roughness={0.76} metalness={0.08} />
          </mesh>
          {/* Lower facade window band */}
          <mesh position={[0, 3.8, 0]}>
            <boxGeometry args={[9.12, 4.4, 8.6]} />
            <meshStandardMaterial
              map={textures.windowGlassBlue}
              roughnessMap={textures.windowGlassBlueRough}
              color="#c8d8e6"
              roughness={0.7}
              metalness={0.48}
            />
          </mesh>
          {/* Curtain wall core rising higher */}
          <mesh position={[-0.6, 10.2, -0.4]} castShadow receiveShadow>
            <boxGeometry args={[7.4, 12.8, 8.2]} />
            <meshStandardMaterial
              map={textures.windowGlassBlue}
              roughnessMap={textures.windowGlassBlueRough}
              color="#bed4ea"
              roughness={0.68}
              metalness={0.52}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Floor divider ledges */}
          {[7.6, 11.4, 15.0].map((ly) => (
            <mesh key={ly} position={[-0.6, ly, -0.4]} castShadow>
              <boxGeometry args={[7.76, 0.34, 8.56]} />
              <meshStandardMaterial color="#34465d" roughness={0.5} metalness={0.5} />
            </mesh>
          ))}
          {/* Cylindrical corner glass atrium with dark steel rings */}
          <mesh position={[3.2, 8.2, 3.6]} castShadow receiveShadow>
            <cylinderGeometry args={[1.9, 1.9, 16.4, 20]} />
            <meshPhysicalMaterial
              color="#3a6b8c"
              roughness={0.14}
              metalness={0.52}
              clearcoat={0.85}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {[4.0, 8.0, 12.0, 16.3].map((ry) => (
            <mesh key={ry} position={[3.2, ry, 3.6]}>
              <cylinderGeometry args={[1.98, 1.98, 0.24, 20]} />
              <meshStandardMaterial color="#1f2d40" roughness={0.45} metalness={0.62} />
            </mesh>
          ))}
          {/* Deep navy architectural roof cap */}
          <mesh position={[-0.6, 17.0, -0.4]} castShadow>
            <boxGeometry args={[8.0, 0.85, 8.8]} />
            <meshStandardMaterial color="#243B5A" roughness={0.42} metalness={0.48} />
          </mesh>
          {/* Rooftop HVAC box */}
          <mesh position={[-1.4, 17.85, -1.2]} castShadow>
            <boxGeometry args={[2.8, 0.85, 2.4]} />
            <meshStandardMaterial color="#475569" roughness={0.62} metalness={0.4} />
          </mesh>
          {/* Drop-off entrance awning */}
          <mesh position={[0, 2.15, 5.7]} castShadow>
            <boxGeometry args={[4.8, 0.28, 1.6]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.55} />
          </mesh>
        </group>
      );

    case 'reception_pavilion':
      return (
        <group>
          {/* Elevated stone & timber deck */}
          <mesh position={[0, 0.25, 0]} receiveShadow>
            <boxGeometry args={[8.4, 0.5, 6.8]} />
            <meshStandardMaterial color="#9c7e5e" roughness={0.84} />
          </mesh>
          {/* Glass pavilion volume */}
          <mesh position={[0, 2.35, -0.2]} castShadow receiveShadow>
            <boxGeometry args={[6.8, 3.7, 5.0]} />
            <meshPhysicalMaterial
              color="#4a7c9e"
              roughness={0.16}
              metalness={0.38}
              clearcoat={0.78}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Vertical dark mullions */}
          {[-2.2, 0, 2.2].map((mx) => (
            <mesh key={mx} position={[mx, 2.35, 2.34]}>
              <boxGeometry args={[0.14, 3.65, 0.12]} />
              <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.65} />
            </mesh>
          ))}
          {/* Inner warm stone core wall */}
          <mesh position={[0, 2.35, -0.6]}>
            <boxGeometry args={[4.8, 3.4, 2.8]} />
            <meshStandardMaterial color="#b5a998" roughness={0.78} />
          </mesh>
          {/* Sweeping overhanging modernist roof with rich timber soffit & dark slate fascia */}
          <mesh position={[0, 4.45, 0.2]} castShadow receiveShadow>
            <boxGeometry args={[8.6, 0.42, 6.8]} />
            <meshStandardMaterial color="#8f633a" roughness={0.78} />
          </mesh>
          <mesh position={[0, 4.82, 0.2]} castShadow>
            <boxGeometry args={[8.95, 0.36, 7.15]} />
            <meshStandardMaterial color="#243B5A" roughness={0.48} metalness={0.45} />
          </mesh>
          {/* Dark steel entrance columns */}
          {[-3.4, 0, 3.4].map((cx) => (
            <mesh key={cx} position={[cx, 2.35, 3.0]} castShadow>
              <cylinderGeometry args={[0.13, 0.13, 3.9, 8]} />
              <meshStandardMaterial color="#1f2937" roughness={0.35} metalness={0.7} />
            </mesh>
          ))}
        </group>
      );

    /* =====================================================================
     * B. TECHNOLOGY DISTRICT — Slate Metallic, Crisp Teal-Blue Glass, Geometric Roofs
     * ===================================================================== */
    case 'ai_center':
      return (
        <group>
          {/* Anodized neutral concrete lower lab wing */}
          <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[13.2, 4.4, 10.4]} />
            <meshStandardMaterial color="#8e97a3" roughness={0.62} metalness={0.28} />
          </mesh>
          {/* Glazed ground-floor entrance lobby band */}
          <mesh position={[0, 1.5, 5.24]}>
            <boxGeometry args={[9.2, 2.6, 0.14]} />
            <meshPhysicalMaterial
              color="#3a7994"
              roughness={0.14}
              metalness={0.42}
              clearcoat={0.8}
            />
          </mesh>
          {/* Side glazing ribbon */}
          <mesh position={[6.64, 1.85, 0]}>
            <boxGeometry args={[0.14, 1.9, 6.8]} />
            <meshPhysicalMaterial
              color="#3a7994"
              roughness={0.14}
              metalness={0.42}
              clearcoat={0.8}
            />
          </mesh>
          {/* Warm entrance door inset */}
          <mesh position={[0, 1.2, 5.3]}>
            <boxGeometry args={[2.6, 2.1, 0.1]} />
            <meshStandardMaterial
              color="#9be0ef"
              emissive="#25809e"
              emissiveIntensity={0.35}
              roughness={0.2}
            />
          </mesh>
          {/* Front entrance metallic canopy */}
          <mesh position={[0, 2.95, 5.85]} castShadow>
            <boxGeometry args={[5.4, 0.26, 1.4]} />
            <meshStandardMaterial color="#1f3142" roughness={0.42} metalness={0.6} />
          </mesh>
          {/* Architectural dark steel vertical fins framing lobby */}
          {[-4.8, -2.4, 2.4, 4.8].map((fx) => (
            <mesh key={fx} position={[fx, 2.2, 5.3]} castShadow>
              <boxGeometry args={[0.28, 4.2, 0.36]} />
              <meshStandardMaterial color="#334155" roughness={0.46} metalness={0.55} />
            </mesh>
          ))}
          {/* Sleek slate-teal architectural fascia ribbon */}
          <mesh position={[0, 4.55, 0]}>
            <boxGeometry args={[13.48, 0.42, 10.68]} />
            <meshStandardMaterial
              color="#1c4f63"
              emissive="#0891b2"
              emissiveIntensity={0.25}
              roughness={0.35}
              metalness={0.45}
            />
          </mesh>
          {/* Second lab tier curtain wall */}
          <mesh position={[0, 6.9, -0.3]} castShadow receiveShadow>
            <boxGeometry args={[9.8, 4.4, 8.2]} />
            <meshStandardMaterial
              map={textures.windowGlassTeal}
              roughnessMap={textures.windowGlassTealRough}
              color="#c8e3ea"
              roughness={0.65}
              metalness={0.5}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Dark corner caps on upper lab tier */}
          {[
            [-4.9, -4.4],
            [4.9, -4.4],
            [-4.9, 3.8],
            [4.9, 3.8],
          ].map(([cx, cz], idx) => (
            <mesh key={idx} position={[cx, 6.9, cz]} castShadow>
              <boxGeometry args={[0.42, 4.55, 0.42]} />
              <meshStandardMaterial color="#243447" roughness={0.46} metalness={0.58} />
            </mesh>
          ))}
          {/* Roof metallic collar */}
          <mesh position={[0, 9.35, -0.3]} castShadow>
            <cylinderGeometry args={[3.9, 4.2, 0.75, 24]} />
            <meshStandardMaterial color="#3b4c5e" roughness={0.46} metalness={0.55} />
          </mesh>
          {/* Iconic reflective blue glass observatory dome */}
          <mesh position={[0, 9.7, -0.3]} castShadow>
            <sphereGeometry args={[3.55, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshPhysicalMaterial
              color="#3c8dab"
              roughness={0.14}
              metalness={0.48}
              clearcoat={0.9}
              emissive={isSelected ? accentColor : '#0e4f68'}
              emissiveIntensity={isSelected ? 0.3 : 0.08}
            />
          </mesh>
          {/* Roof solar panels seated cleanly on the outer flat terrace ledges */}
          {[-5.75, 5.75].map((sx) => (
            <mesh key={sx} position={[sx, 4.92, 0.8]} rotation={[-0.2, 0, 0]} castShadow>
              <boxGeometry args={[1.15, 0.14, 3.2]} />
              <meshStandardMaterial color="#182a42" roughness={0.22} metalness={0.72} />
            </mesh>
          ))}
        </group>
      );

    case 'tech_office':
      return (
        <group>
          {/* Dark concrete cantilevered base */}
          <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
            <boxGeometry args={[9.8, 4.0, 11.4]} />
            <meshStandardMaterial color="#7b8591" roughness={0.68} metalness={0.22} />
          </mesh>
          <mesh position={[0, 1.4, 5.74]}>
            <boxGeometry args={[6.4, 2.4, 0.14]} />
            <meshPhysicalMaterial color="#356880" roughness={0.15} metalness={0.42} />
          </mesh>
          {/* Lower teal-blue curtain wall body */}
          <mesh position={[-0.4, 7.6, 0.4]} castShadow receiveShadow>
            <boxGeometry args={[8.4, 7.2, 9.6]} />
            <meshStandardMaterial
              map={textures.windowGlassTeal}
              roughnessMap={textures.windowGlassTealRough}
              color="#c8e1e8"
              roughness={0.68}
              metalness={0.48}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Shifted upper cantilevers */}
          <mesh position={[0.7, 13.8, -0.5]} castShadow receiveShadow>
            <boxGeometry args={[8.6, 5.2, 9.8]} />
            <meshStandardMaterial
              map={textures.windowGlassBlue}
              roughnessMap={textures.windowGlassBlueRough}
              color="#bfd6e6"
              roughness={0.66}
              metalness={0.54}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Dark metallic mid-tier slab collar */}
          <mesh position={[0.2, 11.2, 0]} castShadow>
            <boxGeometry args={[9.1, 0.42, 10.2]} />
            <meshStandardMaterial color="#243547" roughness={0.45} metalness={0.6} />
          </mesh>
          {/* Diagonal steel exoskeleton structural ribs on front */}
          {[-2.2, 0.8, 3.8].map((rx, idx) => (
            <mesh
              key={idx}
              position={[rx, 10.6, 4.98]}
              rotation={[0, 0, idx % 2 === 0 ? 0.28 : -0.28]}
              castShadow
            >
              <boxGeometry args={[0.42, 12.2, 0.48]} />
              <meshStandardMaterial color="#a7b2bd" roughness={0.42} metalness={0.52} />
            </mesh>
          ))}
          {/* Rooftop slate crown & satellite comms dish */}
          <mesh position={[0.7, 16.6, -0.5]} castShadow>
            <boxGeometry args={[9.0, 0.52, 10.2]} />
            <meshStandardMaterial color="#1f3649" roughness={0.42} metalness={0.52} />
          </mesh>
          <mesh position={[2.2, 17.35, -0.4]} castShadow>
            <boxGeometry args={[2.8, 0.9, 2.6]} />
            <meshStandardMaterial color="#475569" roughness={0.6} metalness={0.4} />
          </mesh>
          <group position={[-1.4, 17.6, -1.8]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.14, 0.2, 1.8, 8]} />
              <meshStandardMaterial color="#64748b" roughness={0.35} metalness={0.72} />
            </mesh>
            <mesh position={[0.25, 1.0, 0.15]} rotation={[0.6, 0.4, 0]}>
              <cylinderGeometry args={[0.9, 0.18, 0.4, 16]} />
              <meshStandardMaterial color="#9aa7b4" roughness={0.42} metalness={0.48} />
            </mesh>
          </group>
        </group>
      );

    case 'data_center':
      return (
        <group>
          {/* Industrial ribbed dark-slate metallic main hall */}
          <mesh position={[0, 3.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.8, 7.8, 13.6]} />
            <meshStandardMaterial
              map={textures.metalRibbed}
              color="#c8d0d8"
              roughness={0.52}
              metalness={0.58}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Vertical architectural louvers along West & East sides */}
          {[-5.2, -3.2, -1.2, 0.8, 2.8, 4.8].map((lz) => (
            <group key={lz}>
              <mesh position={[-4.02, 4.0, lz]} castShadow>
                <boxGeometry args={[0.34, 6.6, 0.62]} />
                <meshStandardMaterial color="#273240" roughness={0.48} metalness={0.52} />
              </mesh>
              <mesh position={[4.02, 4.0, lz]} castShadow>
                <boxGeometry args={[0.34, 6.6, 0.62]} />
                <meshStandardMaterial color="#273240" roughness={0.48} metalness={0.52} />
              </mesh>
            </group>
          ))}
          {/* South security access bay & canopy */}
          <mesh position={[0, 1.5, 6.84]}>
            <boxGeometry args={[3.4, 2.6, 0.14]} />
            <meshStandardMaterial color="#1a2430" roughness={0.42} metalness={0.52} />
          </mesh>
          <mesh position={[0, 2.95, 7.25]} castShadow>
            <boxGeometry args={[4.2, 0.24, 1.0]} />
            <meshStandardMaterial color="#1c4f63" roughness={0.42} metalness={0.5} />
          </mesh>
          {/* Subtle cyan perimeter accent light strips */}
          <mesh position={[-3.95, 7.15, 0]}>
            <boxGeometry args={[0.14, 0.28, 12.6]} />
            <meshStandardMaterial
              color="#75AFCB"
              emissive="#0891b2"
              emissiveIntensity={0.62}
            />
          </mesh>
          <mesh position={[3.95, 7.15, 0]}>
            <boxGeometry args={[0.14, 0.28, 12.6]} />
            <meshStandardMaterial
              color="#75AFCB"
              emissive="#0891b2"
              emissiveIntensity={0.62}
            />
          </mesh>
          <mesh position={[0, 7.15, 6.84]}>
            <boxGeometry args={[7.2, 0.28, 0.14]} />
            <meshStandardMaterial
              color="#75AFCB"
              emissive="#0891b2"
              emissiveIntensity={0.62}
            />
          </mesh>
          {/* Dark steel rooftop parapet */}
          <mesh position={[0, 8.05, 0]} castShadow>
            <boxGeometry args={[8.15, 0.58, 13.95]} />
            <meshStandardMaterial color="#2f3b4a" roughness={0.6} metalness={0.45} />
          </mesh>
          {/* Array of rooftop industrial cooling chiller units */}
          {[-4.2, -1.4, 1.4, 4.2].map((cz) => (
            <group key={cz} position={[0, 8.95, cz]}>
              <mesh castShadow>
                <boxGeometry args={[4.4, 1.3, 1.85]} />
                <meshStandardMaterial color="#7e8996" roughness={0.54} metalness={0.42} />
              </mesh>
              {[-1.1, 1.1].map((fx) => (
                <mesh key={fx} position={[fx, 0.72, 0]}>
                  <cylinderGeometry args={[0.58, 0.58, 0.18, 14]} />
                  <meshStandardMaterial color="#18212e" roughness={0.62} metalness={0.5} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      );

    /* =====================================================================
     * C. COMMERCIAL DISTRICT — Warm Stone/Brick, Colorful Retail Storefronts
     * ===================================================================== */
    case 'shopping_mall':
      return (
        <group>
          {/* Warm architectural concrete retail body */}
          <mesh position={[0, 3.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[15.8, 6.6, 12.2]} />
            <meshStandardMaterial
              color="#c3bbae"
              roughness={0.8}
              metalness={0.04}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Upper window band */}
          <mesh position={[0, 5.1, 6.14]}>
            <boxGeometry args={[13.6, 1.5, 0.12]} />
            <meshStandardMaterial
              map={textures.windowWarm}
              roughnessMap={textures.windowWarmRough}
              color="#dce4ec"
              roughness={0.6}
            />
          </mesh>
          {/* Side vertical accent pilasters */}
          {[-7.2, -3.6, 3.6, 7.2].map((px) => (
            <mesh key={px} position={[px, 3.3, 6.18]} castShadow>
              <boxGeometry args={[0.42, 6.6, 0.28]} />
              <meshStandardMaterial color="#7d766b" roughness={0.78} />
            </mesh>
          ))}
          {/* Upper terracotta accent frieze */}
          <mesh position={[0, 6.75, 0]} castShadow>
            <boxGeometry args={[16.2, 0.92, 12.6]} />
            <meshStandardMaterial color="#a65732" roughness={0.7} />
          </mesh>
          {/* Storefront glass band */}
          <mesh position={[0, 1.9, 6.14]}>
            <boxGeometry args={[13.6, 3.0, 0.14]} />
            <meshPhysicalMaterial color="#4a7d9e" roughness={0.14} metalness={0.35} />
          </mesh>
          {/* Warm grand entrance interior glow */}
          <mesh position={[0, 1.55, 6.2]}>
            <boxGeometry args={[4.4, 2.3, 0.08]} />
            <meshStandardMaterial
              color="#f2d299"
              emissive="#d99a3a"
              emissiveIntensity={0.28}
            />
          </mesh>
          {/* Grand entrance marquee */}
          <mesh position={[0, 4.1, 6.8]} castShadow>
            <boxGeometry args={[6.4, 0.85, 1.85]} />
            <meshStandardMaterial color="#b45309" roughness={0.5} />
          </mesh>
          {/* Flanking colorful retail awnings */}
          {[-5.2, 5.2].map((ax, idx) => (
            <mesh key={ax} position={[ax, 3.25, 6.5]} rotation={[0.25, 0, 0]} castShadow>
              <boxGeometry args={[3.4, 0.2, 1.35]} />
              <meshStandardMaterial
                color={idx === 0 ? '#115e59' : '#9f1239'}
                roughness={0.72}
              />
            </mesh>
          ))}
          {/* Curved steel-blue glass atrium skylight barrel vault on roof */}
          <mesh position={[0, 7.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[3.4, 3.4, 11.4, 20, 1, false, 0, Math.PI]} />
            <meshPhysicalMaterial
              color="#4a89a8"
              roughness={0.14}
              metalness={0.42}
              clearcoat={0.85}
            />
          </mesh>
          {/* Dark steel skylight structural arches */}
          {[-5.2, -2.6, 0, 2.6, 5.2].map((sx) => (
            <mesh key={sx} position={[sx, 7.2, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[3.55, 3.55, 0.28, 20, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#2a3441" roughness={0.45} metalness={0.6} />
            </mesh>
          ))}
        </group>
      );

    case 'restaurant_bistro':
      return (
        <group>
          {/* Textured warm brick lower story */}
          <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
            <boxGeometry args={[8.8, 4.0, 8.6]} />
            <meshStandardMaterial
              map={textures.brickTerracotta}
              color="#ffffff"
              roughness={0.88}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Warm stone upper parapet wall */}
          <mesh position={[0, 4.8, -0.4]} castShadow receiveShadow>
            <boxGeometry args={[8.2, 1.8, 7.6]} />
            <meshStandardMaterial color="#c3bbae" roughness={0.8} />
          </mesh>
          <mesh position={[0, 5.72, -0.4]} castShadow>
            <boxGeometry args={[8.45, 0.24, 7.85]} />
            <meshStandardMaterial color="#594d42" roughness={0.78} />
          </mesh>
          {/* Ground floor warm lit storefront windows */}
          <mesh position={[0, 1.8, 4.35]}>
            <boxGeometry args={[6.8, 2.2, 0.14]} />
            <meshStandardMaterial
              color="#e9c882"
              emissive="#c9852e"
              emissiveIntensity={0.28}
              roughness={0.25}
            />
          </mesh>
          {/* Dark window mullions */}
          {[-2.2, 0, 2.2].map((mx) => (
            <mesh key={mx} position={[mx, 1.8, 4.44]}>
              <boxGeometry args={[0.14, 2.24, 0.08]} />
              <meshStandardMaterial color="#2c2623" roughness={0.5} />
            </mesh>
          ))}
          {/* Terracotta awning */}
          <mesh position={[0, 3.25, 4.85]} rotation={[0.3, 0, 0]} castShadow>
            <boxGeometry args={[7.6, 0.22, 1.4]} />
            <meshStandardMaterial color="#b44323" roughness={0.75} />
          </mesh>
          {/* Rooftop dark timber pergola dining terrace */}
          <mesh position={[0, 6.8, -0.4]} castShadow>
            <boxGeometry args={[7.4, 0.2, 6.4]} />
            <meshStandardMaterial color="#6e472b" roughness={0.84} />
          </mesh>
          {[
            [-3.2, -3.1],
            [3.2, -3.1],
            [-3.2, 2.3],
            [3.2, 2.3],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, 6.0, pz]} castShadow>
              <boxGeometry args={[0.24, 1.6, 0.24]} />
              <meshStandardMaterial color="#4f321e" roughness={0.85} />
            </mesh>
          ))}
        </group>
      );

    case 'garden_cafe':
      return (
        <group>
          {/* Outdoor rich cedar patio deck */}
          <mesh position={[0, 0.18, 0.4]} receiveShadow>
            <boxGeometry args={[8.4, 0.36, 8.2]} />
            <meshStandardMaterial color="#967048" roughness={0.86} />
          </mesh>
          {/* Glasshouse cafe body */}
          <mesh position={[0, 1.9, -0.6]} castShadow receiveShadow>
            <boxGeometry args={[6.4, 3.2, 5.2]} />
            <meshPhysicalMaterial
              color="#4f839c"
              roughness={0.18}
              metalness={0.34}
              clearcoat={0.72}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Warm wood framing columns */}
          {[-3.2, 0, 3.2].map((cx) => (
            <mesh key={cx} position={[cx, 1.9, 2.02]} castShadow>
              <boxGeometry args={[0.26, 3.3, 0.26]} />
              <meshStandardMaterial color="#573820" roughness={0.82} />
            </mesh>
          ))}
          {/* Deep slate pitched gable roof */}
          <mesh
            position={[0, 4.35, -0.6]}
            rotation={[0, Math.PI / 4, 0]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.05, 5.3, 2.3, 4]} />
            <meshStandardMaterial color="#35433c" roughness={0.76} />
          </mesh>
          {/* Two cozy outdoor café umbrellas */}
          {[-2.1, 2.1].map((ux, idx) => (
            <group key={ux} position={[ux, 0.36, 3.05]}>
              <mesh position={[0, 0.9, 0]} castShadow>
                <cylinderGeometry args={[0.06, 0.06, 1.8, 8]} />
                <meshStandardMaterial color="#334155" roughness={0.5} />
              </mesh>
              <mesh position={[0, 1.75, 0]} castShadow>
                <coneGeometry args={[1.25, 0.55, 8]} />
                <meshStandardMaterial
                  color={idx === 0 ? '#c2711b' : '#b8ad99'}
                  roughness={0.84}
                />
              </mesh>
            </group>
          ))}
        </group>
      );

    /* =====================================================================
     * D. RESIDENTIAL DISTRICT — Warm Architectural Concrete, Balconies & Green Crowns
     * ===================================================================== */
    case 'apt_green':
      return (
        <group>
          {/* Stone lobby base */}
          <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[9.8, 2.6, 9.8]} />
            <meshStandardMaterial color="#8d8a82" roughness={0.82} />
          </mesh>
          <mesh position={[0, 1.2, 4.94]}>
            <boxGeometry args={[4.4, 2.0, 0.14]} />
            <meshStandardMaterial
              color="#e6cc98"
              emissive="#c79540"
              emissiveIntensity={0.22}
            />
          </mesh>
          {/* Main warm concrete & blue-gray window apartment mass */}
          <mesh position={[0, 9.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[8.6, 14.6, 8.4]} />
            <meshStandardMaterial
              map={textures.windowWarm}
              roughnessMap={textures.windowWarmRough}
              color="#e2dcd0"
              roughness={0.78}
              metalness={0.12}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Corner concrete pilasters */}
          {[
            [-4.32, -4.22],
            [4.32, -4.22],
            [-4.32, 4.22],
            [4.32, 4.22],
          ].map(([cx, cz], idx) => (
            <mesh key={idx} position={[cx, 9.8, cz]} castShadow>
              <boxGeometry args={[0.45, 14.8, 0.45]} />
              <meshStandardMaterial color="#8c887f" roughness={0.8} />
            </mesh>
          ))}
          {/* Projecting green planter balconies with dark metal railings */}
          {[4.8, 7.6, 10.4, 13.2, 16.0].map((by, idx) => (
            <group key={by} position={[0, by, 4.5]}>
              <mesh castShadow>
                <boxGeometry args={[idx % 2 === 0 ? 7.8 : 5.4, 0.34, 1.0]} />
                <meshStandardMaterial color="#a39d92" roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.42, 0.44]}>
                <boxGeometry args={[idx % 2 === 0 ? 7.8 : 5.4, 0.5, 0.08]} />
                <meshStandardMaterial color="#2f3942" roughness={0.45} metalness={0.6} />
              </mesh>
              <mesh position={[idx % 2 === 0 ? -2.2 : 1.4, 0.4, 0.16]}>
                <boxGeometry args={[2.2, 0.5, 0.5]} />
                <meshStandardMaterial color="#426B48" roughness={0.92} />
              </mesh>
            </group>
          ))}
          {/* Rooftop forest-green parapet & timber pergola crown */}
          <mesh position={[0, 17.5, 0]} castShadow>
            <boxGeometry args={[9.0, 0.75, 8.8]} />
            <meshStandardMaterial color="#385c42" roughness={0.8} />
          </mesh>
          <mesh position={[0, 18.6, -1.0]} castShadow>
            <boxGeometry args={[5.6, 0.24, 4.6]} />
            <meshStandardMaterial color="#7d5634" roughness={0.82} />
          </mesh>
        </group>
      );

    case 'apt_sunny':
      return (
        <group>
          {/* L-shaped stepped residential wings */}
          <mesh position={[-1.0, 6.2, -0.8]} castShadow receiveShadow>
            <boxGeometry args={[7.4, 12.4, 7.4]} />
            <meshStandardMaterial
              map={textures.windowWarm}
              roughnessMap={textures.windowWarmRough}
              color="#d9cbb6"
              roughness={0.78}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          <mesh position={[2.4, 4.2, 2.0]} castShadow receiveShadow>
            <boxGeometry args={[4.8, 8.4, 5.4]} />
            <meshStandardMaterial
              map={textures.windowWarm}
              roughnessMap={textures.windowWarmRough}
              color="#cebea6"
              roughness={0.8}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Floor horizontal band accents */}
          {[4.2, 7.4, 10.6].map((fy) => (
            <mesh key={fy} position={[-1.0, fy, -0.8]}>
              <boxGeometry args={[7.64, 0.26, 7.64]} />
              <meshStandardMaterial color="#9c8a73" roughness={0.8} />
            </mesh>
          ))}
          {/* Rich terracotta roof caps */}
          <mesh position={[-1.0, 12.8, -0.8]} castShadow>
            <boxGeometry args={[7.95, 0.78, 7.95]} />
            <meshStandardMaterial color="#9c4f31" roughness={0.76} />
          </mesh>
          <mesh position={[2.4, 8.75, 2.0]} castShadow>
            <boxGeometry args={[5.25, 0.7, 5.85]} />
            <meshStandardMaterial color="#9c4f31" roughness={0.76} />
          </mesh>
          {/* Terrace garden on lower wing roof */}
          <mesh position={[2.4, 9.15, 2.0]} receiveShadow>
            <boxGeometry args={[4.2, 0.22, 4.8]} />
            <meshStandardMaterial color="#4a7542" roughness={0.94} />
          </mesh>
          {/* Upper penthouse turret */}
          <mesh position={[-1.2, 14.0, -1.0]} castShadow>
            <boxGeometry args={[4.2, 1.8, 4.0]} />
            <meshStandardMaterial color="#a79e90" roughness={0.78} />
          </mesh>
        </group>
      );

    case 'apt_lake':
      return (
        <group>
          {/* Scandinavian-style residential tower */}
          <mesh position={[0, 7.0, 0]} castShadow receiveShadow>
            <boxGeometry args={[8.8, 14.0, 9.8]} />
            <meshStandardMaterial
              map={textures.windowWarm}
              roughnessMap={textures.windowWarmRough}
              color="#c8d2d6"
              roughness={0.74}
              metalness={0.14}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Warm vertical timber cladding panels */}
          <mesh position={[-4.45, 7.0, 0]} castShadow>
            <boxGeometry args={[0.36, 13.6, 4.2]} />
            <meshStandardMaterial color="#8f613b" roughness={0.8} />
          </mesh>
          <mesh position={[4.45, 7.0, 0]} castShadow>
            <boxGeometry args={[0.36, 13.6, 4.2]} />
            <meshStandardMaterial color="#8f613b" roughness={0.8} />
          </mesh>
          {/* Projecting dark cornice band beneath roof */}
          <mesh position={[0, 14.1, 0]} castShadow>
            <boxGeometry args={[9.2, 0.38, 10.2]} />
            <meshStandardMaterial color="#2c3e38" roughness={0.62} />
          </mesh>
          {/* Gabled dark zinc penthouse crown */}
          <mesh position={[0, 15.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <cylinderGeometry args={[0.08, 6.9, 3.0, 4]} />
            <meshStandardMaterial color="#2e403a" roughness={0.65} metalness={0.28} />
          </mesh>
          {/* Ground entrance awning & glazed lobby */}
          <mesh position={[0, 1.35, 4.94]}>
            <boxGeometry args={[3.8, 2.2, 0.14]} />
            <meshPhysicalMaterial color="#4a7b8c" roughness={0.2} metalness={0.3} />
          </mesh>
          <mesh position={[0, 2.5, 5.45]} castShadow>
            <boxGeometry args={[4.4, 0.28, 1.4]} />
            <meshStandardMaterial color="#1f5945" roughness={0.62} />
          </mesh>
        </group>
      );

    case 'clubhouse':
      return (
        <group>
          {/* Stone plinth */}
          <mesh position={[0, 0.35, 0]} receiveShadow>
            <boxGeometry args={[8.2, 0.7, 7.6]} />
            <meshStandardMaterial color="#968f84" roughness={0.86} />
          </mesh>
          {/* Main warm concrete amenity hall */}
          <mesh position={[0, 2.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.2, 3.7, 6.4]} />
            <meshStandardMaterial
              color="#c3bbae"
              roughness={0.78}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Large glazing on front */}
          <mesh position={[0, 2.3, 3.24]}>
            <boxGeometry args={[5.2, 2.4, 0.14]} />
            <meshPhysicalMaterial color="#457b94" roughness={0.18} metalness={0.32} />
          </mesh>
          {/* Deep emerald overhanging pitched roof */}
          <mesh position={[0, 5.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <cylinderGeometry args={[0.1, 6.2, 2.3, 4]} />
            <meshStandardMaterial color="#244f45" roughness={0.72} />
          </mesh>
        </group>
      );

    /* =====================================================================
     * E. RECREATION DISTRICT — Natural Timber, Stone & Deep Park Greens
     * ===================================================================== */
    case 'park_pavilion':
      return (
        <group>
          {/* Stepped octagonal stone deck */}
          <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[3.4, 3.65, 0.5, 8]} />
            <meshStandardMaterial color="#969084" roughness={0.86} />
          </mesh>
          {/* 8 Cedar support columns */}
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i / 8) * Math.PI * 2;
            const r = 2.6;
            return (
              <mesh
                key={i}
                position={[Math.cos(angle) * r, 1.9, Math.sin(angle) * r]}
                castShadow
              >
                <cylinderGeometry args={[0.14, 0.16, 2.9, 8]} />
                <meshStandardMaterial color="#6e4526" roughness={0.8} />
              </mesh>
            );
          })}
          {/* Lower wooden railing */}
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[2.65, 2.65, 0.5, 8, 1, true]} />
            <meshStandardMaterial color="#875c38" roughness={0.84} side={2} />
          </mesh>
          {/* Tiered deep-green octagonal pavilion roof */}
          <mesh position={[0, 3.9, 0]} castShadow receiveShadow>
            <coneGeometry args={[4.1, 1.75, 8]} />
            <meshStandardMaterial
              color="#2c543c"
              roughness={0.72}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          <mesh position={[0, 5.05, 0]} castShadow>
            <coneGeometry args={[1.6, 1.0, 8]} />
            <meshStandardMaterial color="#203d2c" roughness={0.72} />
          </mesh>
          {/* Aged brass finial tip */}
          <mesh position={[0, 5.7, 0]}>
            <sphereGeometry args={[0.24, 10, 8]} />
            <meshStandardMaterial color="#b38840" roughness={0.34} metalness={0.68} />
          </mesh>
        </group>
      );

    case 'sports_center':
      return (
        <group>
          {/* Neutral slate-concrete architectural sports hall walls */}
          <mesh position={[0, 2.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[9.2, 4.3, 6.8]} />
            <meshStandardMaterial
              color="#a7adb5"
              roughness={0.76}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Accent deep green architectural ribbon */}
          <mesh position={[0, 3.9, 0]}>
            <boxGeometry args={[9.45, 0.58, 7.05]} />
            <meshStandardMaterial color="#2f6642" roughness={0.58} />
          </mesh>
          {/* Sweeping steel-blue curved barrel roof */}
          <mesh position={[0, 4.3, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[2.9, 2.9, 9.6, 18, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#3b5e7c" roughness={0.44} metalness={0.38} />
          </mesh>
          {/* Structural steel roof ribs */}
          {[-3.2, 0, 3.2].map((rx) => (
            <mesh key={rx} position={[rx, 4.3, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[3.02, 3.02, 0.22, 18, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#243547" roughness={0.46} metalness={0.55} />
            </mesh>
          ))}
          {/* Glass entrance facade */}
          <mesh position={[0, 1.5, 3.45]}>
            <boxGeometry args={[4.4, 2.4, 0.14]} />
            <meshPhysicalMaterial color="#457f9e" roughness={0.16} metalness={0.32} />
          </mesh>
          {/* Entrance awning */}
          <mesh position={[0, 2.95, 3.95]} castShadow>
            <boxGeometry args={[4.8, 0.24, 1.2]} />
            <meshStandardMaterial color="#1f2937" roughness={0.5} metalness={0.5} />
          </mesh>
        </group>
      );

    /* =====================================================================
     * AUTO SHOWROOM — Modern Glass Dealership with Visible Cars & LED Sign
     * ===================================================================== */
    case 'auto_dealership':
      return (
        <group>
          {/* Interior polished terrazzo floor visible through glass */}
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <boxGeometry args={[15.4, 0.16, 6.2]} />
            <meshStandardMaterial color="#273242" roughness={0.28} metalness={0.22} />
          </mesh>

          {/* Back solid architectural feature wall (south side facing restaurant) */}
          <mesh position={[0, 2.35, 3.1]} castShadow receiveShadow>
            <boxGeometry args={[15.6, 4.7, 0.36]} />
            <meshStandardMaterial
              color="#1e293b"
              roughness={0.52}
              metalness={0.3}
              emissive={emissiveTint}
              emissiveIntensity={emissiveStrength}
            />
          </mesh>
          {/* Side accent stone wing on West end */}
          <mesh position={[-7.65, 2.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 4.7, 6.45]} />
            <meshStandardMaterial color="#334155" roughness={0.55} metalness={0.25} />
          </mesh>
          {/* East side wall with showroom glass window */}
          <mesh position={[7.65, 2.35, 1.8]} castShadow>
            <boxGeometry args={[0.38, 4.7, 2.8]} />
            <meshStandardMaterial color="#334155" roughness={0.52} />
          </mesh>

          {/* 3 clearly visible display vehicles inside behind the glass windows */}
          <group position={[-4.5, 0.16, 0.1]} rotation={[0, 0.35, 0]} scale={[0.92, 0.92, 0.92]}>
            <VehicleModel3D category="sport" color="#dc2626" headlightsOn castShadow={false} />
          </group>
          <group position={[0, 0.16, 0.25]} rotation={[0, 0.05, 0]} scale={[0.92, 0.92, 0.92]}>
            <VehicleModel3D category="luxury" color="#f59e0b" headlightsOn castShadow={false} />
          </group>
          <group position={[4.5, 0.16, 0.1]} rotation={[0, -0.35, 0]} scale={[0.92, 0.92, 0.92]}>
            <VehicleModel3D category="ev" color="#0ea5e9" headlightsOn castShadow={false} />
          </group>

          {/* Interior warm ceiling lighting strip */}
          <mesh position={[0, 4.45, 0]}>
            <boxGeometry args={[12.8, 0.12, 1.8]} />
            <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={1.1} />
          </mesh>

          {/* Transparent glass curtain wall facing North boulevard (Z = -3.1) */}
          <mesh position={[-4.4, 2.25, -3.1]}>
            <boxGeometry args={[6.4, 4.3, 0.12]} />
            <meshPhysicalMaterial
              color="#7dd3fc"
              transparent
              opacity={0.28}
              roughness={0.08}
              metalness={0.45}
              clearcoat={0.9}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[4.4, 2.25, -3.1]}>
            <boxGeometry args={[6.4, 4.3, 0.12]} />
            <meshPhysicalMaterial
              color="#7dd3fc"
              transparent
              opacity={0.28}
              roughness={0.08}
              metalness={0.45}
              clearcoat={0.9}
              depthWrite={false}
            />
          </mesh>
          {/* East glass corner */}
          <mesh position={[7.65, 2.25, -1.35]}>
            <boxGeometry args={[0.12, 4.3, 3.55]} />
            <meshPhysicalMaterial
              color="#7dd3fc"
              transparent
              opacity={0.28}
              roughness={0.08}
              metalness={0.45}
              depthWrite={false}
            />
          </mesh>

          {/* Dark steel vertical window mullions */}
          {[-7.55, -4.6, -1.45, 1.45, 4.6, 7.55].map((mx) => (
            <mesh key={mx} position={[mx, 2.35, -3.12]} castShadow>
              <boxGeometry args={[0.18, 4.7, 0.24]} />
              <meshStandardMaterial color="#0f172a" roughness={0.38} metalness={0.75} />
            </mesh>
          ))}

          {/* Sliding glass customer entrance portal */}
          <mesh position={[0, 1.65, -3.16]}>
            <boxGeometry args={[2.75, 3.1, 0.16]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#38bdf8"
              emissiveIntensity={0.22}
              transparent
              opacity={0.55}
              roughness={0.12}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 3.3, -3.38]} castShadow>
            <boxGeometry args={[4.4, 0.24, 1.0]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.32} metalness={0.55} />
          </mesh>

          {/* Cantilevered architectural roof slab + LED sky-blue fascia ribbon */}
          <mesh position={[0, 4.85, -0.3]} castShadow receiveShadow>
            <boxGeometry args={[16.6, 0.45, 7.4]} />
            <meshStandardMaterial color="#1e293b" roughness={0.42} metalness={0.58} />
          </mesh>
          <mesh position={[0, 4.66, -4.02]}>
            <boxGeometry args={[16.5, 0.14, 0.1]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.2} />
          </mesh>

          {/* Bold Rooftop AUTO SHOWROOM sign (visible both North & South!) */}
          <group position={[0, 5.85, -1.8]}>
            <mesh castShadow>
              <boxGeometry args={[10.4, 1.75, 0.36]} />
              <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.62} />
            </mesh>
            {showroomSignTex && (
              <>
                <mesh position={[0, 0, -0.19]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[10.0, 1.5]} />
                  <meshBasicMaterial map={showroomSignTex} />
                </mesh>
                <mesh position={[0, 0, 0.19]}>
                  <planeGeometry args={[10.0, 1.5]} />
                  <meshBasicMaterial map={showroomSignTex} />
                </mesh>
              </>
            )}
          </group>
        </group>
      );
  }
}
