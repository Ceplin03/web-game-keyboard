/**
 * Kid-friendly Adventure / Monster Battle mode ("PETUALANGAN"):
 * - Progressive Islands (Pulau 01-06) teaching Home Row -> Top Row -> Bottom Row -> Full Words.
 * - Emoji + Word monsters descend gently toward the keyboard's energy shield.
 * - Typing shoots colorful star-lasers directly from the pressed 2.5D keycap to the locked monster!
 * - Wave 3 features a fun Boss with an HP bar + knockback per completed word.
 * - Defeating the Boss unlocks a 10s "HUJAN BINTANG" coin-harvest bonus round!
 */

export interface AdventureWordItem {
  word: string;
  emoji: string;
}

export interface AdventureWorld {
  id: number;
  code: string;
  name: string;
  subtitle: string;
  focusKeys: string;
  bossName: string;
  bossEmoji: string;
  bossColor: string;
  baseSpeed: number; // px/sec
  maxConcurrent: number;
  wave1Count: number;
  wave2Count: number;
  bossHp: number;
  items: AdventureWordItem[];
}

export const ADVENTURE_WORLDS: AdventureWorld[] = [
  {
    id: 1,
    code: 'P1',
    name: 'PULAU HOME ROW',
    subtitle: 'Latihan jari dasar A S D F J K L sambil lawan Slime Jelly!',
    focusKeys: 'A S D F J K L',
    bossName: 'SLIME JELLY',
    bossEmoji: '🟢',
    bossColor: '#2ee59d',
    baseSpeed: 22,
    maxConcurrent: 2,
    wave1Count: 7,
    wave2Count: 8,
    bossHp: 4,
    items: [
      { word: 'ADA', emoji: '✨' },
      { word: 'JALA', emoji: '🕸️' },
      { word: 'LADA', emoji: '🌶️' },
      { word: 'KAKA', emoji: '🦜' },
      { word: 'SAPA', emoji: '👋' },
      { word: 'ASAL', emoji: '🌱' },
      { word: 'JASA', emoji: '🤝' },
      { word: 'DADA', emoji: '🛡️' },
      { word: 'FAJAR', emoji: '🌅' },
      { word: 'SALAD', emoji: '🥗' },
      { word: 'KALAJ', emoji: '⭐' },
      { word: 'JADAL', emoji: '📘' },
      { word: 'SAJA', emoji: '🎈' },
      { word: 'LALA', emoji: '🎵' },
    ].map((x) => (x.word === 'KALAJ' || x.word === 'JADAL' ? { word: x.word === 'KALAJ' ? 'KALA' : 'JAGA', emoji: x.emoji } : x)),
  },
  {
    id: 2,
    code: 'P2',
    name: 'KEBUN BUAH & HEWAN',
    subtitle: 'Kenali huruf baris atas E R T U I O dengan kata bergambar!',
    focusKeys: '+ E R T U I O',
    bossName: 'ULAT RAKSASA',
    bossEmoji: '🐛',
    bossColor: '#8be02c',
    baseSpeed: 26,
    maxConcurrent: 2,
    wave1Count: 8,
    wave2Count: 9,
    bossHp: 4,
    items: [
      { word: 'APEL', emoji: '🍎' },
      { word: 'PIR', emoji: '🍐' },
      { word: 'JERUK', emoji: '🍊' },
      { word: 'IKAN', emoji: '🐟' },
      { word: 'KURA', emoji: '🐢' },
      { word: 'RUSA', emoji: '🦌' },
      { word: 'KUDA', emoji: '🐴' },
      { word: 'SAPI', emoji: '🐄' },
      { word: 'ULAR', emoji: '🐍' },
      { word: 'TIKUS', emoji: '🐭' },
      { word: 'ROTI', emoji: '🍞' },
      { word: 'SUSU', emoji: '🥛' },
      { word: 'DAUN', emoji: '🍃' },
      { word: 'FOTO', emoji: '📷' },
    ],
  },
  {
    id: 3,
    code: 'P3',
    name: 'KOTA MAINAN',
    subtitle: 'Tambahan huruf W Q Y P G H untuk menembak Robot Ngantuk!',
    focusKeys: '+ W Q Y P G H',
    bossName: 'ROBOT NGANTUK',
    bossEmoji: '🤖',
    bossColor: '#48b8ff',
    baseSpeed: 30,
    maxConcurrent: 3,
    wave1Count: 8,
    wave2Count: 10,
    bossHp: 5,
    items: [
      { word: 'ROKET', emoji: '🚀' },
      { word: 'ROBOT', emoji: '🤖' },
      { word: 'BOLA', emoji: '⚽' },
      { word: 'GITAR', emoji: '🎸' },
      { word: 'DRUM', emoji: '🥁' },
      { word: 'BALON', emoji: '🎈' },
      { word: 'KADO', emoji: '🎁' },
      { word: 'KAPAL', emoji: '🚢' },
      { word: 'PIALA', emoji: '🏆' },
      { word: 'TOPI', emoji: '🧢' },
      { word: 'YOYO', emoji: '🪀' },
      { word: 'LAYANG', emoji: '🪁' },
      { word: 'PAYUNG', emoji: '☂️' },
      { word: 'HELM', emoji: '🪖' },
    ],
  },
  {
    id: 4,
    code: 'P4',
    name: 'NEGERI DINO',
    subtitle: 'Semua huruf aktif termasuk baris bawah Z X C V B N M!',
    focusKeys: 'SEMUA HURUF (A–Z)',
    bossName: 'NAGA AWAN',
    bossEmoji: '🐉',
    bossColor: '#ff7043',
    baseSpeed: 33,
    maxConcurrent: 3,
    wave1Count: 9,
    wave2Count: 10,
    bossHp: 5,
    items: [
      { word: 'DINO', emoji: '🦕' },
      { word: 'NAGA', emoji: '🐉' },
      { word: 'ISTANA', emoji: '🏰' },
      { word: 'MAHKOTA', emoji: '👑' },
      { word: 'PELANGI', emoji: '🌈' },
      { word: 'BINTANG', emoji: '🌟' },
      { word: 'ZEBRA', emoji: '🦓' },
      { word: 'MACAN', emoji: '🐯' },
      { word: 'GAJAH', emoji: '🐘' },
      { word: 'BEBEK', emoji: '🦆' },
      { word: 'COKLAT', emoji: '🍫' },
      { word: 'PERMEN', emoji: '🍬' },
      { word: 'AWAN', emoji: '☁️' },
      { word: 'BADAI', emoji: '⛈️' },
    ],
  },
  {
    id: 5,
    code: 'P5',
    name: 'STASIUN ANGKASA',
    subtitle: 'Kecepatan meningkat! Hancurkan meteor kata bersama Kapten UFO!',
    focusKeys: 'KECEPATAN SEDANG',
    bossName: 'KAPTEN UFO',
    bossEmoji: '🛸',
    bossColor: '#b06cff',
    baseSpeed: 37,
    maxConcurrent: 3,
    wave1Count: 10,
    wave2Count: 11,
    bossHp: 6,
    items: [
      { word: 'PLANET', emoji: '🪐' },
      { word: 'KOMET', emoji: '☄️' },
      { word: 'BULAN', emoji: '🌙' },
      { word: 'SURYA', emoji: '☀️' },
      { word: 'GALAKSI', emoji: '🌌' },
      { word: 'SATELIT', emoji: '🛰️' },
      { word: 'ORBIT', emoji: '🌀' },
      { word: 'METEOR', emoji: '🪨' },
      { word: 'CAHAYA', emoji: '✨' },
      { word: 'ENERGI', emoji: '⚡' },
      { word: 'SINYAL', emoji: '📡' },
      { word: 'BINTANG', emoji: '⭐' },
      { word: 'ROKET', emoji: '🚀' },
      { word: 'RADAR', emoji: '🧭' },
    ],
  },
  {
    id: 6,
    code: 'P6',
    name: 'KASTIL RAJA KATA',
    subtitle: 'Ujian seru terakhir menghadapi Raja Slime Emas!',
    focusKeys: 'MASTER ANAK',
    bossName: 'RAJA SLIME EMAS',
    bossEmoji: '👑',
    bossColor: '#ffbe2e',
    baseSpeed: 42,
    maxConcurrent: 3,
    wave1Count: 10,
    wave2Count: 12,
    bossHp: 6,
    items: [
      { word: 'KILAT', emoji: '⚡' },
      { word: 'JUARA', emoji: '🏆' },
      { word: 'MEMBARA', emoji: '🔥' },
      { word: 'ELANG', emoji: '🦅' },
      { word: 'SINGA', emoji: '🦁' },
      { word: 'GURITA', emoji: '🐙' },
      { word: 'BERLIAN', emoji: '💎' },
      { word: 'KOMPAS', emoji: '🧭' },
      { word: 'PERISAI', emoji: '🛡️' },
      { word: 'PEDANG', emoji: '⚔️' },
      { word: 'SAMUDRA', emoji: '🌊' },
      { word: 'GUNUNG', emoji: '🌋' },
      { word: 'PETUALANG', emoji: '🎒' },
      { word: 'SEMANGAT', emoji: '💪' },
    ],
  },
];

