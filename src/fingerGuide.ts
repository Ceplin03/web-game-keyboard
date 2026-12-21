/**
 * Visual touch-typing finger guide for kids:
 * - Maps every key on a 60% ANSI keyboard to its recommended finger & color zone.
 * - Draws a compact, kid-friendly left/right hand silhouette in the corner showing
 *   which finger should press the next target key.
 */

export type FingerId =
  | 'pinkyL'
  | 'ringL'
  | 'middleL'
  | 'indexL'
  | 'thumb'
  | 'indexR'
  | 'middleR'
  | 'ringR'
  | 'pinkyR';

export interface FingerInfo {
  id: FingerId;
  hand: 'left' | 'right' | 'thumb';
  fingerIndex: number; // 0=pinky, 1=ring, 2=middle, 3=index, 4=thumb
  label: string;
  shortLabel: string;
  color: string;
}

export const FINGER_INFO: Record<FingerId, FingerInfo> = {
  pinkyL: {
    id: 'pinkyL',
    hand: 'left',
    fingerIndex: 0,
    label: 'KELINGKING KIRI',
    shortLabel: 'Kelingking Ki',
    color: '#b06cff',
  },
  ringL: {
    id: 'ringL',
    hand: 'left',
    fingerIndex: 1,
    label: 'JARI MANIS KIRI',
    shortLabel: 'Manis Ki',
    color: '#3b9eff',
  },
  middleL: {
    id: 'middleL',
    hand: 'left',
    fingerIndex: 2,
    label: 'JARI TENGAH KIRI',
    shortLabel: 'Tengah Ki',
    color: '#2ee59d',
  },
  indexL: {
    id: 'indexL',
    hand: 'left',
    fingerIndex: 3,
    label: 'TELUNJUK KIRI',
    shortLabel: 'Telunjuk Ki',
    color: '#ffbe2e',
  },
  thumb: {
    id: 'thumb',
    hand: 'thumb',
    fingerIndex: 4,
    label: 'JEMPOL (SPASI)',
    shortLabel: 'Jempol',
    color: '#4de4ff',
  },
  indexR: {
    id: 'indexR',
    hand: 'right',
    fingerIndex: 3,
    label: 'TELUNJUK KANAN',
    shortLabel: 'Telunjuk Ka',
    color: '#ff7b29',
  },
  middleR: {
    id: 'middleR',
    hand: 'right',
    fingerIndex: 2,
    label: 'JARI TENGAH KANAN',
    shortLabel: 'Tengah Ka',
    color: '#26d9d9',
  },
  ringR: {
    id: 'ringR',
    hand: 'right',
    fingerIndex: 1,
    label: 'JARI MANIS KANAN',
    shortLabel: 'Manis Ka',
    color: '#ff5ea8',
  },
  pinkyR: {
    id: 'pinkyR',
    hand: 'right',
    fingerIndex: 0,
    label: 'KELINGKING KANAN',
    shortLabel: 'Kelingking Ka',
    color: '#ff6b6b',
  },
};

const KEY_TO_FINGER: Record<string, FingerId> = {
  // Left hand
  '1': 'pinkyL',
  Q: 'pinkyL',
  A: 'pinkyL',
  Z: 'pinkyL',

  '2': 'ringL',
  W: 'ringL',
  S: 'ringL',
  X: 'ringL',

  '3': 'middleL',
  E: 'middleL',
  D: 'middleL',
  C: 'middleL',

  '4': 'indexL',
  '5': 'indexL',
  R: 'indexL',
  T: 'indexL',
  F: 'indexL',
  G: 'indexL',
  V: 'indexL',
  B: 'indexL',

  // Right hand
  '6': 'indexR',
  '7': 'indexR',
  Y: 'indexR',
  U: 'indexR',
  H: 'indexR',
  J: 'indexR',
  N: 'indexR',
  M: 'indexR',

  '8': 'middleR',
  I: 'middleR',
  K: 'middleR',
  ',': 'middleR',

  '9': 'ringR',
  O: 'ringR',
  L: 'ringR',
  '.': 'ringR',

  '0': 'pinkyR',
  '-': 'pinkyR',
  '=': 'pinkyR',
  P: 'pinkyR',
  '[': 'pinkyR',
  ']': 'pinkyR',
  ';': 'pinkyR',
  "'": 'pinkyR',
  '/': 'pinkyR',

  // Space
  ' ': 'thumb',
};

/** Returns finger assignment for a normalized key code, or null for modifiers. */
export function getFingerForKey(code: string): FingerInfo | null {
  const normalized = code === ' ' ? ' ' : code.toUpperCase();
  const id = KEY_TO_FINGER[normalized];
  return id ? FINGER_INFO[id] : null;
}

