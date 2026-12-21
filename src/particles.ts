/**
 * Lightweight, high-juice 2.5D FX & particle system:
 * - Extruded 3D-like fracture shards with glowing orange inner edges + floor bounce
 * - Diagonal Slice (real clipped 3D letter halves sliding apart with glowing seam)
 * - Gravity Crush (rapid floor pancake squash -> horizontal burst)
 * - Floor Cracks (perspective branching cracks with cooling ember core)
 * - Keycap Flow Lines (energy arc from pressed keycap to target letter)
 * - Flying 3D keycap projectiles, comic dust puffs, shockwaves, slashes, confetti & callouts
 */

export type DestructionStyle = 'shatter' | 'slice' | 'crush';

export interface Shard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  pts: Array<[number, number]>;
  depth: number;
  life: number;
  maxLife: number;
  bounces: number;
  hot: boolean;
}

export interface SlicedHalf {
  char: string;
  fontSize: number;
  x: number;
  y: number; // baseline y
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  cutAngle: number;
  side: -1 | 1;
  life: number;
  maxLife: number;
  bounces: number;
}

export interface CrushAnim {
  char: string;
  fontSize: number;
  x: number;
  baselineY: number;
  width: number;
  height: number;
  progress: number; // 0..1 over duration
  duration: number;
}

export interface FloorCrack {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  branches: Array<Array<[number, number]>>; // polylines in local space
}

export interface FlowLine {
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  life: number;
  maxLife: number;
}

export interface FlyingKeycap {
  char: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  life: number;
  maxLife: number;
  glow: boolean;
}

export interface DustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  blobs: Array<{ dx: number; dy: number; r: number }>;
  isError: boolean;
}

export interface ShockRing {
  x: number;
  y: number;
  rx: number;
  maxRx: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

export interface SlashFx {
  x: number;
  y: number;
  angle: number;
  length: number;
  life: number;
  maxLife: number;
  kind: 'slash' | 'starburst' | 'bolt';
}

export interface FloatingText {
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  rot: number;
  life: number;
  maxLife: number;
  style: 'score' | 'comic' | 'hype';
}

export interface Confetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  flip: number;
  vflip: number;
  color: string;
  life: number;
  maxLife: number;
}

const CONFETTI_COLORS = ['#ff4a1c', '#ff9e2c', '#ff3b8d', '#ffffff', '#ffd43b', '#ff6b4a'];

export class FxSystem {
  public shards: Shard[] = [];
  public slicedHalves: SlicedHalf[] = [];
  public crushes: CrushAnim[] = [];
  public floorCracks: FloorCrack[] = [];
  public flowLines: FlowLine[] = [];
  public keycaps: FlyingKeycap[] = [];
  public dusts: DustPuff[] = [];
  public rings: ShockRing[] = [];
  public slashes: SlashFx[] = [];
  public texts: FloatingText[] = [];
  public confetti: Confetti[] = [];

  private readonly maxShards = 120;
  private readonly maxConfetti = 180;
  private readonly maxFloorCracks = 8;

  public clear(): void {
    this.shards.length = 0;
    this.slicedHalves.length = 0;
    this.crushes.length = 0;
    this.floorCracks.length = 0;
    this.flowLines.length = 0;
    this.keycaps.length = 0;
    this.dusts.length = 0;
    this.rings.length = 0;
    this.slashes.length = 0;
    this.texts.length = 0;
    this.confetti.length = 0;
  }