export type MonsterKind = 'normal' | 'star' | 'heart' | 'boss' | 'bonus';

export interface WordMonster {
  id: number;
  word: string;
  emoji: string;
  typed: number;
  kind: MonsterKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  wobblePhase: number;
  hitFlash: number;
  shake: number;
  hp: number;
  maxHp: number;
  color: string;
  spawnScale: number;
}

export interface LaserBolt {
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number; // 0..1
  color: string;
}

export interface AdventureCallbacks {
  onScore: (points: number, stars: number, label: string, x: number, y: number) => void;
  onLetterHit: (char: string, monster: WordMonster, fromX: number, fromY: number) => void;
  onMonsterCleared: (monster: WordMonster) => void;
  onPlayerDamaged: (heartsLeft: number, maxHearts: number) => void;
  onWaveChanged: (wave: number, isBoss: boolean, isBonus: boolean) => void;
  onWorldCleared: (victory: boolean, starsEarned: number) => void;
}

const MONSTER_COLORS = ['#ff6b6b', '#ff9f43', '#54a0ff', '#5f27cd', '#00d2d3', '#ff6b81'];

export class AdventureSession {
  public world: AdventureWorld = ADVENTURE_WORLDS[0];
  public wave = 1; // 1, 2, 3 (Boss), 4 (Bonus Star Rain)
  public hearts = 5;
  public maxHearts = 5;
  public starsEarned = 0;
  public monstersCleared = 0;