/**
 * Draws a compact, kid-friendly left + right hand guide in the bottom-left
 * corner (outside the keyboard bezel) highlighting the recommended finger.
 */
export function drawFingerHandsWidget(
  ctx: CanvasRenderingContext2D,
  targetChar: string | null,
  _canvasHeight: number,
  darkMode: boolean,
  timeSec: number
): void {
  const active = targetChar ? getFingerForKey(targetChar) : null;
  const x = 26;
  const y = 96;
  const w = 178;
  const h = 76;

  ctx.save();

  // Frosted card backing
  ctx.fillStyle = darkMode ? 'rgba(18, 16, 26, 0.78)' : 'rgba(255, 252, 248, 0.82)';
  ctx.strokeStyle = active
    ? active.color
    : darkMode
      ? 'rgba(255,255,255,0.16)'
      : 'rgba(23,22,21,0.14)';
  ctx.lineWidth = active ? 1.8 : 1.1;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Header label showing recommended finger name
  ctx.font = '800 10px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = active
    ? active.color
    : darkMode
      ? 'rgba(244,239,232,0.72)'
      : 'rgba(23,22,21,0.62)';
  const label = active ? active.label : 'PANDUAN JARI';
  ctx.fillText(label, x + w * 0.5, y + 13);

  const pulse = 0.5 + 0.5 * Math.sin(timeSec * 8);

  // Draw Left Hand (pinky -> index -> thumb)
  drawSingleHand(ctx, x + 46, y + 54, true, active, darkMode, pulse);
  // Draw Right Hand (thumb -> index -> pinky)
  drawSingleHand(ctx, x + 132, y + 54, false, active, darkMode, pulse);

  ctx.restore();
}

function drawSingleHand(
  ctx: CanvasRenderingContext2D,
  cx: number,
  palmY: number,
  isLeft: boolean,
  active: FingerInfo | null,
  darkMode: boolean,
  pulse: number
): void {
  const handSide = isLeft ? 'left' : 'right';
  const baseFill = darkMode ? 'rgba(255,255,255,0.14)' : 'rgba(23,22,21,0.12)';
  const baseStroke = darkMode ? 'rgba(255,255,255,0.28)' : 'rgba(23,22,21,0.25)';

  // Palm
  ctx.fillStyle = baseFill;
  ctx.strokeStyle = baseStroke;
  ctx.lineWidth = 1;
  roundRect(ctx, cx - 15, palmY - 10, 30, 20, 8);
  ctx.fill();
  ctx.stroke();

  // Finger specs relative to palm center (0=pinky, 1=ring, 2=middle, 3=index)
  const offsets = isLeft ? [-12, -4, 4, 12] : [12, 4, -4, -12];
  const heights = [15, 20, 22, 19];
  const fingerIdsLeft: FingerId[] = ['pinkyL', 'ringL', 'middleL', 'indexL'];
  const fingerIdsRight: FingerId[] = ['pinkyR', 'ringR', 'middleR', 'indexR'];

  for (let i = 0; i < 4; i++) {
    const fId = isLeft ? fingerIdsLeft[i] : fingerIdsRight[i];
    const info = FINGER_INFO[fId];
    const isActive = active?.id === fId;
    const fx = cx + offsets[i];
    const fh = heights[i];
    const fy = palmY - 10 - fh;

    ctx.save();
    if (isActive) {
      ctx.shadowColor = info.color;
      ctx.shadowBlur = 10 + pulse * 6;
      ctx.fillStyle = info.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
    } else {
      ctx.fillStyle = info.color + '44';
      ctx.strokeStyle = info.color + 'aa';
      ctx.lineWidth = 0.9;
    }
    roundRect(ctx, fx - 3.2, fy - (isActive ? 2.5 : 0), 6.4, fh + (isActive ? 2.5 : 0), 3.2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Thumb
  const thumbActive = active?.hand === 'thumb';
  const thumbX = isLeft ? cx + 17 : cx - 17;
  const thumbAngle = isLeft ? 0.55 : -0.55;
  ctx.save();
  ctx.translate(thumbX, palmY + 1);
  ctx.rotate(thumbAngle);
  if (thumbActive) {
    ctx.shadowColor = FINGER_INFO.thumb.color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = FINGER_INFO.thumb.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
  } else {
    ctx.fillStyle = FINGER_INFO.thumb.color + '44';
    ctx.strokeStyle = FINGER_INFO.thumb.color + 'aa';
    ctx.lineWidth = 0.9;
  }
  roundRect(ctx, -3, -12, 6, 13, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  void handSide;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}
