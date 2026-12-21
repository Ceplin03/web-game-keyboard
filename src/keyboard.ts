/**
 * Authentic 60% ANSI Mechanical Keyboard (61 keys, 5 rows x 15u exact proportions)
 * rendered in pure Canvas 2D perspective with CNC aluminum bezel, recessed RGB switch plate,
 * desk underglow, and 6 modern per-key RGB lighting modes + reactive ripple wave!
 */

import { getFingerForKey } from './fingerGuide';

export type RgbMode = 'wave' | 'reactive' | 'cyber' | 'breath' | 'ember' | 'candy' | 'pastel' | 'off';

export const RGB_MODES: Array<{ id: RgbMode; name: string }> = [
  { id: 'wave', name: 'RAINBOW WAVE' },
  { id: 'reactive', name: 'REACTIVE RIPPLE' },
  { id: 'cyber', name: 'CYBER NEON' },
  { id: 'candy', name: 'PERMEN CERIA' },
  { id: 'pastel', name: 'PELANGI PASTEL' },
  { id: 'breath', name: 'BREATHING' },
  { id: 'ember', name: 'EMBER GLOW' },
  { id: 'off', name: 'STEALTH OFF' },
];

export interface KeyState {
  label: string;
  code: string; // normalized uppercase letter, ' ', or special modifier
  row: number;
  col: number;
  isMod: boolean;
  isSpace: boolean;
  uStart: number; // normalized 0..1 across 15u row width
  uEnd: number;
  uCenter: number;
  vCenter: number;
  press: number; // 0 (rest) .. 1 (fully pressed)
  pressVel: number;
  heat: number; // 0..1 lingering orange/hit glow
  errorFlash: number; // 0..1 mistake flash
  ringTimer: number; // 0..1 expanding ring on keycap
  cx: number;
  cy: number;
  quad: [number, number, number, number, number, number, number, number];
}

interface RgbRipple {
  u: number;
  v: number;
  radius: number;
  hue: number;
  life: number;
  maxLife: number;
}

interface KeyDef {
  label: string;
  code: string;
  u: number;
  isMod?: boolean;
  isSpace?: boolean;
}

