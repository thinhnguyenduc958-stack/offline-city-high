import { useEffect, useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { VehicleCategory } from '../types/gameTypes';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface BoxPart {
  min: Vec3;
  max: Vec3;
  color: string;
}

function shadeHex(hex: string, factor: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

function makeBox(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, color: string): BoxPart {
  return {
    min: { x: cx - sx / 2, y: cy - sy / 2, z: cz - sz / 2 },
    max: { x: cx + sx / 2, y: cy + sy / 2, z: cz + sz / 2 },
    color,
  };
}

function buildVehicleBoxes(category: VehicleCategory, color: string): BoxPart[] {
  const isSuv = category === 'suv';
  const isSport = category === 'sport';
  const isLuxury = category === 'luxury';
  const isEv = category === 'ev';

  const len = isLuxury ? 4.35 : isSuv ? 4.15 : isSport ? 4.0 : isEv ? 3.7 : 4.05;
  const w = isSport ? 1.94 : isSuv ? 1.92 : isLuxury ? 1.9 : 1.82;
  const h = isSuv ? 0.72 : isSport ? 0.48 : isLuxury ? 0.62 : 0.58;
  const wr = isSuv ? 0.39 : isSport ? 0.33 : 0.34;
  const cy = wr + h * 0.44;
  const cw = w - 0.24;
  const ch = isSuv ? 0.6 : isSport ? 0.4 : isLuxury ? 0.5 : 0.48;
  const cl = isSuv ? 2.55 : isSport ? 1.72 : isLuxury ? 2.28 : 2.05;
  const cz = isSuv ? 0.28 : isSport ? 0.22 : 0.14;
  const cabY = cy + h * 0.48 + ch * 0.46;
  const wx = w * 0.5 + 0.04;
  const fz = -len * 0.31;
  const rz = len * 0.31;
  const rim = isLuxury ? '#fbbf24' : '#cbd5e1';

  const parts: BoxPart[] = [
    // Skirt
    makeBox(0, wr * 0.65, 0, w * 0.94, 0.14, len * 0.94, '#0f172a'),
    // Main chassis
    makeBox(0, cy, 0, w, h, len, color),
    // Cabin glass
    makeBox(0, cabY, cz, cw, ch, cl, '#1e3a5f'),
    // Roof cap
    makeBox(0, cabY + ch * 0.5 + 0.04, cz + 0.04, cw * 0.94, 0.09, cl * 0.9, isLuxury ? '#111827' : color),
    // Headlights
    makeBox(-w * 0.34, cy + 0.06, -len * 0.5 - 0.02, 0.38, 0.14, 0.06, '#fef08a'),
    makeBox(w * 0.34, cy + 0.06, -len * 0.5 - 0.02, 0.38, 0.14, 0.06, '#fef08a'),
    // Taillights
    makeBox(-w * 0.34, cy + 0.07, len * 0.5 + 0.02, 0.42, 0.13, 0.06, '#ef4444'),
    makeBox(w * 0.34, cy + 0.07, len * 0.5 + 0.02, 0.42, 0.13, 0.06, '#ef4444'),
    // Wheels + alloy hubs
    makeBox(-wx, wr, fz, 0.24, wr * 1.9, wr * 1.9, '#18181b'),
    makeBox(wx, wr, fz, 0.24, wr * 1.9, wr * 1.9, '#18181b'),
    makeBox(-wx, wr, rz, 0.24, wr * 1.9, wr * 1.9, '#18181b'),
    makeBox(wx, wr, rz, 0.24, wr * 1.9, wr * 1.9, '#18181b'),
    makeBox(-wx - 0.09, wr, fz, 0.04, wr * 1.15, wr * 1.15, rim),
    makeBox(wx + 0.09, wr, fz, 0.04, wr * 1.15, wr * 1.15, rim),
    makeBox(-wx - 0.09, wr, rz, 0.04, wr * 1.15, wr * 1.15, rim),
    makeBox(wx + 0.09, wr, rz, 0.04, wr * 1.15, wr * 1.15, rim),
  ];

  if (isSport) {
    parts.push(
      makeBox(-0.62, cy + h * 0.68, len * 0.42, 0.08, 0.26, 0.12, '#0f172a'),
      makeBox(0.62, cy + h * 0.68, len * 0.42, 0.08, 0.26, 0.12, '#0f172a'),
      makeBox(0, cy + h * 0.84, len * 0.42, 1.66, 0.06, 0.34, '#0f172a'),
    );
  }
  if (isSuv) {
    parts.push(
      makeBox(-cw * 0.38, cabY + ch * 0.5 + 0.13, cz + 0.06, 0.08, 0.08, cl * 0.72, '#cbd5e1'),
      makeBox(cw * 0.38, cabY + ch * 0.5 + 0.13, cz + 0.06, 0.08, 0.08, cl * 0.72, '#cbd5e1'),
    );
  }
  if (isLuxury) {
    parts.push(makeBox(0, cy, -len * 0.5 - 0.03, 0.86, h * 0.56, 0.06, '#e2e8f0'));
  }
  if (isEv) {
    parts.push(makeBox(0, cy + 0.05, -len * 0.5 - 0.03, w * 0.78, 0.07, 0.06, '#38bdf8'));
  }

  return parts;
}

const FACE_DEFS: Array<{ verts: (b: BoxPart) => Vec3[]; normal: Vec3; shade: number }> = [
  {
    verts: (b) => [
      { x: b.min.x, y: b.max.y, z: b.min.z },
      { x: b.max.x, y: b.max.y, z: b.min.z },
      { x: b.max.x, y: b.max.y, z: b.max.z },
      { x: b.min.x, y: b.max.y, z: b.max.z },
    ],
    normal: { x: 0, y: 1, z: 0 },
    shade: 1.15,
  },
  {
    verts: (b) => [
      { x: b.min.x, y: b.min.y, z: b.max.z },
      { x: b.max.x, y: b.min.y, z: b.max.z },
      { x: b.max.x, y: b.min.y, z: b.min.z },
      { x: b.min.x, y: b.min.y, z: b.min.z },
    ],
    normal: { x: 0, y: -1, z: 0 },
    shade: 0.45,
  },
  {
    verts: (b) => [
      { x: b.min.x, y: b.min.y, z: b.min.z },
      { x: b.max.x, y: b.min.y, z: b.min.z },
      { x: b.max.x, y: b.max.y, z: b.min.z },
      { x: b.min.x, y: b.max.y, z: b.min.z },
    ],
    normal: { x: 0, y: 0, z: -1 },
    shade: 0.94,
  },
  {
    verts: (b) => [
      { x: b.max.x, y: b.min.y, z: b.max.z },
      { x: b.min.x, y: b.min.y, z: b.max.z },
      { x: b.min.x, y: b.max.y, z: b.max.z },
      { x: b.max.x, y: b.max.y, z: b.max.z },
    ],
    normal: { x: 0, y: 0, z: 1 },
    shade: 0.72,
  },
  {
    verts: (b) => [
      { x: b.min.x, y: b.min.y, z: b.max.z },
      { x: b.min.x, y: b.min.y, z: b.min.z },
      { x: b.min.x, y: b.max.y, z: b.min.z },
      { x: b.min.x, y: b.max.y, z: b.max.z },
    ],
    normal: { x: -1, y: 0, z: 0 },
    shade: 0.86,
  },
  {
    verts: (b) => [
      { x: b.max.x, y: b.min.y, z: b.min.z },
      { x: b.max.x, y: b.min.y, z: b.max.z },
      { x: b.max.x, y: b.max.y, z: b.max.z },
      { x: b.max.x, y: b.max.y, z: b.min.z },
    ],
    normal: { x: 1, y: 0, z: 0 },
    shade: 0.68,
  },
];

/**
 * Interactive 3D vehicle turntable preview (drag to rotate 360°, wheel/buttons to zoom).
 * Uses zero extra WebGL contexts so it stays fast and reliable across all GPUs.
 */
export function VehiclePreview3D({
  category,
  color,
  width = 360,
  height = 240,
}: {
  category: VehicleCategory;
  color: string;
  width?: number;
  height?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [yaw, setYaw] = useState(0.68);
  const [pitch, setPitch] = useState(0.25);
  const [zoom, setZoom] = useState(1.0);
  const [autoSpin, setAutoSpin] = useState(true);
  const draggingRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!autoSpin) return;
    const id = window.setInterval(() => {
      setYaw((prev) => prev + 0.025);
    }, 50);
    return () => window.clearInterval(id);
  }, [autoSpin]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Showroom studio background gradient
    const bg = ctx.createRadialGradient(width / 2, height * 0.48, 20, width / 2, height * 0.5, width * 0.68);
    bg.addColorStop(0, '#1e2f46');
    bg.addColorStop(0.65, '#0f172a');
    bg.addColorStop(1, '#090e1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const camDist = 7.4 / zoom;
    const fov = 340;
    const targetY = 0.72;

    const project = (v: Vec3) => {
      const rx = v.x * cosY - v.z * sinY;
      const rz = v.x * sinY + v.z * cosY;
      const dy = v.y - targetY;
      // Camera elevated above origin (+pitch) looking slightly downward toward (0, targetY, 0)
      const py = dy * cosP + rz * sinP;
      const pz = -dy * sinP + rz * cosP + camDist;
      const scale = fov / Math.max(0.8, pz);
      return { x: width / 2 + rx * scale, y: height / 2 - py * scale + 6, z: pz };
    };

    // Illuminated circular showroom turntable
    ctx.save();
    ctx.beginPath();
    const ringPts = 40;
    for (let i = 0; i <= ringPts; i++) {
      const a = (i / ringPts) * Math.PI * 2;
      const p = project({ x: Math.cos(a) * 2.9, y: 0, z: Math.sin(a) * 2.9 });
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    const padGrad = ctx.createRadialGradient(width / 2, height * 0.56, 8, width / 2, height * 0.56, width * 0.36);
    padGrad.addColorStop(0, '#2a3a4f');
    padGrad.addColorStop(1, '#131d2d');
    ctx.fillStyle = padGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(56,189,248,0.75)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // Soft grounded shadow ellipse beneath chassis
    ctx.save();
    ctx.beginPath();
    const shadowPts = 28;
    for (let i = 0; i <= shadowPts; i++) {
      const a = (i / shadowPts) * Math.PI * 2;
      const p = project({ x: Math.cos(a) * 1.15, y: 0.01, z: Math.sin(a) * 2.25 });
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.fillStyle = 'rgba(2,6,23,0.58)';
    ctx.fill();
    ctx.restore();

    // Build and painter-sort all 3D faces
    const boxes = buildVehicleBoxes(category, color);
    const faces: Array<{ pts: Array<{ x: number; y: number }>; depth: number; fill: string }> = [];

    for (const b of boxes) {
      for (const f of FACE_DEFS) {
        // Rotate face normal with matching elevated-camera transform
        const nrx = f.normal.x * cosY - f.normal.z * sinY;
        const nrz = f.normal.x * sinY + f.normal.z * cosY;
        const nry = f.normal.y * cosP + nrz * sinP;
        const npz = -f.normal.y * sinP + nrz * cosP;
        // Backface cull relative to camera sitting on -Z side looking +Z
        if (npz >= 0.06) continue;

        const pts = f.verts(b).map(project);
        const depth = pts.reduce((acc, p) => acc + p.z, 0) / pts.length;
        const light = Math.max(0.48, Math.min(1.24, f.shade * (0.86 + Math.max(0, nry * 0.24 - nrx * 0.12))));
        faces.push({ pts, depth, fill: shadeHex(b.color, light) });
      }
    }

    faces.sort((a, b) => b.depth - a.depth);
    for (const face of faces) {
      ctx.beginPath();
      ctx.moveTo(face.pts[0].x, face.pts[0].y);
      for (let i = 1; i < face.pts.length; i++) ctx.lineTo(face.pts[i].x, face.pts[i].y);
      ctx.closePath();
      ctx.fillStyle = face.fill;
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.22)';
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }
  }, [category, color, yaw, pitch, zoom, width, height]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-sky-400/25 bg-slate-950 select-none">
      <canvas
        ref={canvasRef}
        data-testid="vehicle-preview-canvas"
        style={{ width, height }}
        className="block max-w-full cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          setAutoSpin(false);
          draggingRef.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          const dx = e.clientX - draggingRef.current.x;
          const dy = e.clientY - draggingRef.current.y;
          draggingRef.current = { x: e.clientX, y: e.clientY };
          setYaw((p) => p + dx * 0.014);
          setPitch((p) => Math.max(0.08, Math.min(0.85, p + dy * 0.009)));
        }}
        onPointerUp={() => {
          draggingRef.current = null;
        }}
        onPointerLeave={() => {
          draggingRef.current = null;
        }}
        onWheel={(e) => {
          e.preventDefault();
          setZoom((z) => Math.max(0.7, Math.min(1.55, z - e.deltaY * 0.0012)));
        }}
      />
      <div className="absolute bottom-2 left-2 rounded bg-slate-950/80 px-2 py-0.5 text-[10px] text-slate-300">
        Kéo để xoay 360° · Cuộn để phóng to
      </div>
      <div className="absolute right-2 top-2 flex items-center gap-1">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.55, z + 0.15))}
          title="Phóng to"
          className="cursor-pointer rounded-lg bg-slate-950/80 p-1.5 text-slate-200 hover:bg-slate-800"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.7, z - 0.15))}
          title="Thu nhỏ"
          className="cursor-pointer rounded-lg bg-slate-950/80 p-1.5 text-slate-200 hover:bg-slate-800"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setYaw(0.68);
            setPitch(0.25);
            setZoom(1.0);
            setAutoSpin(true);
          }}
          title="Đặt lại góc nhìn"
          className="cursor-pointer rounded-lg bg-slate-950/80 p-1.5 text-slate-200 hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
