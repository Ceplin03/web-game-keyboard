/**
 * Procedural 2D companion pets sitting on the 2.5D keyboard bezel.
 * Kids earn Stars (⭐) by typing & defeating monsters to unlock new pets!
 */

export type PetId = 'mochi' | 'rex' | 'blitz' | 'draco' | 'nova';

export interface PetSpec {
  id: PetId;
  name: string;
  species: string;
  cost: number;
  primaryColor: string;
  accentColor: string;
  bellyColor: string;
  desc: string;
}

export const PETS: PetSpec[] = [
  {
    id: 'mochi',
    name: 'MOCHI',
    species: 'Kucing Cyber',
    cost: 0,
    primaryColor: '#fff5ec',
    accentColor: '#ff6a3d',
    bellyColor: '#ffd4c4',
    desc: 'Sahabat pemula yang ceria dan suka suara switch creamy.',
  },
  {
    id: 'rex',
    name: 'REX',
    species: 'Dino Mini',
    cost: 25,
    primaryColor: '#3ee089',
    accentColor: '#1b9e5a',
    bellyColor: '#c6ffd9',
    desc: 'Dino mungil yang melompat tinggi setiap kali kombo naik.',
  },
  {
    id: 'blitz',
    name: 'BLITZ',
    species: 'Robot Thock',
    cost: 55,
    primaryColor: '#56c2ff',
    accentColor: '#1d75d8',
    bellyColor: '#d9f2ff',
    desc: 'Robot pintar dengan antena RGB yang menyala mengikuti irama.',
  },
  {
    id: 'draco',
    name: 'DRACO',
    species: 'Naga Api',
    cost: 90,
    primaryColor: '#ff5d47',
    accentColor: '#ffbe2e',
    bellyColor: '#ffe6ad',
    desc: 'Naga kecil pemberani yang siap membakar monster kata!',
  },
  {
    id: 'nova',
    name: 'NOVA',
    species: 'Kucing Angkasa',
    cost: 140,
    primaryColor: '#a478ff',
    accentColor: '#4de4ff',
    bellyColor: '#ede4ff',
    desc: 'Penjelajah galaksi dengan helm bintang dan energi kosmik.',
  },
];

export type PetMood = 'idle' | 'happy' | 'hype' | 'oops' | 'celebrate';

export class KeyboardPet {
  public petId: PetId = 'mochi';
  private mood: PetMood = 'idle';
  private moodTimer = 0;
  private time = 0;
  private bounceY = 0;
  private bounceVel = 0;
  private squash = 1;
  private speechText = '';
  private speechTimer = 0;
  private attackRecoil = 0;

  public setPet(id: PetId): void {
    this.petId = id;
    this.triggerMood('celebrate', 'HALO!');
  }

  public triggerHit(combo: number): void {
    this.bounceVel = Math.min(-210, -135 - Math.min(combo, 20) * 3);
    this.squash = 1.24;
    this.attackRecoil = 1.0;
    if (combo >= 12) {
      this.mood = 'hype';
      this.moodTimer = 1.6;
    } else {
      this.mood = 'happy';
      this.moodTimer = 0.7;
    }
  }

  public triggerOops(): void {
    this.mood = 'oops';
    this.moodTimer = 0.9;
    this.bounceVel = -75;
    this.squash = 0.85;
    if (this.speechTimer <= 0) {
      this.say('COBA LAGI!', 1.1);
    }
  }

  public triggerCelebrate(text = 'HEBAT!'): void {
    this.triggerMood('celebrate', text);
  }

  private triggerMood(mood: PetMood, speech?: string): void {
    this.mood = mood;
    this.moodTimer = 1.8;
    this.bounceVel = -240;
    this.squash = 1.28;
    if (speech) this.say(speech, 1.8);
  }

  public say(text: string, duration = 1.6): void {
    this.speechText = text;
    this.speechTimer = duration;
  }