/** Exact 60% ANSI 61-key layout (every row sums to exactly 15.0u!) */
const ANSI_60_ROWS: KeyDef[][] = [
  // Row 0: Number & Symbol Row (14 keys = 15.0u)
  [
    { label: 'ESC', code: 'ESCAPE', u: 1, isMod: true },
    { label: '1', code: '1', u: 1 },
    { label: '2', code: '2', u: 1 },
    { label: '3', code: '3', u: 1 },
    { label: '4', code: '4', u: 1 },
    { label: '5', code: '5', u: 1 },
    { label: '6', code: '6', u: 1 },
    { label: '7', code: '7', u: 1 },
    { label: '8', code: '8', u: 1 },
    { label: '9', code: '9', u: 1 },
    { label: '0', code: '0', u: 1 },
    { label: '-', code: '-', u: 1 },
    { label: '=', code: '=', u: 1 },
    { label: '⌫', code: 'BACKSPACE', u: 2, isMod: true },
  ],
  // Row 1: QWERTY Row (14 keys = 15.0u)
  [
    { label: 'TAB', code: 'TAB', u: 1.5, isMod: true },
    { label: 'Q', code: 'Q', u: 1 },
    { label: 'W', code: 'W', u: 1 },
    { label: 'E', code: 'E', u: 1 },
    { label: 'R', code: 'R', u: 1 },
    { label: 'T', code: 'T', u: 1 },
    { label: 'Y', code: 'Y', u: 1 },
    { label: 'U', code: 'U', u: 1 },
    { label: 'I', code: 'I', u: 1 },
    { label: 'O', code: 'O', u: 1 },
    { label: 'P', code: 'P', u: 1 },
    { label: '[', code: '[', u: 1 },
    { label: ']', code: ']', u: 1 },
    { label: '\\', code: '\\', u: 1.5, isMod: true },
  ],
  // Row 2: Home Row (13 keys = 15.0u)
  [
    { label: 'CAPS', code: 'CAPSLOCK', u: 1.75, isMod: true },
    { label: 'A', code: 'A', u: 1 },
    { label: 'S', code: 'S', u: 1 },
    { label: 'D', code: 'D', u: 1 },
    { label: 'F', code: 'F', u: 1 },
    { label: 'G', code: 'G', u: 1 },
    { label: 'H', code: 'H', u: 1 },
    { label: 'J', code: 'J', u: 1 },
    { label: 'K', code: 'K', u: 1 },
    { label: 'L', code: 'L', u: 1 },
    { label: ';', code: ';', u: 1 },
    { label: "'", code: "'", u: 1 },
    { label: 'ENTER', code: 'ENTER', u: 2.25, isMod: true },
  ],
  // Row 3: Bottom Alpha Row (12 keys = 15.0u)
  [
    { label: 'SHIFT', code: 'SHIFT_L', u: 2.25, isMod: true },
    { label: 'Z', code: 'Z', u: 1 },
    { label: 'X', code: 'X', u: 1 },
    { label: 'C', code: 'C', u: 1 },
    { label: 'V', code: 'V', u: 1 },
    { label: 'B', code: 'B', u: 1 },
    { label: 'N', code: 'N', u: 1 },
    { label: 'M', code: 'M', u: 1 },
    { label: ',', code: ',', u: 1 },
    { label: '.', code: '.', u: 1 },
    { label: '/', code: '/', u: 1 },
    { label: 'SHIFT', code: 'SHIFT_R', u: 2.75, isMod: true },
  ],
  // Row 4: Bottom Modifier & 6.25u Spacebar Row (8 keys = 15.0u)
  [
    { label: 'CTRL', code: 'CTRL_L', u: 1.25, isMod: true },
    { label: 'WIN', code: 'WIN', u: 1.25, isMod: true },
    { label: 'ALT', code: 'ALT_L', u: 1.25, isMod: true },
    { label: 'SPASI', code: ' ', u: 6.25, isSpace: true },
    { label: 'ALT', code: 'ALT_R', u: 1.25, isMod: true },
    { label: 'FN', code: 'FN', u: 1.25, isMod: true },
    { label: '≡', code: 'MENU', u: 1.25, isMod: true },
    { label: 'CTRL', code: 'CTRL_R', u: 1.25, isMod: true },
  ],
];

export interface KeyboardGeometry {
  topY: number;
  bottomY: number;
  topWidth: number;
  bottomWidth: number;
  centerX: number;
}

export class PerspectiveKeyboard {
  public keys: KeyState[] = [];
  private keyMap = new Map<string, KeyState>();
  private spaceKey!: KeyState;
  public spaceDisplayChar = '';

  // Modern RGB settings
  public rgbMode: RgbMode = 'wave';
  public rgbBrightness = 0.85; // 0.25 .. 1.0
  public rgbSpeed = 1.0; // 0.5 .. 2.0
  public fingerGuide = true;
  private rgbTime = 0;
  private ripples: RgbRipple[] = [];

  public geom: KeyboardGeometry = {
    topY: 0,
    bottomY: 0,
    topWidth: 0,
    bottomWidth: 0,
    centerX: 0,
  };

  constructor() {
    const totalU = 15.0;
    const gapU = 0.095;

    ANSI_60_ROWS.forEach((rowDefs, rowIdx) => {
      let cursorU = 0;
      const vCenter = (rowIdx + 0.5) / ANSI_60_ROWS.length;

      rowDefs.forEach((def, colIdx) => {
        const u0 = (cursorU + gapU * 0.5) / totalU;
        const u1 = (cursorU + def.u - gapU * 0.5) / totalU;
        cursorU += def.u;

        const ks: KeyState = {
          label: def.label,
          code: def.code,
          row: rowIdx,
          col: colIdx,
          isMod: Boolean(def.isMod),
          isSpace: Boolean(def.isSpace),
          uStart: u0,
          uEnd: u1,
          uCenter: (u0 + u1) * 0.5,
          vCenter,
          press: 0,
          pressVel: 0,
          heat: 0,
          errorFlash: 0,
          ringTimer: 0,
          cx: 0,
          cy: 0,
          quad: [0, 0, 0, 0, 0, 0, 0, 0],
        };

        this.keys.push(ks);
        this.keyMap.set(def.code, ks);
        if (ks.isSpace) this.spaceKey = ks;
      });
    });
  }