  public monsters: WordMonster[] = [];
  public lockedId: number | null = null;
  public bolts: LaserBolt[] = [];
  public shieldFlash = 0;
  public bannerText = '';
  public bannerSub = '';
  public bannerTimer = 0;
  public bonusTimeLeft = 10;

  private nextId = 1;
  private spawnQueue: AdventureWordItem[] = [];
  private spawnTimer = 0;
  private totalWaveTargets = 0;
  private defeatedInWave = 0;
  private finished = false;
  private time = 0;

  private width = 1200;
  private shieldY = 420;

  public start(worldIdx: number, width: number, kbTopY: number): void {
    const safeIdx = ((worldIdx % ADVENTURE_WORLDS.length) + ADVENTURE_WORLDS.length) % ADVENTURE_WORLDS.length;
    this.world = ADVENTURE_WORLDS[safeIdx];
    this.width = width;
    this.shieldY = kbTopY - 22;

    this.wave = 1;
    this.hearts = 5;
    this.maxHearts = 5;
    this.starsEarned = 0;
    this.monstersCleared = 0;
    this.monsters = [];
    this.bolts = [];
    this.lockedId = null;
    this.shieldFlash = 0;
    this.finished = false;
    this.time = 0;

    this.setupWave(1);
  }

  public resize(width: number, kbTopY: number): void {
    this.width = width;
    this.shieldY = kbTopY - 22;
    for (const m of this.monsters) {
      m.x = Math.max(90, Math.min(width - 90, m.x));
    }
  }

  private setupWave(waveNum: number): void {
    this.wave = waveNum;
    this.monsters = [];
    this.lockedId = null;
    this.defeatedInWave = 0;

    if (waveNum === 1 || waveNum === 2) {
      const count = waveNum === 1 ? this.world.wave1Count : this.world.wave2Count;
      this.totalWaveTargets = count;
      this.spawnQueue = this.buildItemPool(count);
      this.spawnTimer = 0.2;
      this.showBanner(`GELOMBANG ${waveNum}`, this.world.name, 2.0);
      this.spawnNextMonster();
    } else if (waveNum === 3) {
      this.totalWaveTargets = 1;
      this.spawnQueue = this.buildItemPool(this.world.bossHp + 6);
      this.spawnBoss();
      this.showBanner(`BOSS DATANG!`, `${this.world.bossEmoji} ${this.world.bossName}`, 2.4);
    } else {
      // Wave 4: Bonus Hujan Bintang!
      this.bonusTimeLeft = 10;
      this.spawnTimer = 0.15;
      this.showBanner('BONUS HUJAN BINTANG!', 'Ketik huruf yang jatuh untuk panen ⭐!', 2.3);
    }
  }

