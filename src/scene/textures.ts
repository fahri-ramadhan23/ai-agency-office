import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  return [canvas, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createOakFloorTexture(repeatX = 7, repeatY = 5): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#d7b88d';
  ctx.fillRect(0, 0, 512, 512);

  const tones = ['#d9ba8f', '#cfb084', '#dfc299', '#c8a678'];
  const rows = 8;
  const rowH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 128;
    for (let x = -128; x < 512; x += 256) {
      ctx.fillStyle = tones[(r * 3 + Math.abs(x)) % tones.length];
      ctx.fillRect(x + offset, r * rowH, 254, rowH - 2);

      // Subtle natural wood grain streaks
      ctx.strokeStyle = 'rgba(130, 88, 44, 0.12)';
      ctx.lineWidth = 1.5;
      for (let g = 6; g < rowH - 6; g += 10) {
        ctx.beginPath();
        ctx.moveTo(x + offset + 4, r * rowH + g);
        ctx.bezierCurveTo(
          x + offset + 80,
          r * rowH + g + (r % 2 ? 2 : -2),
          x + offset + 170,
          r * rowH + g - (r % 2 ? 2 : -2),
          x + offset + 250,
          r * rowH + g
        );
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(110, 74, 36, 0.22)';
    ctx.fillRect(0, (r + 1) * rowH - 2, 512, 2);
  }

  return toTexture(canvas, repeatX, repeatY);
}

export function createTravertineTexture(repeatX = 5, repeatY = 3): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#efeae0';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const size = 512 / tiles;
  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f3efe6' : '#eae4d8';
      ctx.fillRect(c * size + 2, r * size + 2, size - 4, size - 4);
      ctx.strokeStyle = 'rgba(180, 170, 154, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(c * size + 12, r * size + 36);
      ctx.lineTo(c * size + size - 16, r * size + 58);
      ctx.stroke();
    }
  }
  return toTexture(canvas, repeatX, repeatY);
}

export function createAcousticSlatTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#2f241c';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = x % 32 === 0 ? '#9c6e46' : '#8a5f3b';
    ctx.fillRect(x + 3, 0, 10, 256);
  }
  return toTexture(canvas, 3, 1);
}

export type ScreenTheme = 'exec' | 'ops' | 'radar' | 'code' | 'docs' | 'qa';

export function createMonitorScreenTexture(theme: ScreenTheme): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);

  const palette: Record<ScreenTheme, { bg: string; bar: string; accent: string; title: string }> = {
    exec: { bg: '#f8fafc', bar: '#1e3a5f', accent: '#d97706', title: 'EXECUTIVE STUDIO OKR' },
    ops: { bg: '#f8fafc', bar: '#3730a3', accent: '#4f46e5', title: 'OPERATIONS DISPATCH' },
    radar: { bg: '#f8fafc', bar: '#0369a1', accent: '#0284c7', title: 'JOB SCOUT RADAR' },
    code: { bg: '#1e1b2e', bar: '#2e294e', accent: '#8b5cf6', title: 'BUILD & DEPLOY LAB' },
    docs: { bg: '#f8fafc', bar: '#047857', accent: '#059669', title: 'EDITORIAL & SRS SUITE' },
    qa: { bg: '#f8fafc', bar: '#78350f', accent: '#d97706', title: 'QA AUDIT & BILLING' },
  };
  const cfg = palette[theme];

  ctx.fillStyle = cfg.bg;
  ctx.fillRect(0, 0, 512, 320);

  // Header window bar
  ctx.fillStyle = cfg.bar;
  ctx.fillRect(0, 0, 512, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(cfg.title, 18, 27);

  // Clean UI blocks / chart lines
  const isDark = theme === 'code';
  ctx.fillStyle = isDark ? '#2b2640' : '#e2e8f0';
  ctx.fillRect(20, 62, 150, 228);
  ctx.fillRect(186, 62, 304, 108);
  ctx.fillRect(186, 186, 304, 104);

  ctx.fillStyle = cfg.accent;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(34, 82 + i * 44, 118, 22);
  }

  // Mini bar graph
  const heights = [48, 72, 60, 88, 96, 82];
  heights.forEach((h, idx) => {
    ctx.fillStyle = idx === 4 ? cfg.accent : isDark ? '#a78bfa' : '#94a3b8';
    ctx.fillRect(210 + idx * 44, 154 - h, 26, h);
  });

  // Status trend line
  ctx.strokeStyle = cfg.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(205, 266);
  ctx.lineTo(265, 242);
  ctx.lineTo(330, 250);
  ctx.lineTo(400, 214);
  ctx.lineTo(470, 204);
  ctx.stroke();

  return toTexture(canvas);
}