  /** Fracture a giant 3D letter into tumbling extruded shards */
  public spawnLetterShatter(
    x: number,
    y: number,
    letterW: number,
    letterH: number,
    intensity = 1,
    horizontalBias = false
  ): void {
    const count = Math.round((horizontalBias ? 9 : 7) + Math.random() * 4 * intensity);
    for (let i = 0; i < count; i++) {
      if (this.shards.length >= this.maxShards) this.shards.shift();

      const ox = (Math.random() - 0.5) * letterW * 0.72;
      const oy = horizontalBias
        ? (Math.random() - 0.2) * letterH * 0.28
        : (Math.random() - 0.5) * letterH * 0.72;
      const size = (10 + Math.random() * 18) * (0.85 + intensity * 0.25);

      const verts = 4 + (Math.random() > 0.5 ? 1 : 0);
      const pts: Array<[number, number]> = [];
      for (let v = 0; v < verts; v++) {
        const a = (v / verts) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
        const r = size * (0.55 + Math.random() * 0.6);
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }

      const dirSign = ox >= 0 ? 1 : -1;
      const spreadX = horizontalBias
        ? dirSign * (240 + Math.random() * 340)
        : (ox / Math.max(1, letterW)) * 420 + (Math.random() - 0.5) * 280;
      const launchY = horizontalBias
        ? -120 - Math.random() * 210
        : -180 - Math.random() * 340 * intensity;

      this.shards.push({
        x: x + ox,
        y: y + oy,
        vx: spreadX,
        vy: launchY,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        pts,
        depth: 6 + Math.random() * 7,
        life: 1.0,
        maxLife: 1.1 + Math.random() * 0.55,
        bounces: 0,
        hot: Math.random() < 0.72,
      });
    }
  }

  /** Diagonal Slice: splits the giant 3D letter into 2 clipped halves that slide & tumble apart */
  public spawnDiagonalSlice(
    char: string,
    fontSize: number,
    x: number,
    baselineY: number
  ): void {
    if (this.slicedHalves.length > 16) this.slicedHalves.splice(0, 2);

    const cutAngle = (Math.random() > 0.5 ? -1 : 1) * (0.38 + Math.random() * 0.26);
    const cos = Math.cos(cutAngle);
    const sin = Math.sin(cutAngle);

    // Glowing diagonal slash right across the center of the letter
    this.slashes.push({
      x,
      y: baselineY - fontSize * 0.38,
      angle: cutAngle,
      length: fontSize * 1.15,
      life: 0.24,
      maxLife: 0.24,
      kind: 'slash',
    });

    ([-1, 1] as const).forEach((side) => {
      // Top-left / bottom-right separation impulse
      const slideSpeed = 190 + Math.random() * 70;
      const normalX = -sin * side;
      const normalY = cos * side;

      this.slicedHalves.push({
        char,
        fontSize,
        x: x + normalX * 4,
        y: baselineY + normalY * 4,
        vx: cos * side * slideSpeed + normalX * 80,
        vy: sin * side * slideSpeed - (side === -1 ? 210 : 80),
        rot: 0,
        vrot: side * (2.6 + Math.random() * 2.4),
        cutAngle,
        side,
        life: 0.92,
        maxLife: 0.92,
        bounces: 0,
      });
    });
  }

  /** Gravity Crush: rapidly pancakes the letter onto the floor, then explodes horizontally */
  public spawnGravityCrush(
    char: string,
    fontSize: number,
    x: number,
    baselineY: number,
    width: number,
    height: number
  ): void {
    if (this.crushes.length > 8) this.crushes.shift();
    this.crushes.push({
      char,
      fontSize,
      x,
      baselineY,
      width,
      height,
      progress: 0,
      duration: 0.11,
    });
  }