  private showBanner(title: string, sub: string, duration: number): void {
    this.bannerText = title;
    this.bannerSub = sub;
    this.bannerTimer = duration;
  }

  private buildItemPool(count: number): AdventureWordItem[] {
    const out: AdventureWordItem[] = [];
    while (out.length < count) {
      const batch = [...this.world.items];
      for (let i = batch.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [batch[i], batch[j]] = [batch[j], batch[i]];
      }
      out.push(...batch);
    }
    return out.slice(0, count);
  }

  private spawnNextMonster(): void {
    if (this.spawnQueue.length === 0) return;

    // Prefer picking a word whose first letter is NOT already active on screen
    const usedFirstLetters = new Set(this.monsters.map((m) => m.word[0]));
    let pickIdx = this.spawnQueue.findIndex((item) => !usedFirstLetters.has(item.word[0]));
    if (pickIdx === -1) pickIdx = 0;
    const [item] = this.spawnQueue.splice(pickIdx, 1);

    const margin = Math.min(180, this.width * 0.16);
    const span = Math.max(200, this.width - margin * 2);
    // Spread monsters across lanes so they rarely overlap
    const lane = (this.nextId * 37) % 5;
    let x = margin + ((lane + 0.5) / 5) * span + (Math.random() - 0.5) * 40;
    x = Math.max(margin, Math.min(this.width - margin, x));

    let kind: MonsterKind = 'normal';
    if (this.hearts < this.maxHearts && Math.random() < 0.22) {
      kind = 'heart';
    } else if (Math.random() < 0.26) {
      kind = 'star';
    }

    const speedMult = this.wave === 2 ? 1.12 : 1.0;
    const kindSpeed = kind === 'star' ? 1.18 : 1.0;

    this.monsters.push({
      id: this.nextId++,
      word: item.word.toUpperCase(),
      emoji: kind === 'heart' ? '💖' : kind === 'star' ? '🌟' : item.emoji,
      typed: 0,
      kind,
      x,
      y: 190,
      vx: (Math.random() - 0.5) * 14,
      vy: this.world.baseSpeed * speedMult * kindSpeed,
      wobblePhase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      shake: 0,
      hp: 1,
      maxHp: 1,
      color:
        kind === 'star'
          ? '#ffbe2e'
          : kind === 'heart'
            ? '#ff5ea8'
            : MONSTER_COLORS[this.nextId % MONSTER_COLORS.length],
      spawnScale: 0.2,
    });
  }

  private spawnBoss(): void {
    const firstItem = this.spawnQueue.shift() ?? this.world.items[0];
    this.monsters.push({
      id: this.nextId++,
      word: firstItem.word.toUpperCase(),
      emoji: this.world.bossEmoji,
      typed: 0,
      kind: 'boss',
      x: this.width * 0.5,
      y: 196,
      vx: 36,
      vy: this.world.baseSpeed * 0.38,
      wobblePhase: 0,
      hitFlash: 0,
      shake: 0,
      hp: this.world.bossHp,
      maxHp: this.world.bossHp,
      color: this.world.bossColor,
      spawnScale: 0.2,
    });
  }

  private spawnBonusStar(): void {
    const letters = this.world.focusKeys.includes('A S D F')
      ? 'ASDFJKL'
      : 'ASDFJKLERUIO';
    const ch = letters[Math.floor(Math.random() * letters.length)];
    const margin = Math.min(160, this.width * 0.14);
    const x = margin + Math.random() * Math.max(200, this.width - margin * 2);

    this.monsters.push({
      id: this.nextId++,
      word: ch,
      emoji: '⭐',
      typed: 0,
      kind: 'bonus',
      x,
      y: 178,
      vx: (Math.random() - 0.5) * 20,
      vy: 56 + Math.random() * 24,
      wobblePhase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      shake: 0,
      hp: 1,
      maxHp: 1,
      color: '#ffbe2e',
      spawnScale: 0.2,
    });
  }

  /** Returns the character the player should type next (for keyboard spotlight & finger guide). */
  public getTargetChar(): string | null {
    if (this.finished || this.monsters.length === 0) return null;
    const locked = this.getLockedMonster();
    if (locked) {
      return locked.word[locked.typed] ?? null;
    }
    // Highlight the lowest (closest) monster's first letter
    const lowest = this.getLowestMonster();
    return lowest ? lowest.word[lowest.typed] ?? null : null;
  }

  public getLockedMonster(): WordMonster | null {
    if (this.lockedId === null) return null;
    return this.monsters.find((m) => m.id === this.lockedId) ?? null;
  }