export function createKanbanBoardTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 280);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 512, 280);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 44);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('PAPAN ALUR MULTI-AGENT STUDIO', 20, 28);

  const cols = [
    { name: 'INBOX', color: '#0284c7', x: 20 },
    { name: 'PROSES', color: '#7c3aed', x: 180 },
    { name: 'QA / CAIR', color: '#059669', x: 340 },
  ];

  cols.forEach((col, ci) => {
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(col.x, 60, 148, 200);
    ctx.fillStyle = col.color;
    ctx.fillRect(col.x, 60, 148, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(col.name, col.x + 12, 78);

    for (let r = 0; r < 3; r++) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(col.x + 10, 98 + r * 52, 128, 40);
      ctx.fillStyle = col.color;
      ctx.fillRect(col.x + 10, 98 + r * 52, 5, 40);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(col.x + 22, 108 + r * 52, 86 - ci * 6, 7);
      ctx.fillRect(col.x + 22, 122 + r * 52, 62, 6);
    }
  });

  return toTexture(canvas);
}

export function createRobloxFaceTexture(skinHex: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const color = `#${new THREE.Color(skinHex).getHexString()}`;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle cheek blush for stylized charm
  ctx.fillStyle = 'rgba(239, 120, 120, 0.16)';
  ctx.beginPath();
  ctx.arc(62, 148, 18, 0, Math.PI * 2);
  ctx.arc(194, 148, 18, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Roblox-inspired eyes
  [84, 172].forEach((cx) => {
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(cx, 114, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 4, 108, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Clean eyebrows
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 16, 86);
    ctx.lineTo(cx + 16, 86);
    ctx.stroke();
  });

  // Confident friendly smile
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 150, 28, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();

  return toTexture(canvas);
}

export function createUniformTorsoTexture(
  bodyHex: number,
  trimHex: number,
  hasTie: boolean,
  code: string
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const bodyColor = `#${new THREE.Color(bodyHex).getHexString()}`;
  const trimColor = `#${new THREE.Color(trimHex).getHexString()}`;

  ctx.fillStyle = bodyColor;
  ctx.fillRect(0, 0, 256, 256);

  // Shirt V-neck / Collar insert
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(88, 0);
  ctx.lineTo(168, 0);
  ctx.lineTo(128, 122);
  ctx.closePath();
  ctx.fill();

  // Blazer / Vest lapels
  ctx.fillStyle = trimColor;
  ctx.beginPath();
  ctx.moveTo(74, 0);
  ctx.lineTo(88, 0);
  ctx.lineTo(128, 122);
  ctx.lineTo(104, 134);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(182, 0);
  ctx.lineTo(168, 0);
  ctx.lineTo(128, 122);
  ctx.lineTo(152, 134);
  ctx.closePath();
  ctx.fill();

  if (hasTie) {
    ctx.fillStyle = trimColor;
    ctx.beginPath();
    ctx.moveTo(120, 14);
    ctx.lineTo(136, 14);
    ctx.lineTo(140, 128);
    ctx.lineTo(128, 152);
    ctx.lineTo(116, 128);
    ctx.closePath();
    ctx.fill();
  }

  // Corporate ID Badge on chest
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(156, 120, 62, 38);
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(156, 120, 62, 38);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(code, 187, 146);

  // Suit belt / jacket buttons
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 232, 256, 24);
  ctx.fillStyle = trimColor;
  ctx.fillRect(114, 234, 28, 20);

  return toTexture(canvas);
}

export function createOfficeSignTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 192);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 768, 192);

  // Subtle champagne-gold architectural double border
  ctx.strokeStyle = '#c89d54';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 744, 168);
  ctx.strokeStyle = 'rgba(200, 157, 84, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 22, 724, 148);

  // Elegant tracked corporate typography
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FAHRI AGENT OFFICE', 384, 102);

  ctx.fillStyle = '#d4af6a';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('EXECUTIVE OPERATIONS  •  MOH FAHRI RAMADHAN', 384, 142);

  return toTexture(canvas);
}