  public update(dt: number, combo: number): void {
    this.time += dt;

    if (this.moodTimer > 0) {
      this.moodTimer -= dt;
      if (this.moodTimer <= 0) {
        this.mood = combo >= 12 ? 'hype' : 'idle';
      }
    } else if (combo >= 12) {
      this.mood = 'hype';
    }

    if (this.speechTimer > 0) {
      this.speechTimer = Math.max(0, this.speechTimer - dt);
    }

    if (this.attackRecoil > 0) {
      this.attackRecoil = Math.max(0, this.attackRecoil - dt * 5.5);
    }

    // Springy bounce physics
    this.bounceVel += 920 * dt;
    this.bounceY += this.bounceVel * dt;
    if (this.bounceY > 0) {
      this.bounceY = 0;
      if (Math.abs(this.bounceVel) > 65) {
        this.bounceVel = -this.bounceVel * 0.25;
        this.squash = 0.84;
      } else {
        this.bounceVel = 0;
      }
    }
    this.squash += (1 - this.squash) * Math.min(1, dt * 14);
  }

  /** Returns the world anchor position (center of pet) above the keyboard top-left bezel. */
  public getAnchor(kbCenterX: number, kbTopWidth: number, kbTopY: number): { x: number; y: number } {
    const x = kbCenterX - kbTopWidth * 0.44;
    const y = kbTopY - 20;
    return { x, y };
  }

