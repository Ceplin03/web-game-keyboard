export interface LetterSlot {
  char: string;
  destroyed: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  dropDelay: number;
  dropTime: number;
  squashX: number;
  squashY: number;
  shake: number;
  crackAlpha: number;
  crackLines: Array<[number, number, number, number]>;
}

export class WordStage {
  public word = '';
  public nextWord = '';
  public queueWord = '';
  public letters: LetterSlot[] = [];
  public cursor = 0;
  public fontSize = 160;
  public baselineY = 300;
  public centerX = 600;
  private wordShake = 0;

  public setWord(word: string, nextWord: string, queueWord: string): void {
    this.word = word.toUpperCase();
    this.nextWord = nextWord.toUpperCase();
    this.queueWord = queueWord.toUpperCase();
    this.cursor = 0;
    this.wordShake = 0;

    this.letters = this.word.split('').map((char, idx) => ({
      char,
      destroyed: false,
      x: 0,
      y: 0,
      width: 90,
      height: 140,
      dropDelay: idx * 0.028,
      dropTime: 0,
      squashX: 1,
      squashY: 1,
      shake: 0,
      crackAlpha: 0,
      crackLines: generateCracks(),
    }));
  }

  public getCurrentLetter(): LetterSlot | null {
    return this.letters[this.cursor] ?? null;
  }

  public triggerMistake(): void {
    this.wordShake = 1.0;
    const active = this.getCurrentLetter();
    if (active) {
      active.shake = 1.0;
      active.squashX = 1.18;
      active.squashY = 0.86;
    }
  }

  public destroyCurrentLetter(): LetterSlot | null {
    const slot = this.getCurrentLetter();
    if (!slot) return null;
    slot.destroyed = true;
    this.cursor++;

    // Neighbor recoil squash/stretch for lively chain-reaction feel
    const next = this.letters[this.cursor];
    if (next) {
      next.squashX = 0.88;
      next.squashY = 1.16;
      next.crackAlpha = 0.85;
    }
    return slot;
  }

  public isWordComplete(): boolean {
    return this.letters.length > 0 && this.cursor >= this.letters.length;
  }

  public update(dt: number): void {
    if (this.wordShake > 0) this.wordShake = Math.max(0, this.wordShake - dt * 5.2);

    for (const l of this.letters) {
      l.dropTime += dt;
      l.squashX += (1 - l.squashX) * Math.min(1, dt * 14);
      l.squashY += (1 - l.squashY) * Math.min(1, dt * 14);
      if (l.shake > 0) l.shake = Math.max(0, l.shake - dt * 6);
      if (l.crackAlpha > 0) l.crackAlpha = Math.max(0, l.crackAlpha - dt * 1.6);
    }
  }

  public computeLayout(ctx: CanvasRenderingContext2D, width: number, kbTopY: number): void {
    this.centerX = width * 0.5;
    // Giant bold word sits right above the keyboard horizon
    const availH = Math.max(160, kbTopY - 125);
    const len = Math.max(3, this.word.length);
    const maxW = Math.min(width * 0.82, 920);
    const sizeByW = (maxW / (len * 0.72));
    const sizeByH = availH * 0.72;
    this.fontSize = Math.max(64, Math.min(205, Math.min(sizeByW, sizeByH)));
    this.baselineY = kbTopY - Math.max(22, this.fontSize * 0.14);

    ctx.save();
    ctx.font = `900 ${this.fontSize}px "Archivo Black", Impact, "Arial Black", sans-serif`;

    const letterGap = this.fontSize * 0.03;
    const widths = this.letters.map((l) => Math.max(this.fontSize * 0.42, ctx.measureText(l.char).width));
    const totalW = widths.reduce((a, b) => a + b, 0) + letterGap * Math.max(0, this.letters.length - 1);

    let cursorX = this.centerX - totalW * 0.5;
    for (let i = 0; i < this.letters.length; i++) {
      const l = this.letters[i];
      l.width = widths[i];
      l.height = this.fontSize * 0.78;
      l.x = cursorX + l.width * 0.5;
      l.y = this.baselineY - l.height * 0.5;
      cursorX += l.width + letterGap;
    }
    ctx.restore();
  }

