import * as THREE from 'three';

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface CityTextures {
  grassMap: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  concreteMap: THREE.CanvasTexture;
  windowGlassBlue: THREE.CanvasTexture;
  windowGlassBlueRough: THREE.CanvasTexture;
  windowGlassTeal: THREE.CanvasTexture;
  windowGlassTealRough: THREE.CanvasTexture;
  windowWarm: THREE.CanvasTexture;
  windowWarmRough: THREE.CanvasTexture;
  brickTerracotta: THREE.CanvasTexture;
  metalRibbed: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeGrassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = createSeededRandom(42);

  // Mature architectural meadow palette (#628D58 base + #426B48 depth)
  ctx.fillStyle = '#628D58';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 480; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 4 + rand() * 14;
    const tone = rand();
    ctx.fillStyle =
      tone < 0.35
        ? 'rgba(66, 107, 72, 0.34)'
        : tone < 0.7
          ? 'rgba(114, 156, 98, 0.22)'
          : 'rgba(54, 88, 56, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 1100; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(200,220,170,0.08)' : 'rgba(28,48,24,0.16)';
    ctx.fillRect(x, y, 2, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}

function makeAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = createSeededRandom(108);

  // Mature deep asphalt (#343B47)
  ctx.fillStyle = '#343B47';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2800; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const shade = 40 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 14})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle tire-wear longitudinal tone
  ctx.fillStyle = 'rgba(20, 24, 30, 0.14)';
  ctx.fillRect(46, 0, 24, 256);
  ctx.fillRect(184, 0, 24, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function makeConcreteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = createSeededRandom(215);

  ctx.fillStyle = '#A7ADB5';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle architectural stone paver grid with recessed seams
  ctx.strokeStyle = 'rgba(55,65,78,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  // Slight per-tile tone variation for crisp depth
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const shade = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(40,48,60,0.08)';
      ctx.fillStyle = shade;
      ctx.fillRect(c * 64 + 1, r * 64 + 1, 62, 62);
    }
  }

  for (let i = 0; i < 900; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(45,52,62,0.12)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeCurtainWallPair(
  frameHex: string,
  spandrelHex: string,
  glassDarkHex: string,
  glassMidHex: string,
  glassHighlightHex: string,
  warmOfficeHex: string,
  cols: number,
  rows: number,
  seed: number,
): { map: THREE.CanvasTexture; rough: THREE.CanvasTexture } {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 256;
  roughCanvas.height = 256;
  const rctx = roughCanvas.getContext('2d')!;

  const rand = createSeededRandom(seed);

  // Matte dark metallic mullion frames & spandrel base
  ctx.fillStyle = frameHex;
  ctx.fillRect(0, 0, 256, 256);

  // Matte frame roughness (light gray = high roughness ~0.72)
  rctx.fillStyle = '#b8b8b8';
  rctx.fillRect(0, 0, 256, 256);

  const cellW = 256 / cols;
  const cellH = 256 / rows;
  const padX = Math.max(2, cellW * 0.12);
  const spandrelH = Math.max(5, cellH * 0.28);

  for (let r = 0; r < rows; r++) {
    // Solid spandrel beam per floor for unmistakable floor separation
    ctx.fillStyle = spandrelHex;
    ctx.fillRect(0, r * cellH, 256, spandrelH);

    // Subtle dark AO shadow right under each floor slab ledge
    ctx.fillStyle = 'rgba(10, 18, 30, 0.42)';
    ctx.fillRect(0, r * cellH + spandrelH, 256, 2.5);

    for (let c = 0; c < cols; c++) {
      const x = c * cellW + padX;
      const y = r * cellH + spandrelH + 1;
      const w = cellW - padX * 2;
      const h = cellH - spandrelH - 3;

      const roll = rand();
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      if (roll > 0.8) {
        // Soft warm lit office interior bay
        grad.addColorStop(0, warmOfficeHex);
        grad.addColorStop(0.55, glassMidHex);
        grad.addColorStop(1, glassDarkHex);
      } else if (roll > 0.45) {
        grad.addColorStop(0, glassHighlightHex);
        grad.addColorStop(0.45, glassMidHex);
        grad.addColorStop(1, glassDarkHex);
      } else {
        grad.addColorStop(0, glassMidHex);
        grad.addColorStop(1, glassDarkHex);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      // Subtle diagonal architectural reflection streak
      ctx.fillStyle = 'rgba(200, 228, 250, 0.14)';
      ctx.fillRect(x, y, w * 0.36, h);

      // Subtle window blind line on some bays
      if (roll > 0.28 && roll < 0.48) {
        ctx.fillStyle = 'rgba(18, 30, 46, 0.32)';
        ctx.fillRect(x, y, w, h * 0.4);
      }

      // Glossy glass roughness (dark gray = low roughness ~0.16)
      rctx.fillStyle = '#292929';
      rctx.fillRect(x, y, w, h);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const rough = new THREE.CanvasTexture(roughCanvas);
  rough.wrapS = THREE.RepeatWrapping;
  rough.wrapT = THREE.RepeatWrapping;

  return { map, rough };
}

function makeBrickTerracottaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = createSeededRandom(808);

  // Dark mortar base
  ctx.fillStyle = '#6c584c';
  ctx.fillRect(0, 0, 256, 256);

  const brickH = 16;
  const brickW = 32;
  for (let row = 0; row < 256 / brickH; row++) {
    const offset = row % 2 === 0 ? 0 : brickW / 2;
    for (let col = -1; col < 256 / brickW + 1; col++) {
      const r = 148 + Math.floor((rand() - 0.5) * 32);
      const g = 74 + Math.floor((rand() - 0.5) * 20);
      const b = 52 + Math.floor((rand() - 0.5) * 16);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(col * brickW + offset + 1, row * brickH + 1, brickW - 2, brickH - 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeMetalRibbedTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#4e5b6c';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = 'rgba(25, 34, 46, 0.55)';
    ctx.fillRect(x, 0, 4, 256);
    ctx.fillStyle = 'rgba(155, 175, 198, 0.22)';
    ctx.fillRect(x + 4, 0, 3, 256);
  }
  for (let y = 0; y < 256; y += 64) {
    ctx.fillStyle = 'rgba(20, 28, 38, 0.45)';
    ctx.fillRect(0, y, 256, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 18, 64, 64, 62);
  grad.addColorStop(0, 'rgba(18, 28, 42, 0.62)');
  grad.addColorStop(0.58, 'rgba(18, 28, 42, 0.32)');
  grad.addColorStop(1, 'rgba(18, 28, 42, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCityTextures(maxAnisotropy = 4): CityTextures {
  const grassMap = makeGrassTexture();
  const asphaltMap = makeAsphaltTexture();
  const concreteMap = makeConcreteTexture();

  // Business District: Deep Navy (#243B5A), Steel Blue (#456783), Reflective Glass Blue (#75AFCB)
  const bluePair = makeCurtainWallPair(
    '#1b2b42',
    '#283d58',
    '#243B5A',
    '#456783',
    '#75AFCB',
    '#e3cfa6',
    6,
    8,
    701,
  );

  // Technology District: Graphite frames + crisp slate-teal glass curtain walls
  const tealPair = makeCurtainWallPair(
    '#1e293b',
    '#334659',
    '#1d4057',
    '#376e85',
    '#6cb0c7',
    '#c7e8f0',
    5,
    7,
    702,
  );

  // Residential District: Warm architectural concrete (#C3BBAE) + recessed blue-gray glass + warm lit windows
  const warmPair = makeCurtainWallPair(
    '#9c9385',
    '#C3BBAE',
    '#384c60',
    '#526c82',
    '#7ca0b8',
    '#ecd19f',
    4,
    6,
    703,
  );

  const brickTerracotta = makeBrickTerracottaTexture();
  const metalRibbed = makeMetalRibbedTexture();
  const contactShadowMap = makeContactShadowTexture();

  const all = [
    grassMap,
    asphaltMap,
    concreteMap,
    bluePair.map,
    bluePair.rough,
    tealPair.map,
    tealPair.rough,
    warmPair.map,
    warmPair.rough,
    brickTerracotta,
    metalRibbed,
    contactShadowMap,
  ];
  for (const t of all) {
    t.anisotropy = Math.max(1, Math.min(8, maxAnisotropy));
  }

  return {
    grassMap,
    asphaltMap,
    concreteMap,
    windowGlassBlue: bluePair.map,
    windowGlassBlueRough: bluePair.rough,
    windowGlassTeal: tealPair.map,
    windowGlassTealRough: tealPair.rough,
    windowWarm: warmPair.map,
    windowWarmRough: warmPair.rough,
    brickTerracotta,
    metalRibbed,
    contactShadowMap,
    dispose: () => {
      for (const t of all) {
        t.dispose();
      }
    },
  };
}