  public draw(
    ctx: CanvasRenderingContext2D,
    kbCenterX: number,
    kbTopWidth: number,
    kbTopY: number,
    impactFlash: boolean
  ): void {
    const spec = PETS.find((p) => p.id === this.petId) ?? PETS[0];
    const anchor = this.getAnchor(kbCenterX, kbTopWidth, kbTopY);
    const idleBob = Math.sin(this.time * 3.4) * 2.2;
    const px = anchor.x + this.attackRecoil * 8;
    const py = anchor.y + this.bounceY + idleBob;

    const sx = 2 - this.squash;
    const sy = this.squash;

    ctx.save();

    // Soft shadow on bezel
    if (!impactFlash) {
      ctx.fillStyle = 'rgba(12, 10, 14, 0.34)';
      ctx.beginPath();
      const shadowScale = Math.max(0.55, 1 + this.bounceY / 90);
      ctx.ellipse(anchor.x, kbTopY - 2, 20 * shadowScale, 5.5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(px, py);
    ctx.scale(sx, sy);

    // Draw species traits behind body (wings / tail / spikes)
    this.drawBackParts(ctx, spec);

    // Main rounded body
    ctx.fillStyle = impactFlash ? '#ffffff' : spec.primaryColor;
    ctx.strokeStyle = '#171615';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (spec.id === 'blitz') {
      drawRoundedBox(ctx, -20, -24, 40, 38, 11);
    } else {
      ctx.ellipse(0, -4, 21, 19, 0, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // Belly patch
    if (!impactFlash) {
      ctx.fillStyle = spec.bellyColor;
      ctx.beginPath();
      ctx.ellipse(0, 3, 12, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ears / Horns / Antenna
    this.drawTopParts(ctx, spec, impactFlash);

    // Eyes & Mouth based on mood
    this.drawFace(ctx, spec, impactFlash);

    // Nova space helmet visor ring
    if (spec.id === 'nova' && !impactFlash) {
      ctx.strokeStyle = 'rgba(77, 228, 255, 0.78)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -5, 25, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    // Speech bubble above pet
    if (this.speechTimer > 0 && this.speechText && !impactFlash) {
      const alpha = Math.min(1, this.speechTimer * 2.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 11px "Space Grotesk", sans-serif';
      const tw = ctx.measureText(this.speechText).width;
      const bw = tw + 18;
      const bh = 24;
      const bx = px - bw * 0.5;
      const by = py - 56;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#171615';
      ctx.lineWidth = 2;
      drawRoundedBox(ctx, bx, by, bw, bh, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#171615';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.speechText, px, by + bh * 0.5);
      ctx.restore();
    }
  }

  private drawBackParts(ctx: CanvasRenderingContext2D, spec: PetSpec): void {
    const wag = Math.sin(this.time * 7) * 0.25;
    if (spec.id === 'mochi' || spec.id === 'nova') {
      // Cute swishing tail
      ctx.save();
      ctx.translate(-16, 4);
      ctx.rotate(-0.4 + wag);
      ctx.fillStyle = spec.accentColor;
      ctx.strokeStyle = '#171615';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(-7, 0, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (spec.id === 'draco') {
      // Little dragon wings
      const flap = Math.sin(this.time * 11) * 4;
      ctx.fillStyle = spec.accentColor;
      ctx.strokeStyle = '#171615';
      ctx.lineWidth = 2.2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 16, -6);
        ctx.lineTo(side * 30, -18 + flap);
        ctx.lineTo(side * 24, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (spec.id === 'rex') {
      // Dino back spikes
      ctx.fillStyle = spec.accentColor;
      ctx.strokeStyle = '#171615';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 7 - 4, -20);
        ctx.lineTo(i * 7, -28);
        ctx.lineTo(i * 7 + 4, -20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  private drawTopParts(ctx: CanvasRenderingContext2D, spec: PetSpec, impactFlash: boolean): void {
    ctx.fillStyle = impactFlash ? '#ffffff' : spec.accentColor;
    ctx.strokeStyle = '#171615';
    ctx.lineWidth = 2.2;

    if (spec.id === 'mochi' || spec.id === 'nova') {
      // Cat ears
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 6, -20);
        ctx.lineTo(side * 16, -32);
        ctx.lineTo(side * 19, -15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (spec.id === 'blitz') {
      // Glowing antenna
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(0, -34);
      ctx.stroke();
      ctx.fillStyle = this.mood === 'hype' ? '#ffbe2e' : '#2ee59d';
      ctx.beginPath();
      ctx.arc(0, -36, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (spec.id === 'draco') {
      // Dragon horns
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 6, -20);
        ctx.lineTo(side * 13, -32);
        ctx.lineTo(side * 15, -18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  private drawFace(ctx: CanvasRenderingContext2D, spec: PetSpec, impactFlash: boolean): void {
    const eyeY = spec.id === 'blitz' ? -9 : -7;
    const blink = this.mood === 'idle' && Math.sin(this.time * 1.9) > 0.96;

    if (this.mood === 'hype' && !impactFlash) {
      // Cool star-shades for high combo!
      ctx.fillStyle = '#171615';
      drawRoundedBox(ctx, -15, eyeY - 5, 13, 9, 3);
      ctx.fill();
      drawRoundedBox(ctx, 2, eyeY - 5, 13, 9, 3);
      ctx.fill();
      ctx.fillRect(-3, eyeY - 3, 6, 2.5);
      // Glint on glasses
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-12, eyeY - 3, 4, 2);
      ctx.fillRect(5, eyeY - 3, 4, 2);
    } else if (this.mood === 'oops') {
      // Cute X / > < eyes
      ctx.strokeStyle = '#171615';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-11, eyeY - 3);
      ctx.lineTo(-5, eyeY);
      ctx.lineTo(-11, eyeY + 3);
      ctx.moveTo(11, eyeY - 3);
      ctx.lineTo(5, eyeY);
      ctx.lineTo(11, eyeY + 3);
      ctx.stroke();
    } else if (blink) {
      ctx.strokeStyle = '#171615';
      ctx.lineWidth = 2.2;
      for (const ex of [-8, 8]) {
        ctx.beginPath();
        ctx.moveTo(ex - 4, eyeY);
        ctx.lineTo(ex + 4, eyeY);
        ctx.stroke();
      }
    } else if (this.mood === 'celebrate' || this.mood === 'happy') {
      // Happy ^ ^ curved eyes
      ctx.strokeStyle = '#171615';
      ctx.lineWidth = 2.4;
      for (const ex of [-8, 8]) {
        ctx.beginPath();
        ctx.arc(ex, eyeY + 2, 4, Math.PI, 0);
        ctx.stroke();
      }
    } else {
      // Big sparkling eyes
      for (const ex of [-8, 8]) {
        ctx.fillStyle = '#171615';
        ctx.beginPath();
        ctx.arc(ex, eyeY, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 1.1, eyeY - 1.2, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rosy cheeks
    if (!impactFlash) {
      ctx.fillStyle = 'rgba(255, 110, 140, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-13, eyeY + 5, 3.5, 2, 0, 0, Math.PI * 2);
      ctx.ellipse(13, eyeY + 5, 3.5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth
    ctx.strokeStyle = '#171615';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (this.mood === 'oops') {
      ctx.arc(0, eyeY + 8, 2.5, 0, Math.PI * 2);
    } else if (this.mood === 'celebrate' || this.mood === 'hype') {
      ctx.arc(0, eyeY + 5, 4.5, 0, Math.PI);
    } else {
      ctx.arc(-2.2, eyeY + 5, 2.2, 0, Math.PI);
      ctx.arc(2.2, eyeY + 5, 2.2, 0, Math.PI);
    }
    ctx.stroke();
  }
}

function drawRoundedBox(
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