  /** Perspective branching crack left on the studio floor behind the keyboard */
  public spawnFloorCrack(x: number, y: number, scale = 1): void {
    if (this.floorCracks.length >= this.maxFloorCracks) this.floorCracks.shift();

    const branches: Array<Array<[number, number]>> = [];
    const branchCount = 5 + Math.floor(Math.random() * 3);
    for (let b = 0; b < branchCount; b++) {
      const baseAngle = (b / branchCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const pts: Array<[number, number]> = [[0, 0]];
      let px = 0;
      let py = 0;
      const segs = 3 + Math.floor(Math.random() * 2);
      for (let s = 0; s < segs; s++) {
        const step = (20 + Math.random() * 26) * scale;
        const jitter = baseAngle + (Math.random() - 0.5) * 0.65;
        px += Math.cos(jitter) * step;
        // Squash Y to match perspective floor plane!
        py += Math.sin(jitter) * step * 0.26;
        pts.push([px, py]);
      }
      branches.push(pts);
    }

    this.floorCracks.push({
      x,
      y,
      life: 2.6,
      maxLife: 2.6,
      branches,
    });
  }

  /** Curving energy streak connecting the pressed keycap to the target giant letter */
  public spawnFlowLine(x0: number, y0: number, x1: number, y1: number): void {
    if (this.flowLines.length > 18) this.flowLines.shift();
    const midX = (x0 + x1) * 0.5 + (x1 - x0) * 0.14 + (Math.random() - 0.5) * 36;
    const midY = Math.min(y0, y1) + Math.abs(y0 - y1) * 0.35 - 24;
    this.flowLines.push({
      x0,
      y0,
      cx: midX,
      cy: midY,
      x1,
      y1,
      life: 0.22,
      maxLife: 0.22,
    });
  }

  /** Launch a spinning 3D keycap from the pressed key toward the letter or foreground */
  public spawnFlyingKeycap(
    char: string,
    startX: number,
    startY: number,
    targetX: number,
    targetY: number,
    glow = true
  ): void {
    if (this.keycaps.length > 24) this.keycaps.shift();
    const dx = targetX - startX;
    const dy = targetY - startY;
    this.keycaps.push({
      char: char.toUpperCase(),
      x: startX,
      y: startY,
      vx: dx * 1.4 + (Math.random() - 0.5) * 180,
      vy: Math.min(-340, dy * 1.9 - 140),
      rot: (Math.random() - 0.5) * 0.6,
      vrot: (Math.random() - 0.5) * 11,
      size: 36 + Math.random() * 10,
      life: 0.72,
      maxLife: 0.72,
      glow,
    });
  }

  /** Spawn cel-shaded cartoon smoke/dust puff */
  public spawnDust(x: number, y: number, count = 2, isError = false): void {
    for (let i = 0; i < count; i++) {
      if (this.dusts.length > 36) this.dusts.shift();
      const blobs = [
        { dx: -10, dy: 4, r: 0.72 },
        { dx: 0, dy: -4, r: 1.0 },
        { dx: 11, dy: 3, r: 0.78 },
      ];
      this.dusts.push({
        x: x + (Math.random() - 0.5) * 34,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 90,
        vy: -28 - Math.random() * 48,
        radius: 10,
        maxRadius: isError ? 18 : 26 + Math.random() * 14,
        life: 0.52,
        maxLife: 0.52,
        blobs,
        isError,
      });
    }
  }

  public spawnShockRing(x: number, y: number, maxRx = 160, color = '#ff4a1c', lineWidth = 4): void {
    if (this.rings.length > 20) this.rings.shift();
    this.rings.push({
      x,
      y,
      rx: 14,
      maxRx,
      life: 0.42,
      maxLife: 0.42,
      color,
      lineWidth,
    });
  }

  public spawnSlash(x: number, y: number, kind: 'slash' | 'starburst' | 'bolt' = 'slash'): void {
    if (this.slashes.length > 20) this.slashes.shift();
    this.slashes.push({
      x,
      y,
      angle: (Math.random() - 0.5) * 1.4 - 0.35,
      length: kind === 'slash' ? 140 + Math.random() * 70 : 65 + Math.random() * 35,
      life: kind === 'starburst' ? 0.24 : 0.2,
      maxLife: kind === 'starburst' ? 0.24 : 0.2,
      kind,
    });
  }

  public spawnText(
    text: string,
    x: number,
    y: number,
    style: 'score' | 'comic' | 'hype' = 'score'
  ): void {
    if (this.texts.length > 28) this.texts.shift();
    this.texts.push({
      text,
      x,
      y,
      vx: style === 'comic' ? (Math.random() - 0.5) * 45 : (Math.random() - 0.5) * 20,
      vy: style === 'hype' ? -65 : style === 'comic' ? -55 : -95,
      scale: 0.25,
      rot: style === 'comic' ? (Math.random() - 0.5) * 0.35 : style === 'hype' ? -0.08 : 0,
      life: style === 'hype' ? 0.95 : style === 'comic' ? 0.65 : 0.72,
      maxLife: style === 'hype' ? 0.95 : style === 'comic' ? 0.65 : 0.72,
      style,
    });
  }

  public spawnConfetti(x: number, y: number, count = 26, spread = 420): void {
    for (let i = 0; i < count; i++) {
      if (this.confetti.length >= this.maxConfetti) this.confetti.shift();
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.2;
      const speed = 160 + Math.random() * spread;
      this.confetti.push({
        x: x + (Math.random() - 0.5) * 90,
        y: y + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        w: 6 + Math.random() * 7,
        h: 10 + Math.random() * 10,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
        flip: Math.random() * Math.PI,
        vflip: 6 + Math.random() * 10,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        life: 1.5 + Math.random() * 0.9,
        maxLife: 2.2,
      });
    }
  }

  public update(dt: number, floorY: number): void {
    const gravity = 1520;

    // Shards
    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      s.life -= dt / s.maxLife;
      if (s.life <= 0) {
        this.shards.splice(i, 1);
        continue;
      }
      s.vy += gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.vrot * dt;

      if (s.y > floorY) {
        s.y = floorY;
        if (s.bounces < 2 && Math.abs(s.vy) > 90) {
          s.vy = -s.vy * 0.42;
          s.vx *= 0.72;
          s.vrot *= 0.65;
          s.bounces++;
        } else {
          s.vy = 0;
          s.vx *= Math.pow(0.08, dt);
          s.vrot *= Math.pow(0.05, dt);
        }
      }
    }

    // Sliced letter halves
    for (let i = this.slicedHalves.length - 1; i >= 0; i--) {
      const h = this.slicedHalves[i];
      h.life -= dt;
      if (h.life <= 0) {
        this.slicedHalves.splice(i, 1);
        continue;
      }
      h.vy += gravity * 0.95 * dt;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.rot += h.vrot * dt;

      if (h.y > floorY + 12) {
        h.y = floorY + 12;
        if (h.bounces < 1 && Math.abs(h.vy) > 100) {
          h.vy = -h.vy * 0.34;
          h.vx *= 0.65;
          h.vrot *= 0.55;
          h.bounces++;
        } else {
          h.vy = 0;
          h.vx *= Math.pow(0.1, dt);
          h.vrot *= Math.pow(0.1, dt);
        }
      }
    }

    // Gravity Crush animations -> burst horizontally on finish
    for (let i = this.crushes.length - 1; i >= 0; i--) {
      const c = this.crushes[i];
      c.progress += dt / c.duration;
      if (c.progress >= 1) {
        this.spawnLetterShatter(c.x, c.baselineY - 14, c.width * 1.3, c.height * 0.35, 1.15, true);
        this.spawnDust(c.x - c.width * 0.45, c.baselineY - 4, 2, false);
        this.spawnDust(c.x + c.width * 0.45, c.baselineY - 4, 2, false);
        this.spawnFloorCrack(c.x, c.baselineY + 4, 0.95);
        this.spawnShockRing(c.x, c.baselineY + 4, 185, '#ff4a1c', 4.5);
        this.crushes.splice(i, 1);
      }
    }

    // Floor Cracks
    for (let i = this.floorCracks.length - 1; i >= 0; i--) {
      this.floorCracks[i].life -= dt;
      if (this.floorCracks[i].life <= 0) this.floorCracks.splice(i, 1);
    }

    // Flow Lines
    for (let i = this.flowLines.length - 1; i >= 0; i--) {
      this.flowLines[i].life -= dt;
      if (this.flowLines[i].life <= 0) this.flowLines.splice(i, 1);
    }

    // Flying keycaps
    for (let i = this.keycaps.length - 1; i >= 0; i--) {
      const k = this.keycaps[i];
      k.life -= dt;
      if (k.life <= 0) {
        this.keycaps.splice(i, 1);
        continue;
      }
      k.vy += 1280 * dt;
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.rot += k.vrot * dt;
    }

    // Dust puffs
    for (let i = this.dusts.length - 1; i >= 0; i--) {
      const d = this.dusts[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.dusts.splice(i, 1);
        continue;
      }
      const p = 1 - d.life / d.maxLife;
      d.radius = d.maxRadius * (0.35 + 0.65 * easeOutCubic(p));
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vx *= Math.pow(0.2, dt);
      d.vy *= Math.pow(0.3, dt);
    }

    // Shock rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const p = 1 - r.life / r.maxLife;
      r.rx = 16 + (r.maxRx - 16) * easeOutCubic(p);
    }