  private getLowestMonster(): WordMonster | null {
    let best: WordMonster | null = null;
    for (const m of this.monsters) {
      if (!best || m.y > best.y) best = m;
    }
    return best;
  }

  public handleInput(
    char: string,
    keyX: number,
    keyY: number,
    callbacks: AdventureCallbacks
  ): { correct: boolean; expectedChar: string } {
    if (this.finished) return { correct: false, expectedChar: '' };

    let target = this.getLockedMonster();
    if (!target) {
      // Find lowest active monster whose next character matches `char`
      const candidates = this.monsters
        .filter((m) => m.word[m.typed] === char)
        .sort((a, b) => b.y - a.y);
      if (candidates.length > 0) {
        target = candidates[0];
        this.lockedId = target.id;
      }
    }

    if (!target) {
      const lowest = this.getLowestMonster();
      return { correct: false, expectedChar: lowest?.word[lowest.typed] ?? char };
    }

    const expected = target.word[target.typed] ?? '';
    if (char !== expected) {
      target.shake = 1.0;
      return { correct: false, expectedChar: expected };
    }

    // Correct letter hit!
    target.typed++;
    target.hitFlash = 1.0;
    target.shake = 0.5;
    this.spawnBolt(keyX, keyY, target.x, target.y, target.color);
    callbacks.onLetterHit(char, target, keyX, keyY);

    if (target.typed >= target.word.length) {
      this.completeMonsterWord(target, callbacks);
    }

    return { correct: true, expectedChar: expected };
  }

  private spawnBolt(sx: number, sy: number, tx: number, ty: number, color: string): void {
    this.bolts.push({
      x: sx,
      y: sy,
      startX: sx,
      startY: sy,
      targetX: tx,
      targetY: ty,
      progress: 0,
      color,
    });
  }

  private completeMonsterWord(m: WordMonster, callbacks: AdventureCallbacks): void {
    if (m.kind === 'boss') {
      m.hp--;
      // Knock boss back safely so kids get breathing room!
      m.y = Math.max(115, m.y - 46);
      m.hitFlash = 1.0;

      if (m.hp > 0) {
        const nextWord = this.spawnQueue.shift() ?? this.world.items[Math.floor(Math.random() * this.world.items.length)];
        m.word = nextWord.word.toUpperCase();
        m.typed = 0;
        callbacks.onScore(120, 1, 'KENA BOSS!', m.x, m.y - 40);
        return;
      }

      // Boss defeated!
      this.starsEarned += 8;
      this.monstersCleared++;
      this.monsters = this.monsters.filter((x) => x.id !== m.id);
      this.lockedId = null;
      callbacks.onMonsterCleared(m);
      callbacks.onScore(450, 8, 'BOSS KALAH! +8⭐', m.x, m.y - 40);
      this.setupWave(4);
      callbacks.onWaveChanged(4, false, true);
      return;
    }

    // Normal / Star / Heart / Bonus monster cleared
    this.monsters = this.monsters.filter((x) => x.id !== m.id);
    if (this.lockedId === m.id) this.lockedId = null;
    this.monstersCleared++;

    if (m.kind === 'bonus') {
      this.starsEarned += 1;
      callbacks.onMonsterCleared(m);
      callbacks.onScore(50, 1, '+1 ⭐', m.x, m.y);
      return;
    }

    this.defeatedInWave++;
    let bonusStars = 1;
    let label = '+1 ⭐';
    if (m.kind === 'star') {
      bonusStars = 3;
      label = '+3 ⭐';
    } else if (m.kind === 'heart') {
      this.hearts = Math.min(this.maxHearts, this.hearts + 1);
      bonusStars = 1;
      label = '+1 ❤️';
    }
    this.starsEarned += bonusStars;
    callbacks.onMonsterCleared(m);
    callbacks.onScore(90 + m.word.length * 15, bonusStars, label, m.x, m.y);

    // Check wave completion
    if (this.defeatedInWave >= this.totalWaveTargets && this.monsters.length === 0) {
      if (this.wave === 1) {
        this.setupWave(2);
        callbacks.onWaveChanged(2, false, false);
      } else if (this.wave === 2) {
        this.setupWave(3);
        callbacks.onWaveChanged(3, true, false);
      }
    }
  }