  public getKey(char: string): KeyState | undefined {
    return this.keyMap.get(char === ' ' ? ' ' : char.toUpperCase());
  }

  public triggerKey(char: string, isCorrect: boolean): KeyState | undefined {
    const code = char === ' ' ? ' ' : char.toUpperCase();
    const key = this.keyMap.get(code);
    this.spaceDisplayChar = code === ' ' ? 'SPASI' : code;

    if (!key) return undefined;
    key.press = Math.min(1, key.press + 0.94);
    key.pressVel = 8.8;
    if (isCorrect) {
      key.heat = 1.0;
      key.ringTimer = 1.0;
      // Spawn reactive RGB ripple across the 60% board
      this.spawnRgbRipple(key.uCenter, key.vCenter);
    } else {
      key.errorFlash = 1.0;
    }
    return key;
  }

  private spawnRgbRipple(u: number, v: number): void {
    if (this.ripples.length > 8) this.ripples.shift();
    this.ripples.push({
      u,
      v,
      radius: 0.02,
      hue: (this.rgbTime * 110 + u * 240) % 360,
      life: 0.72,
      maxLife: 0.72,
    });
  }

  public update(dt: number): void {
    this.rgbTime += dt * this.rgbSpeed;

    const springK = 230;
    const damping = 18;

    for (const k of this.keys) {
      const acc = -springK * k.press - damping * k.pressVel;
      k.pressVel += acc * dt;
      k.press += k.pressVel * dt;
      if (k.press < 0) {
        k.press = 0;
        k.pressVel *= -0.22;
      }
      if (k.press > 1.15) k.press = 1.15;

      if (k.heat > 0) k.heat = Math.max(0, k.heat - dt * 1.5);
      if (k.errorFlash > 0) k.errorFlash = Math.max(0, k.errorFlash - dt * 2.8);
      if (k.ringTimer > 0) k.ringTimer = Math.max(0, k.ringTimer - dt * 2.5);
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.ripples.splice(i, 1);
        continue;
      }
      const p = 1 - r.life / r.maxLife;
      r.radius = 0.04 + p * 0.78;
    }
  }

  /** Project normalized 60% keyboard coordinates (u in 0..1, v in 0..1) into screen perspective */
  public project(u: number, v: number): [number, number] {
    const vp = v < 0 ? -Math.pow(-v, 1.12) : Math.pow(v, 1.12);
    const y = this.geom.topY + (this.geom.bottomY - this.geom.topY) * vp;
    const w = this.geom.topWidth + (this.geom.bottomWidth - this.geom.topWidth) * vp;
    const x = this.geom.centerX + (u - 0.5) * w;
    return [x, y];
  }

  public computeLayout(width: number, height: number): void {
    const kbHeight = Math.min(height * 0.38, 304);
    const bottomMargin = Math.max(14, height * 0.022);
    const bottomY = height - bottomMargin;
    const topY = bottomY - kbHeight;
    const bottomWidth = Math.min(width * 0.94, 1080);
    const topWidth = bottomWidth * 0.75;

    this.geom = {
      topY,
      bottomY,
      topWidth,
      bottomWidth,
      centerX: width * 0.5,
    };

    // 5 crisp rows with slight vertical inter-row gap
    const rowGapV = 0.018;
    const rowSpanV = (1 - rowGapV * 4) / 5;

    for (const k of this.keys) {
      const v0 = k.row * (rowSpanV + rowGapV);
      const v1 = v0 + rowSpanV;
      const [x0, y0] = this.project(k.uStart, v0);
      const [x1, y1] = this.project(k.uEnd, v0);
      const [x2, y2] = this.project(k.uEnd, v1);
      const [x3, y3] = this.project(k.uStart, v1);
      k.quad = [x0, y0, x1, y1, x2, y2, x3, y3];
      k.cx = (x0 + x1 + x2 + x3) * 0.25;
      k.cy = (y0 + y1 + y2 + y3) * 0.25;
    }
  }

  public hitTest(mx: number, my: number): KeyState | null {
    for (const k of this.keys) {
      if (k.isMod) continue;
      const [x0, y0, x1, y1, x2, y2, x3, y3] = k.quad;
      if (
        mx >= Math.min(x0, x3) &&
        mx <= Math.max(x1, x2) &&
        my >= Math.min(y0, y1) &&
        my <= Math.max(y2, y3)
      ) {
        return k;
      }
    }
    return null;
  }

  /** Compute per-key modern RGB backlight color `[r, g, b]` & intensity `0..1` */
  private sampleRgb(u: number, v: number): { r: number; g: number; b: number; intensity: number } {
    if (this.rgbMode === 'off') {
      return { r: 0, g: 0, b: 0, intensity: 0 };
    }

    const bright = this.rgbBrightness;

    if (this.rgbMode === 'wave') {
      const hue = ((u * 290 + v * 75 - this.rgbTime * 95) % 360 + 360) % 360;
      const [r, g, b] = hslToRgb(hue, 0.95, 0.56);
      return { r, g, b, intensity: 0.92 * bright };
    }

    if (this.rgbMode === 'cyber') {
      // Electric cyan -> violet -> hot magenta flowing gradient
      const wave = 0.5 + 0.5 * Math.sin(u * 4.2 + v * 1.4 - this.rgbTime * 1.8);
      const hue = 186 + wave * 138; // 186 (cyan) -> 324 (hot pink)
      const [r, g, b] = hslToRgb(hue, 0.96, 0.56);
      return { r, g, b, intensity: 0.92 * bright };
    }

    if (this.rgbMode === 'breath') {
      const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(this.rgbTime * 2.1));
      const hue = ((195 + Math.sin(this.rgbTime * 0.45) * 125 + u * 40) % 360 + 360) % 360;
      const [r, g, b] = hslToRgb(hue, 0.9, 0.55);
      return { r, g, b, intensity: pulse * bright };
    }

    if (this.rgbMode === 'ember') {
      const flicker = 0.72 + 0.28 * Math.sin(this.rgbTime * 3.2 + u * 7 + v * 4);
      const hue = 12 + (1 - v) * 24; // deep orange-red to molten gold
      const [r, g, b] = hslToRgb(hue, 0.98, 0.54);
      return { r, g, b, intensity: flicker * bright };
    }

    if (this.rgbMode === 'candy') {
      // Sweet pink -> mint -> lemon flowing wave for kids
      const wave = 0.5 + 0.5 * Math.sin(u * 5.0 - this.rgbTime * 2.2 + v * 1.8);
      const hue = 325 - wave * 155; // 325 (strawberry pink) -> 170 (mint)
      const [r, g, b] = hslToRgb((hue + 360) % 360, 0.95, 0.64);
      return { r, g, b, intensity: 0.94 * bright };
    }

    if (this.rgbMode === 'pastel') {
      const hue = ((u * 240 + v * 90 - this.rgbTime * 65) % 360 + 360) % 360;
      const [r, g, b] = hslToRgb(hue, 0.78, 0.72);
      return { r, g, b, intensity: 0.9 * bright };
    }

    // Reactive ripple mode: subtle dark base + vivid expanding neon wave from pressed keys
    let best = 0;
    let bestHue = 200;
    for (const rip of this.ripples) {
      const du = u - rip.u;
      const dv = (v - rip.v) * 0.55;
      const dist = Math.hypot(du, dv);
      const band = Math.max(0, 1 - Math.abs(dist - rip.radius) / 0.14);
      const val = band * (rip.life / rip.maxLife);
      if (val > best) {
        best = val;
        bestHue = (rip.hue + dist * 160) % 360;
      }
    }
    if (best > 0.02) {
      const [r, g, b] = hslToRgb(bestHue, 0.98, 0.58);
      return { r, g, b, intensity: Math.min(1, best * 1.15) * bright };
    }
    return { r: 65, g: 130, b: 255, intensity: 0.12 * bright };
  }

  public draw(
    ctx: CanvasRenderingContext2D,
    targetChar: string | null,
    impactFlash: boolean,
    comboHeat: number
  ): void {
    const padU = 0.036;
    const padVTop = -0.055;
    const padVBot = 1.055;
    const [bx0, by0] = this.project(-padU, padVTop);
    const [bx1, by1] = this.project(1 + padU, padVTop);
    const [bx2, by2] = this.project(1 + padU * 1.12, padVBot);
    const [bx3, by3] = this.project(-padU * 1.12, padVBot);

    ctx.save();

    // 1. Modern 60% Keyboard Desk Underglow (RGB acrylic strip bloom underneath chassis!)
    if (!impactFlash && this.rgbMode !== 'off') {
      const leftC = this.sampleRgb(0.15, 0.8);
      const midC = this.sampleRgb(0.5, 0.8);
      const rightC = this.sampleRgb(0.85, 0.8);
      const glowAlpha = Math.max(leftC.intensity, midC.intensity, rightC.intensity) * 0.55;

      if (glowAlpha > 0.04) {
        ctx.save();
        const underGrad = ctx.createLinearGradient(bx3, 0, bx2, 0);
        underGrad.addColorStop(0, `rgba(${leftC.r},${leftC.g},${leftC.b},${glowAlpha})`);
        underGrad.addColorStop(0.5, `rgba(${midC.r},${midC.g},${midC.b},${glowAlpha})`);
        underGrad.addColorStop(1, `rgba(${rightC.r},${rightC.g},${rightC.b},${glowAlpha})`);

        ctx.filter = 'blur(20px)';
        ctx.fillStyle = underGrad;
        ctx.beginPath();
        ctx.moveTo(bx0 - 10, by0 + 10);
        ctx.lineTo(bx1 + 10, by1 + 10);
        ctx.lineTo(bx2 + 22, by2 + 22);
        ctx.lineTo(bx3 - 22, by3 + 22);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Soft studio contact shadow underneath chassis
    if (!impactFlash) {
      ctx.save();
      ctx.fillStyle = 'rgba(14, 12, 12, 0.42)';
      ctx.filter = 'blur(16px)';
      ctx.beginPath();
      ctx.moveTo(bx0 - 8, by0 + 18);
      ctx.lineTo(bx1 + 8, by1 + 18);
      ctx.lineTo(bx2 + 18, by2 + 22);
      ctx.lineTo(bx3 - 18, by3 + 22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 3. CNC Aluminum 60% Case Front Wall (chunky custom mechanical board thickness)
    const chassisDepth = 19;
    const frontGrad = ctx.createLinearGradient(0, by3, 0, by3 + chassisDepth);
    if (impactFlash) {
      frontGrad.addColorStop(0, '#0a0a0a');
      frontGrad.addColorStop(1, '#050505');
    } else {
      frontGrad.addColorStop(0, '#201f22');
      frontGrad.addColorStop(0.65, '#131215');
      frontGrad.addColorStop(1, '#0b0a0c');
    }
    ctx.beginPath();
    ctx.moveTo(bx3, by3);
    ctx.lineTo(bx2, by2);
    ctx.lineTo(bx2, by2 + chassisDepth);
    ctx.lineTo(bx3, by3 + chassisDepth);
    ctx.closePath();
    ctx.fillStyle = frontGrad;
    ctx.fill();

    // Subtle glowing frosted acrylic RGB diffuser line along front edge of 60% case!
    if (!impactFlash && this.rgbMode !== 'off') {
      const cL = this.sampleRgb(0.1, 1);
      const cM = this.sampleRgb(0.5, 1);
      const cR = this.sampleRgb(0.9, 1);
      const stripGrad = ctx.createLinearGradient(bx3, 0, bx2, 0);
      stripGrad.addColorStop(0, `rgba(${cL.r},${cL.g},${cL.b},${cL.intensity * 0.9})`);
      stripGrad.addColorStop(0.5, `rgba(${cM.r},${cM.g},${cM.b},${cM.intensity * 0.95})`);
      stripGrad.addColorStop(1, `rgba(${cR.r},${cR.g},${cR.b},${cR.intensity * 0.9})`);
      ctx.strokeStyle = stripGrad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx3 + 8, by3 + chassisDepth - 4);
      ctx.lineTo(bx2 - 8, by2 + chassisDepth - 4);
      ctx.stroke();
    }

    // 4. Outer 60% Case Top Bezel
    const deckGrad = ctx.createLinearGradient(0, by0, 0, by3);
    if (impactFlash) {
      deckGrad.addColorStop(0, '#090909');
      deckGrad.addColorStop(1, '#040404');
    } else {
      deckGrad.addColorStop(0, '#252429');
      deckGrad.addColorStop(0.5, '#1a191d');
      deckGrad.addColorStop(1, '#121114');
    }
    ctx.beginPath();
    ctx.moveTo(bx0, by0);
    ctx.lineTo(bx1, by1);
    ctx.lineTo(bx2, by2);
    ctx.lineTo(bx3, by3);
    ctx.closePath();
    ctx.fillStyle = deckGrad;
    ctx.fill();

    // Chamfered aluminum rim highlight
    ctx.strokeStyle = impactFlash
      ? 'rgba(255,255,255,0.65)'
      : comboHeat > 0.4
        ? `rgba(255, 110, 50, ${0.22 + comboHeat * 0.25})`
        : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 5. Recessed Switch Plate (where per-key RGB glows between the keycaps!)
    const [px0, py0] = this.project(-0.008, -0.012);
    const [px1, py1] = this.project(1.008, -0.012);
    const [px2, py2] = this.project(1.008, 1.012);
    const [px3, py3] = this.project(-0.008, 1.012);

    ctx.beginPath();
    ctx.moveTo(px0, py0);
    ctx.lineTo(px1, py1);
    ctx.lineTo(px2, py2);
    ctx.lineTo(px3, py3);
    ctx.closePath();
    ctx.fillStyle = '#09080a';
    ctx.fill();

    // Soft RGB plate bleed across the switch plate
    if (!impactFlash && this.rgbMode !== 'off') {
      const pL = this.sampleRgb(0.12, 0.5);
      const pM = this.sampleRgb(0.5, 0.5);
      const pR = this.sampleRgb(0.88, 0.5);
      const plateGrad = ctx.createLinearGradient(px3, 0, px2, 0);
      plateGrad.addColorStop(0, `rgba(${pL.r},${pL.g},${pL.b},${pL.intensity * 0.34})`);
      plateGrad.addColorStop(0.5, `rgba(${pM.r},${pM.g},${pM.b},${pM.intensity * 0.38})`);
      plateGrad.addColorStop(1, `rgba(${pR.r},${pR.g},${pR.b},${pR.intensity * 0.34})`);
      ctx.fillStyle = plateGrad;
      ctx.fill();
    }

    const targetCode = targetChar ? (targetChar === ' ' ? ' ' : targetChar.toUpperCase()) : '';

    // 6. Draw all 61 keycaps row by row (back to front)
    for (const k of this.keys) {
      const isTarget = targetCode === k.code;
      this.drawKeycap(ctx, k, isTarget, targetCode, impactFlash);
    }

    // 7. Keycap impact shockwave rings
    for (const k of this.keys) {
      if (k.ringTimer > 0) {
        const progress = 1 - k.ringTimer;
        const baseR = k.isSpace ? 54 : 20;
        const rx = baseR + progress * (k.isSpace ? 92 : 44);
        const ry = rx * (k.isSpace ? 0.24 : 0.42);
        const rgb = this.sampleRgb(k.uCenter, k.vCenter);
        ctx.save();
        ctx.strokeStyle = impactFlash
          ? `rgba(255, 255, 255, ${k.ringTimer})`
          : this.rgbMode !== 'off' && this.rgbMode !== 'ember'
            ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${k.ringTimer * 0.92})`
            : `rgba(255, 82, 28, ${k.ringTimer * 0.92})`;
        ctx.lineWidth = 2.5 * k.ringTimer + 1;
        ctx.beginPath();
        ctx.ellipse(k.cx, k.cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Suppress unused reference if needed
    void this.spaceKey;
    ctx.restore();
  }

  private drawKeycap(
    ctx: CanvasRenderingContext2D,
    k: KeyState,
    isTarget: boolean,
    targetCode: string,
    impactFlash: boolean
  ): void {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = k.quad;
    // Authentic sculpted Cherry-profile keycap height per row
    const baseLift = 7.2 + k.row * 0.95;
    const depress = k.press * (baseLift * 0.86);
    const lift = baseLift - depress;

    // Slight keycap top taper for realistic mechanical keycap silhouette
    const insetX = (x1 - x0) * (k.isSpace ? 0.018 : 0.055);
    const tx0 = x0 + insetX;
    const ty0 = y0 - lift;
    const tx1 = x1 - insetX;
    const ty1 = y1 - lift;
    const tx2 = x2 - insetX;
    const ty2 = y2 - lift;
    const tx3 = x3 + insetX;
    const ty3 = y3 - lift;

    const rgb = this.sampleRgb(k.uCenter, k.vCenter);
    const targetGlow = Math.max(isTarget ? 0.96 : 0, k.heat);
    const finger = this.fingerGuide ? getFingerForKey(k.code) : null;

    // Per-key RGB under-keycap socket glow (bleeds around the base of each key!)
    if (!impactFlash && (rgb.intensity > 0.06 || targetGlow > 0.1)) {
      ctx.beginPath();
      ctx.moveTo(x0 - 1, y0 + 1);
      ctx.lineTo(x1 + 1, y1 + 1);
      ctx.lineTo(x2 + 1, y2 + 3);
      ctx.lineTo(x3 - 1, y3 + 3);
      ctx.closePath();
      if (targetGlow > 0.25) {
        ctx.fillStyle = `rgba(255, 74, 24, ${targetGlow * 0.85})`;
      } else {
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${rgb.intensity * 0.65})`;
      }
      ctx.fill();
    }

    // Front extruded keycap skirt
    ctx.beginPath();
    ctx.moveTo(tx3, ty3);
    ctx.lineTo(tx2, ty2);
    ctx.lineTo(x2, y2 + 1.5);
    ctx.lineTo(x3, y3 + 1.5);
    ctx.closePath();
    if (impactFlash) {
      ctx.fillStyle = targetGlow > 0.2 ? '#ffffff' : '#0f0f0f';
    } else if (k.errorFlash > 0.1) {
      ctx.fillStyle = '#661a1a';
    } else if (targetGlow > 0.12) {
      ctx.fillStyle = lerpColor('#19181c', '#b82807', targetGlow);
    } else if (k.code === 'ESCAPE' || k.code === 'ENTER') {
      ctx.fillStyle = '#251a18';
    } else {
      ctx.fillStyle = k.isMod ? '#131216' : '#18171c';
    }
    ctx.fill();

    // Keycap Top Face (matte PBT two-tone: slightly darker modifiers, charcoal alphas)
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.lineTo(tx1, ty1);
    ctx.lineTo(tx2, ty2);
    ctx.lineTo(tx3, ty3);
    ctx.closePath();

    if (impactFlash) {
      ctx.fillStyle = targetGlow > 0.25 ? '#ffffff' : '#0a0a0a';
    } else if (k.errorFlash > 0.1) {
      ctx.fillStyle = lerpColor('#2c2a30', '#9e2020', k.errorFlash);
    } else if (targetGlow > 0.06) {
      const grad = ctx.createLinearGradient(0, ty0, 0, ty3);
      grad.addColorStop(0, lerpColor('#343238', '#ff642e', targetGlow));
      grad.addColorStop(1, lerpColor('#222026', '#e6330a', targetGlow));
      ctx.fillStyle = grad;
    } else {
      const grad = ctx.createLinearGradient(0, ty0, 0, ty3);
      if (k.isMod) {
        grad.addColorStop(0, '#28272d');
        grad.addColorStop(1, '#1b1a1f');
      } else {
        grad.addColorStop(0, '#343239');
        grad.addColorStop(1, '#232228');
      }
      ctx.fillStyle = grad;
    }
    ctx.fill();

    // Subtle RGB rim reflection on keycap edges
    if (impactFlash) {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1;
    } else if (targetGlow > 0.25) {
      ctx.strokeStyle = finger && isTarget ? finger.color : `rgba(255, 208, 162, ${0.4 + targetGlow * 0.45})`;
      ctx.lineWidth = isTarget ? 2.1 : 1.4;
    } else if (rgb.intensity > 0.08) {
      ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.22 + rgb.intensity * 0.45})`;
      ctx.lineWidth = 1.1;
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.11)';
      ctx.lineWidth = 0.9;
    }
    ctx.stroke();

    // Finger-zone color guide bar & tactile Home-Row F/J bumps for touch-typing learners
    if (!impactFlash && finger) {
      ctx.save();
      ctx.strokeStyle = finger.color;
      ctx.globalAlpha = isTarget ? 0.95 : 0.65;
      ctx.lineWidth = k.isSpace ? 3 : 2.6;
      ctx.lineCap = 'round';
      const pad = (tx2 - tx3) * (k.isSpace ? 0.22 : 0.2);
      ctx.beginPath();
      ctx.moveTo(tx3 + pad, ty3 - 2.6);
      ctx.lineTo(tx2 - pad, ty2 - 2.6);
      ctx.stroke();
      ctx.restore();
    }

    // Home-row tactile bumps on F and J keys
    if (!impactFlash && (k.code === 'F' || k.code === 'J')) {
      const bumpW = (tx2 - tx3) * 0.26;
      const bumpX = (tx3 + tx2) * 0.5;
      const bumpY = (ty3 + ty2) * 0.5 - 5.2;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(bumpX - bumpW * 0.5, bumpY, bumpW, 2);
      ctx.restore();
    }

    // Pulsing spotlight ring around the exact target keycap
    if (!impactFlash && isTarget) {
      const pulse = 0.5 + 0.5 * Math.sin(this.rgbTime * 7.5);
      const ringColor = finger ? finger.color : '#ff7b29';
      ctx.save();
      ctx.strokeStyle = ringColor;
      ctx.globalAlpha = 0.55 + pulse * 0.4;
      ctx.lineWidth = 2.2 + pulse * 1.2;
      ctx.beginPath();
      ctx.moveTo(tx0 - 2, ty0 - 2);
      ctx.lineTo(tx1 + 2, ty1 - 2);
      ctx.lineTo(tx2 + 2, ty2 + 2);
      ctx.lineTo(tx3 - 2, ty3 + 2);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Shine-through RGB legend character
    const cx = (tx0 + tx1 + tx2 + tx3) * 0.25;
    const cy = (ty0 + ty1 + ty2 + ty3) * 0.25 + 0.5;
    const rowH = Math.max(12, ty3 - ty0);

    let displayText = k.label;
    if (k.isSpace) {
      displayText = isTarget ? 'SPASI' : targetCode || this.spaceDisplayChar || '';
    }

    if (displayText) {
      const isLong = displayText.length > 1;
      const fontSize = isLong
        ? Math.max(9, Math.round(rowH * 0.34))
        : Math.max(11, Math.round(rowH * 0.52));

      ctx.save();
      ctx.font = `800 ${fontSize}px "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (impactFlash) {
        ctx.fillStyle = targetGlow > 0.25 ? '#000000' : '#ffffff';
      } else if (targetGlow > 0.25) {
        ctx.fillStyle = '#ffffff';
      } else if (rgb.intensity > 0.14) {
        // Illuminated shine-through RGB legend (blended with crisp white for legibility)
        const lr = Math.round(rgb.r * 0.55 + 255 * 0.45);
        const lg = Math.round(rgb.g * 0.55 + 255 * 0.45);
        const lb = Math.round(rgb.b * 0.55 + 255 * 0.45);
        ctx.fillStyle = `rgb(${lr}, ${lg}, ${lb})`;
      } else {
        ctx.fillStyle = k.isMod ? 'rgba(218, 214, 224, 0.56)' : 'rgba(242, 238, 245, 0.85)';
      }

      ctx.fillText(displayText, cx, cy);

      if (k.isSpace && displayText) {
        const lineW = displayText.length > 1 ? 42 : 18;
        ctx.fillStyle = targetGlow > 0.25 ? '#ffffff' : 'rgba(255,255,255,0.45)';
        ctx.fillRect(cx - lineW * 0.5, cy + rowH * 0.28, lineW, 1.8);
      }
      ctx.restore();
    }
  }
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * clamped);
  const g = Math.round(ag + (bg - ag) * clamped);
  const bl = Math.round(ab + (bb - ab) * clamped);
  return `rgb(${r}, ${g}, ${bl})`;
}