    // Slashes
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }

    // Floating texts
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.texts.splice(i, 1);
        continue;
      }
      const p = 1 - t.life / t.maxLife;
      t.scale = p < 0.2 ? easeOutBack(p / 0.2) : 1;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vy *= Math.pow(0.18, dt);
    }

    // Confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life -= dt;
      if (c.life <= 0) {
        this.confetti.splice(i, 1);
        continue;
      }
      c.vy += 680 * dt;
      c.vx *= Math.pow(0.45, dt);
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      c.flip += c.vflip * dt;
    }
  }

  /** Draw floor cracks & shockwave rings (behind giant letters) */
  public drawFloorRings(ctx: CanvasRenderingContext2D, impactFlash: boolean): void {
    // 1. Perspective branching floor cracks
    for (const fc of this.floorCracks) {
      const t = fc.life / fc.maxLife;
      const fade = Math.min(1, t * 2.2);
      const emberHeat = Math.max(0, (t - 0.55) / 0.45);

      ctx.save();
      ctx.translate(fc.x, fc.y);
      ctx.globalAlpha = fade * 0.78;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Dark fracture fissure
      ctx.strokeStyle = impactFlash ? '#111111' : 'rgba(22, 18, 16, 0.75)';
      ctx.lineWidth = 3.2;
      for (const pts of fc.branches) {
        ctx.beginPath();
        pts.forEach(([px, py], idx) => {
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }

      // Cooling molten-orange inner glow right after impact
      if (emberHeat > 0.02) {
        ctx.strokeStyle = impactFlash
          ? `rgba(255, 255, 255, ${emberHeat})`
          : `rgba(255, 86, 26, ${emberHeat * 0.95})`;
        ctx.lineWidth = 1.6;
        for (const pts of fc.branches) {
          ctx.beginPath();
          pts.forEach(([px, py], idx) => {
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 2. Concentric shockwave rings
    for (const r of this.rings) {
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.strokeStyle = impactFlash ? `rgba(255,255,255,${alpha})` : r.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = r.lineWidth * alpha + 1;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.rx, r.rx * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  /** Draw shards, sliced halves, crush pancakes, flow lines, dust, slashes, confetti & callouts */
  public drawForeground(ctx: CanvasRenderingContext2D, impactFlash: boolean): void {
    // 1. Gravity Crush rapid pancake animation
    for (const c of this.crushes) {
      const p = Math.min(1, c.progress);
      const ease = p * p; // accelerating slam down
      const sx = 1 + ease * 0.62;
      const sy = Math.max(0.14, 1 - ease * 0.86);

      ctx.save();
      ctx.translate(c.x, c.baselineY);
      ctx.scale(sx, sy);
      ctx.font = `900 ${c.fontSize}px "Archivo Black", Impact, "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';

      // Glowing orange compression rim
      ctx.fillStyle = impactFlash ? '#ffffff' : '#ff4d1c';
      ctx.fillText(c.char, 0, -6);

      ctx.fillStyle = impactFlash ? '#111111' : '#262426';
      ctx.fillText(c.char, 0, 0);
      ctx.strokeStyle = '#ff6d2e';
      ctx.lineWidth = 3;
      ctx.strokeText(c.char, 0, 0);
      ctx.restore();
    }

    // 2. Diagonal Sliced letter halves
    for (const h of this.slicedHalves) {
      const alpha = Math.min(1, (h.life / h.maxLife) * 2.2);
      const midOffset = -h.fontSize * 0.36;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(h.x, h.y + midOffset);
      ctx.rotate(h.rot);

      // Clip to one half-plane along the diagonal cut angle
      ctx.save();
      ctx.rotate(h.cutAngle);
      ctx.beginPath();
      const big = h.fontSize * 1.6;
      if (h.side === -1) {
        ctx.rect(-big, -big, big * 2, big);
      } else {
        ctx.rect(-big, 0, big * 2, big);
      }
      ctx.clip();
      ctx.rotate(-h.cutAngle);

      ctx.font = `900 ${h.fontSize}px "Archivo Black", Impact, "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';

      // Extruded molten-orange back edge
      ctx.fillStyle = impactFlash ? '#ffffff' : '#ff4516';
      ctx.fillText(h.char, 4, -midOffset - 7);

      // Dark 3D front face
      ctx.fillStyle = impactFlash ? '#111111' : '#282628';
      ctx.fillText(h.char, 0, -midOffset);

      ctx.strokeStyle = impactFlash ? '#ffffff' : 'rgba(255, 118, 56, 0.7)';
      ctx.lineWidth = 2;
      ctx.strokeText(h.char, 0, -midOffset);
      ctx.restore();

      // Glowing orange hot cut-seam highlight right along the diagonal slice edge
      ctx.rotate(h.cutAngle);
      ctx.strokeStyle = impactFlash ? '#ffffff' : '#ff6b26';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-h.fontSize * 0.34, 0);
      ctx.lineTo(h.fontSize * 0.34, 0);
      ctx.stroke();

      ctx.restore();
    }

    // 3. Keycap-to-letter Energy Flow Lines
    for (const fl of this.flowLines) {
      const t = fl.life / fl.maxLife;
      ctx.save();
      ctx.lineCap = 'round';

      // Soft outer orange arc
      ctx.strokeStyle = impactFlash
        ? `rgba(255, 255, 255, ${t * 0.9})`
        : `rgba(255, 86, 28, ${t * 0.72})`;
      ctx.lineWidth = 5 * t + 1;
      ctx.beginPath();
      ctx.moveTo(fl.x0, fl.y0);
      ctx.quadraticCurveTo(fl.cx, fl.cy, fl.x1, fl.y1);
      ctx.stroke();

      // Crisp inner white core
      ctx.strokeStyle = `rgba(255, 248, 240, ${t * 0.92})`;
      ctx.lineWidth = 2 * t + 0.5;
      ctx.stroke();

      // Travelling spark dot near the destination
      const prog = 1 - t;
      const inv = 1 - prog;
      const sx = inv * inv * fl.x0 + 2 * inv * prog * fl.cx + prog * prog * fl.x1;
      const sy = inv * inv * fl.y0 + 2 * inv * prog * fl.cy + prog * prog * fl.y1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5 * t + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Extruded letter shards
    for (const s of this.shards) {
      const alpha = Math.min(1, s.life * 2.2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);

      ctx.beginPath();
      s.pts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px + s.depth * 0.55, py + s.depth);
        else ctx.lineTo(px + s.depth * 0.55, py + s.depth);
      });
      ctx.closePath();
      ctx.fillStyle = impactFlash ? '#ffffff' : s.hot ? '#ff3d0e' : '#121112';
      ctx.fill();

      ctx.beginPath();
      s.pts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = impactFlash ? '#111111' : '#262426';
      ctx.fill();

      if (s.hot && !impactFlash) {
        ctx.strokeStyle = '#ff6a2b';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Cel-shaded cartoon dust puffs
    for (const d of this.dusts) {
      const alpha = Math.min(1, (d.life / d.maxLife) * 1.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(d.x, d.y);

      ctx.fillStyle = impactFlash ? '#ffffff' : '#1b1918';
      for (const b of d.blobs) {
        ctx.beginPath();
        ctx.arc(b.dx * (d.radius / 20), b.dy * (d.radius / 20), d.radius * b.r + 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = impactFlash ? '#ff5a1f' : d.isError ? '#9e9790' : '#ece7df';
      for (const b of d.blobs) {
        ctx.beginPath();
        ctx.arc(b.dx * (d.radius / 20), b.dy * (d.radius / 20), d.radius * b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Slashes, starbursts & bolts
    for (const sl of this.slashes) {
      const t = sl.life / sl.maxLife;
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.globalAlpha = Math.min(1, t * 1.4);

      if (sl.kind === 'slash') {
        ctx.rotate(sl.angle);
        ctx.fillStyle = impactFlash ? '#ffffff' : '#ff521c';
        ctx.beginPath();
        ctx.moveTo(-sl.length, 0);
        ctx.quadraticCurveTo(0, -14 * t, sl.length, 0);
        ctx.quadraticCurveTo(0, 14 * t, -sl.length, 0);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-sl.length * 0.7, 0);
        ctx.quadraticCurveTo(0, -5 * t, sl.length * 0.7, 0);
        ctx.quadraticCurveTo(0, 5 * t, -sl.length * 0.7, 0);
        ctx.fill();
      } else if (sl.kind === 'starburst') {
        const spikes = 8;
        const outerR = sl.length * (1.2 - t * 0.4);
        const innerR = outerR * 0.34;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const a = (i / (spikes * 2)) * Math.PI * 2 + sl.angle;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = impactFlash ? '#ffffff' : '#ff551e';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        ctx.strokeStyle = impactFlash ? '#ffffff' : '#ff551e';
        ctx.lineWidth = 4.5 * t + 1;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.lineTo(-14, -18);
        ctx.lineTo(8, -28);
        ctx.lineTo(-10, -64);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Confetti
    for (const c of this.confetti) {
      const alpha = Math.min(1, c.life * 2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.scale(1, Math.cos(c.flip));
      ctx.fillStyle = impactFlash ? '#ffffff' : c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }

    // 8. Flying 3D keycaps
    for (const k of this.keycaps) {
      const alpha = Math.min(1, (k.life / k.maxLife) * 2.2);
      const half = k.size * 0.5;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(k.x, k.y);
      ctx.rotate(k.rot);

      ctx.fillStyle = impactFlash ? '#ffffff' : k.glow ? '#c82d08' : '#141314';
      roundRect(ctx, -half, -half + 6, k.size, k.size, 7);
      ctx.fill();

      ctx.fillStyle = impactFlash ? '#090909' : k.glow ? '#ff521c' : '#2c2a2c';
      roundRect(ctx, -half, -half, k.size, k.size, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = `800 ${Math.round(k.size * 0.54)}px "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(k.char, 0, 1);
      ctx.restore();
    }

    // 9. Comic callouts & floating score popups
    for (const t of this.texts) {
      const alpha = Math.min(1, (t.life / t.maxLife) * 2.1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(t.x, t.y);
      ctx.rotate(t.rot);
      ctx.scale(t.scale, t.scale);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (t.style === 'comic') {
        ctx.font = '900 28px "Archivo Black", Impact, sans-serif';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#171615';
        ctx.strokeText(t.text, 0, 0);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(t.text, 0, 0);
      } else if (t.style === 'hype') {
        ctx.font = '900 34px "Archivo Black", Impact, sans-serif';
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#171615';
        ctx.strokeText(t.text, 0, 0);
        ctx.fillStyle = '#ff541e';
        ctx.fillText(t.text, 0, 0);
      } else {
        ctx.font = '900 24px "Archivo Black", Impact, sans-serif';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#171615';
        ctx.strokeText(t.text, 0, 0);
        ctx.fillStyle = '#ff5a22';
        ctx.fillText(t.text, 0, 0);
      }
      ctx.restore();
    }
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