  public update(dt: number, hasStartedTyping: boolean, callbacks: AdventureCallbacks): void {
    if (this.finished) return;
    this.time += dt;

    if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    if (this.shieldFlash > 0) this.shieldFlash = Math.max(0, this.shieldFlash - dt * 2.5);

    // Update bolts
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.progress += dt * 9.5;
      if (b.progress >= 1) {
        this.bolts.splice(i, 1);
      } else {
        b.x = b.startX + (b.targetX - b.startX) * b.progress;
        b.y = b.startY + (b.targetY - b.startY) * b.progress;
      }
    }

    // Bonus Stage: Star Rain
    if (this.wave === 4) {
      this.bonusTimeLeft = Math.max(0, this.bonusTimeLeft - dt);
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.monsters.length < 5 && this.bonusTimeLeft > 1.2) {
        this.spawnBonusStar();
        this.spawnTimer = 0.55;
      }
      if (this.bonusTimeLeft <= 0 && this.monsters.length === 0) {
        this.finished = true;
        callbacks.onWorldCleared(true, this.starsEarned);
        return;
      }
    } else if (hasStartedTyping) {
      // Spawn new monsters for Wave 1 & 2
      if (this.wave <= 2 && this.spawnQueue.length > 0) {
        this.spawnTimer -= dt;
        if (this.monsters.length === 0 || (this.spawnTimer <= 0 && this.monsters.length < this.world.maxConcurrent)) {
          this.spawnNextMonster();
          this.spawnTimer = this.wave === 1 ? 2.1 : 1.75;
        }
      }
    }

    // Move & animate active monsters
    for (let i = this.monsters.length - 1; i >= 0; i--) {
      const m = this.monsters[i];
      m.spawnScale = Math.min(1, m.spawnScale + dt * 5.2);
      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt * 4.5);
      if (m.shake > 0) m.shake = Math.max(0, m.shake - dt * 5.0);
      m.wobblePhase += dt * 3.6;

      if (!hasStartedTyping && this.wave !== 4) continue;

      if (m.kind === 'boss') {
        m.x += m.vx * dt;
        if (m.x < 180) {
          m.x = 180;
          m.vx = Math.abs(m.vx);
        } else if (m.x > this.width - 180) {
          m.x = this.width - 180;
          m.vx = -Math.abs(m.vx);
        }
        m.y += m.vy * dt;
      } else {
        m.x += m.vx * dt + Math.sin(m.wobblePhase) * 14 * dt;
        m.x = Math.max(85, Math.min(this.width - 85, m.x));
        m.y += m.vy * dt;
      }

      // Check collision with keyboard defense shield!
      const dangerY = m.kind === 'boss' ? this.shieldY - 34 : this.shieldY - 12;
      if (m.y >= dangerY) {
        if (m.kind === 'bonus') {
          this.monsters.splice(i, 1);
          if (this.lockedId === m.id) this.lockedId = null;
          continue;
        }

        this.shieldFlash = 1.0;
        this.hearts = Math.max(0, this.hearts - 1);
        callbacks.onPlayerDamaged(this.hearts, this.maxHearts);

        if (m.kind === 'boss') {
          // Bounce boss back up on shield impact instead of disappearing
          m.y = 135;
        } else {
          this.monsters.splice(i, 1);
          if (this.lockedId === m.id) this.lockedId = null;
          this.defeatedInWave++;
        }

        if (this.hearts <= 0) {
          this.finished = true;
          callbacks.onWorldCleared(false, this.starsEarned);
          return;
        }

        if (this.wave <= 2 && this.defeatedInWave >= this.totalWaveTargets && this.monsters.length === 0) {
          if (this.wave === 1) {
            this.setupWave(2);
            callbacks.onWaveChanged(2, false, false);
          } else {
            this.setupWave(3);
            callbacks.onWaveChanged(3, true, false);
          }
        }
      }
    }
  }

  public getProgressRatio(): number {
    if (this.wave === 1) {
      return (this.defeatedInWave / Math.max(1, this.totalWaveTargets)) * 0.35;
    }
    if (this.wave === 2) {
      return 0.35 + (this.defeatedInWave / Math.max(1, this.totalWaveTargets)) * 0.35;
    }
    if (this.wave === 3) {
      const boss = this.monsters.find((m) => m.kind === 'boss');
      const bossDone = boss ? (boss.maxHp - boss.hp) / Math.max(1, boss.maxHp) : 1;
      return 0.7 + bossDone * 0.25;
    }
    return 0.95 + (1 - this.bonusTimeLeft / 10) * 0.05;
  }

  public draw(ctx: CanvasRenderingContext2D, impactFlash: boolean, darkMode: boolean): void {
    // 1. Energy Shield line right above the 2.5D keyboard
    this.drawDefenseShield(ctx, impactFlash);

    // 2. Hearts & Wave Pill at top-center below mode tabs
    this.drawArenaHud(ctx, darkMode);

    // 3. Laser bolts flying from keycaps to monsters
    for (const b of this.bolts) {
      ctx.save();
      ctx.strokeStyle = impactFlash ? '#ffffff' : b.color;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      const tailP = Math.max(0, b.progress - 0.25);
      const tx = b.startX + (b.targetX - b.startX) * tailP;
      const ty = b.startY + (b.targetY - b.startY) * tailP;
      ctx.moveTo(tx, ty);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Monsters (non-locked first, locked on top)
    const sorted = [...this.monsters].sort((a, b) => {
      if (a.id === this.lockedId) return 1;
      if (b.id === this.lockedId) return -1;
      return a.y - b.y;
    });
    for (const m of sorted) {
      this.drawMonster(ctx, m, m.id === this.lockedId, impactFlash);
    }

    // 5. Wave / Boss Announcement Banner
    if (this.bannerTimer > 0 && !impactFlash) {
      const alpha = Math.min(1, this.bannerTimer * 1.6);
      ctx.save();
      ctx.globalAlpha = alpha;
      const cy = Math.min(this.shieldY - 120, 210);
      ctx.font = '900 32px "Archivo Black", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#171615';
      ctx.strokeText(this.bannerText, this.width * 0.5, cy);
      ctx.fillStyle = '#ffbe2e';
      ctx.fillText(this.bannerText, this.width * 0.5, cy);

      if (this.bannerSub) {
        ctx.font = '800 14px "Space Grotesk", sans-serif';
        ctx.lineWidth = 4;
        ctx.strokeText(this.bannerSub, this.width * 0.5, cy + 30);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(this.bannerSub, this.width * 0.5, cy + 30);
      }
      ctx.restore();
    }
  }

  private drawDefenseShield(ctx: CanvasRenderingContext2D, impactFlash: boolean): void {
    ctx.save();
    const hurt = this.shieldFlash > 0.1;
    const grad = ctx.createLinearGradient(this.width * 0.1, 0, this.width * 0.9, 0);
    if (hurt) {
      grad.addColorStop(0, 'rgba(255, 50, 50, 0)');
      grad.addColorStop(0.5, `rgba(255, 55, 55, ${0.85 * this.shieldFlash})`);
      grad.addColorStop(1, 'rgba(255, 50, 50, 0)');
    } else {
      grad.addColorStop(0, 'rgba(77, 228, 255, 0)');
      grad.addColorStop(0.5, impactFlash ? 'rgba(255,255,255,0.85)' : 'rgba(77, 228, 255, 0.42)');
      grad.addColorStop(1, 'rgba(77, 228, 255, 0)');
    }
    ctx.strokeStyle = grad;
    ctx.lineWidth = hurt ? 4.5 : 2.5;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -this.time * 24;
    ctx.beginPath();
    ctx.moveTo(this.width * 0.08, this.shieldY);
    ctx.lineTo(this.width * 0.92, this.shieldY);
    ctx.stroke();
    ctx.restore();
  }

  private drawArenaHud(ctx: CanvasRenderingContext2D, darkMode: boolean): void {
    ctx.save();
    const cx = this.width * 0.5;
    const y = 94;

    // Hearts + Wave indicator pill
    const pillW = 272;
    const pillH = 28;
    ctx.fillStyle = darkMode ? 'rgba(18, 16, 26, 0.72)' : 'rgba(255, 255, 255, 0.76)';
    ctx.strokeStyle = darkMode ? 'rgba(255,255,255,0.16)' : 'rgba(23,22,21,0.14)';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, cx - pillW * 0.5, y - pillH * 0.5, pillW, pillH, 15);
    ctx.fill();
    ctx.stroke();

    // Hearts on left side of pill
    ctx.font = '700 14px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let hx = cx - pillW * 0.5 + 14;
    for (let i = 0; i < this.maxHearts; i++) {
      ctx.fillStyle = i < this.hearts ? '#ff3b6b' : 'rgba(128,128,128,0.35)';
      ctx.fillText(i < this.hearts ? '❤️' : '🤍', hx, y + 1);
      hx += 21;
    }

    // Wave / Bonus status on right side of pill
    ctx.textAlign = 'right';
    ctx.font = '800 11px "Space Grotesk", sans-serif';
    ctx.fillStyle = darkMode ? '#f4efe8' : '#171615';
    const waveText =
      this.wave === 4
        ? `⭐ BONUS ${Math.ceil(this.bonusTimeLeft)}D`
        : this.wave === 3
          ? `⚔️ BOSS WAVE`
          : `GELOMBANG ${this.wave}/3 · +${this.starsEarned}⭐`;
    ctx.fillText(waveText, cx + pillW * 0.5 - 14, y + 1);

    ctx.restore();
  }

  private drawMonster(
    ctx: CanvasRenderingContext2D,
    m: WordMonster,
    isLocked: boolean,
    impactFlash: boolean
  ): void {
    const isBoss = m.kind === 'boss';
    const shakeX = m.shake > 0 ? Math.sin(m.shake * 48) * 6 * m.shake : 0;
    const hoverY = Math.sin(m.wobblePhase) * 4;
    const x = m.x + shakeX;
    const y = m.y + hoverY;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(m.spawnScale, m.spawnScale);

    // 1. Target Lock Reticle
    if (isLocked && !impactFlash) {
      ctx.save();
      ctx.rotate(this.time * 1.4);
      ctx.strokeStyle = '#ff4a1c';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, -14, isBoss ? 52 : 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Cute Monster Aura / Body Bubble
    const bodyR = isBoss ? 36 : m.kind === 'bonus' ? 22 : 26;
    ctx.fillStyle = m.hitFlash > 0.25 || impactFlash ? '#ffffff' : m.color;
    ctx.strokeStyle = '#171615';
    ctx.lineWidth = isLocked ? 3.2 : 2.4;
    ctx.beginPath();
    ctx.arc(0, -14, bodyR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Big Emoji Avatar inside monster bubble
    ctx.font = `${isBoss ? 40 : m.kind === 'bonus' ? 24 : 28}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.emoji, 0, -12);

    // Boss HP Bar above Boss
    if (isBoss) {
      const barW = 136;
      const barH = 10;
      const bx = -barW * 0.5;
      const by = -bodyR - 30;
      ctx.fillStyle = '#171615';
      drawRoundedRect(ctx, bx - 2, by - 2, barW + 4, barH + 4, 6);
      ctx.fill();
      const ratio = Math.max(0, m.hp / Math.max(1, m.maxHp));
      ctx.fillStyle = '#ff4a1c';
      drawRoundedRect(ctx, bx, by, barW * ratio, barH, 4);
      ctx.fill();

      ctx.font = '800 10px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#171615';
      ctx.lineWidth = 3;
      ctx.strokeText(`${this.world.bossName} (${m.hp}/${m.maxHp})`, 0, by - 10);
      ctx.fillText(`${this.world.bossName} (${m.hp}/${m.maxHp})`, 0, by - 10);
    }

    // 3. Word Pill Badge below the monster avatar
    const fontSize = isBoss ? 22 : m.kind === 'bonus' ? 22 : 18;
    ctx.font = `900 ${fontSize}px "Space Grotesk", sans-serif`;
    const charWidths = m.word.split('').map((c) => Math.max(fontSize * 0.62, ctx.measureText(c).width + 2));
    const totalW = charWidths.reduce((a, b) => a + b, 0);
    const pillW = Math.max(44, totalW + 22);
    const pillH = fontSize + 14;
    const pillY = bodyR - 4;

    ctx.fillStyle = isLocked ? '#171615' : 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = isLocked ? '#ff541c' : '#171615';
    ctx.lineWidth = isLocked ? 2.6 : 2.2;
    drawRoundedRect(ctx, -pillW * 0.5, pillY, pillW, pillH, 10);
    ctx.fill();
    ctx.stroke();

    // Render each letter: typed (green/dim), current target (bright orange), remaining
    let cx = -totalW * 0.5;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textY = pillY + pillH * 0.5 + 1;

    for (let i = 0; i < m.word.length; i++) {
      const ch = m.word[i];
      const cw = charWidths[i];
      const lx = cx + cw * 0.5;

      if (i < m.typed) {
        ctx.fillStyle = '#2ee59d';
      } else if (i === m.typed) {
        ctx.fillStyle = isLocked ? '#ff6a33' : '#ff4a1c';
      } else {
        ctx.fillStyle = isLocked ? '#f4efe8' : '#171615';
      }
      ctx.fillText(ch, lx, textY);

      if (i === m.typed) {
        ctx.fillRect(lx - cw * 0.36, pillY + pillH - 5, cw * 0.72, 2.5);
      }

      cx += cw;
    }

    ctx.restore();
  }
}

function drawRoundedRect(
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