  public draw(
    ctx: CanvasRenderingContext2D,
    impactFlash: boolean,
    comboHeat: number,
    hideWord: boolean
  ): void {
    if (hideWord) return;

    // 1. Upcoming word queue above the giant word (like video's stacked preview)
    this.drawQueuePreview(ctx, impactFlash, comboHeat);

    // 2. Giant 3D extruded letters
    const shakeOffsetX = this.wordShake > 0 ? Math.sin(this.wordShake * 42) * 10 * this.wordShake : 0;

    ctx.save();
    ctx.translate(shakeOffsetX, 0);
    ctx.font = `900 ${this.fontSize}px "Archivo Black", Impact, "Arial Black", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    // Draw outer letters first, center letters last so perspective extrusion overlaps cleanly
    const indices = this.letters.map((_, i) => i);
    indices.sort((a, b) => {
      const da = Math.abs(this.letters[a].x - this.centerX);
      const db = Math.abs(this.letters[b].x - this.centerX);
      return db - da;
    });

    for (const i of indices) {
      const l = this.letters[i];
      if (l.destroyed) continue;
      const isCurrent = i === this.cursor;
      this.drawSingleLetter3D(ctx, l, isCurrent, impactFlash, comboHeat);
    }

    ctx.restore();
  }

  private drawQueuePreview(
    ctx: CanvasRenderingContext2D,
    impactFlash: boolean,
    comboHeat: number
  ): void {
    const topBase = Math.max(54, this.baselineY - this.fontSize * 0.92);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (this.queueWord) {
      ctx.font = '800 13px "Space Grotesk", sans-serif';
      ctx.fillStyle = impactFlash
        ? 'rgba(255,255,255,0.75)'
        : comboHeat > 0.55
          ? 'rgba(244, 239, 232, 0.45)'
          : 'rgba(23, 22, 21, 0.36)';
      ctx.fillText(this.queueWord, this.centerX, topBase - 24);
    }

    if (this.nextWord) {
      ctx.font = '800 21px "Space Grotesk", sans-serif';
      ctx.fillStyle = impactFlash
        ? '#ffffff'
        : comboHeat > 0.55
          ? 'rgba(244, 239, 232, 0.85)'
          : 'rgba(23, 22, 21, 0.72)';
      ctx.fillText(this.nextWord, this.centerX, topBase);
    }

    ctx.restore();
  }

  private drawSingleLetter3D(
    ctx: CanvasRenderingContext2D,
    l: LetterSlot,
    isCurrent: boolean,
    impactFlash: boolean,
    comboHeat: number
  ): void {
    // Bouncy drop-in entrance
    const rawT = Math.max(0, Math.min(1, (l.dropTime - l.dropDelay) / 0.24));
    const easedDrop = easeOutBack(rawT);
    const dropOffsetY = (1 - easedDrop) * -55;
    const dropScale = 0.72 + 0.28 * easedDrop;

    const sx = l.squashX * dropScale;
    const sy = l.squashY * dropScale;
    const jitterX = l.shake > 0 ? Math.sin(l.shake * 55) * 6 * l.shake : 0;

    const anchorX = l.x + jitterX;
    const anchorY = this.baselineY + dropOffsetY;

    // 1. Soft floor contact shadow
    if (!impactFlash && rawT > 0.15) {
      ctx.save();
      const shadowAlpha = 0.28 * rawT;
      ctx.fillStyle = `rgba(18, 15, 13, ${shadowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(
        anchorX,
        this.baselineY + 6,
        l.width * 0.54 * sx,
        Math.max(8, this.fontSize * 0.08),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.scale(sx, sy);

    // Perspective extrusion vector points toward center horizon
    const dirX = ((this.centerX - l.x) / Math.max(300, this.centerX)) * 18;
    const dirY = -12;
    const layers = 14;

    // 2. 3D Extruded depth slices (back to front)
    for (let step = layers; step >= 1; step--) {
      const f = step / layers;
      const ox = dirX * f;
      const oy = dirY * f;

      if (impactFlash) {
        ctx.fillStyle = step === layers ? '#111111' : '#ff9152';
      } else {
        const shade = Math.round(16 + (1 - f) * 26);
        if (isCurrent && comboHeat > 0.35 && step <= 3) {
          ctx.fillStyle = `rgb(${shade + Math.round(comboHeat * 90)}, ${shade + 10}, ${shade})`;
        } else {
          ctx.fillStyle = `rgb(${shade}, ${shade - 1}, ${shade})`;
        }
      }
      ctx.fillText(l.char, ox, oy);
    }

    // 3. Front face with studio vertical gradient
    if (impactFlash) {
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#111111';
      ctx.strokeText(l.char, 0, 0);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(l.char, 0, 0);
    } else {
      const faceGrad = ctx.createLinearGradient(0, -l.height, 0, 4);
      if (isCurrent) {
        faceGrad.addColorStop(0, '#5a5552');
        faceGrad.addColorStop(0.55, '#343130');
        faceGrad.addColorStop(1, '#1d1b1b');
      } else {
        faceGrad.addColorStop(0, '#4c4947');
        faceGrad.addColorStop(0.55, '#2b2928');
        faceGrad.addColorStop(1, '#181717');
      }
      ctx.fillStyle = faceGrad;
      ctx.fillText(l.char, 0, 0);

      // Crisp specular rim on front face
      ctx.lineWidth = isCurrent ? 2 : 1.2;
      ctx.strokeStyle = isCurrent
        ? `rgba(255, 118, 56, ${0.38 + comboHeat * 0.45})`
        : 'rgba(255, 255, 255, 0.12)';
      ctx.strokeText(l.char, 0, 0);

      // Subtle glowing orange fracture lines when active letter is under high heat / neighbor hit
      if ((isCurrent && comboHeat > 0.2) || l.crackAlpha > 0.05) {
        const alpha = Math.max(l.crackAlpha, isCurrent ? comboHeat * 0.55 : 0);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 84, 24, ${alpha})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (const [x1, y1, x2, y2] of l.crackLines) {
          ctx.moveTo(x1 * l.width * 0.4, -l.height * 0.5 + y1 * l.height * 0.4);
          ctx.lineTo(x2 * l.width * 0.4, -l.height * 0.5 + y2 * l.height * 0.4);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }
}

function generateCracks(): Array<[number, number, number, number]> {
  const lines: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 4; i++) {
    const sx = (Math.random() - 0.5) * 0.8;
    const sy = (Math.random() - 0.5) * 0.8;
    const mx = sx + (Math.random() - 0.5) * 0.55;
    const my = sy + (Math.random() - 0.5) * 0.55;
    lines.push([sx, sy, mx, my]);
  }
  return lines;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
