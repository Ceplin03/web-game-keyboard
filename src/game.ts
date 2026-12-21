import {
  ADVENTURE_WORLDS,
  AdventureCallbacks,
  AdventureSession,
  WordMonster,
} from './adventure';
import { SoundEngine, SWITCH_PROFILES, SwitchProfile } from './audio';
import { drawFingerHandsWidget } from './fingerGuide';
import { PerspectiveKeyboard, RGB_MODES, RgbMode } from './keyboard';
import { DestructionStyle, FxSystem } from './particles';
import { KeyboardPet, PetId, PETS } from './pet';
import { WordStage } from './wordStage';
import {
  buildSpeedWordPool,
  LEVELS,
  LevelConfig,
  pickLevelWords,
  pickSentences,
} from './words';

export type ScreenMode = 'playing' | 'cleared' | 'levels' | 'pets';
export type PlayMode = 'adventure' | 'levels' | 'sentence' | 'speed';

export interface LevelProgress {
  bestWpm: number;
  bestAcc: number;
  stars: number;
}

export interface AdventureWorldProgress {
  bestScore: number;
  stars: number;
}

interface StoredData {
  levels: Record<number, LevelProgress>;
  adventureWorlds: Record<number, AdventureWorldProgress>;
  bestSpeedWpm: Record<number, number>; // keyed by duration seconds (30 / 60)
  bestSentenceWpm: number;
  stars: number;
  unlockedPets: PetId[];
  activePet: PetId;
  fingerGuide?: boolean;
  switchProfile?: SwitchProfile;
  rgbMode?: RgbMode;
  rgbBrightness?: number;
  rgbSpeed?: number;
}

const STORAGE_KEY = 'ketik_25d_progress_v2';

const COMIC_WORDS_HIT = ['RETAK!', 'CRACK!', 'DUAR!', 'TUS!'];
const COMIC_WORDS_CLEAR = ['SLAM!', 'BOOM!', 'HANTAM!', 'PECAH!'];

export class TypingGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sound = new SoundEngine();
  private keyboard = new PerspectiveKeyboard();
  private stage = new WordStage();
  private fx = new FxSystem();
  private pet = new KeyboardPet();
  private adventure = new AdventureSession();

  private width = window.innerWidth;
  private height = window.innerHeight;
  private dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Screen & Play Mode state
  public mode: ScreenMode = 'playing';
  public playMode: PlayMode = 'adventure';
  private currentLevelIdx = 0;
  private currentWorldIdx = 0;
  private adventureLastVictory = true;
  private elapsedTime = 0;

  // Word / Sentence / Speed state
  private wordList: string[] = [];
  private wordIdx = 0;
  private sentences: string[] = [];
  private sentenceIdx = 0;
  private sentenceWords: string[] = [];
  private sentenceWordIdx = 0;
  private waitingForSpace = false;

  private speedDurationSec = 60;
  private speedTimeLeft = 60;
  private wordsClearedCount = 0;

  // Scoring & stats
  private score = 0;
  private combo = 0;
  private maxCombo = 0;
  private totalTyped = 0;
  private correctTyped = 0;
  private startTime = 0;
  private endTime = 0;
  private hasStartedTyping = false;
  private mistakeCountByKey = new Map<string, number>();
  private stored: StoredData = {
    levels: {},
    adventureWorlds: {},
    bestSpeedWpm: {},
    bestSentenceWpm: 0,
    stars: 0,
    unlockedPets: ['mochi'],
    activePet: 'mochi',
  };

  // Juice / Game-Feel state
  private trauma = 0;
  private shakeTime = 0;
  private hitStopTimer = 0;
  private impactFlashTimer = 0;
  private lastFlashTime = 0;
  private comboHeat = 0;
  private reduceFx = false;

  // DOM references
  private hudEl = document.getElementById('hud')!;
  private hudLevelNum = document.getElementById('hud-level-num')!;
  private hudLevelName = document.getElementById('hud-level-name')!;
  private hudGravityBars = document.getElementById('hud-gravity-bars')!;
  private hudProgressLabel = document.getElementById('hud-progress-label')!;
  private hudProgress = document.getElementById('hud-progress')!;
  private hudCombo = document.getElementById('hud-combo')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudWpmMini = document.getElementById('hud-wpm-mini')!;
  private startHint = document.getElementById('start-hint')!;

  private tabAdventure = document.getElementById('tab-adventure')!;
  private tabLevels = document.getElementById('tab-levels')!;
  private tabSentence = document.getElementById('tab-sentence')!;
  private tabSpeed = document.getElementById('tab-speed')!;
  private speedBar = document.getElementById('speed-bar')!;
  private dur30Btn = document.getElementById('dur-30')!;
  private dur60Btn = document.getElementById('dur-60')!;
  private hudTimer = document.getElementById('hud-timer')!;
  private hudLiveWpm = document.getElementById('hud-live-wpm')!;
  private sentenceRibbon = document.getElementById('sentence-ribbon')!;

  private clearedScreen = document.getElementById('cleared-screen')!;
  private clearedKicker = document.getElementById('cleared-kicker')!;
  private statWpm = document.getElementById('stat-wpm')!;
  private statAcc = document.getElementById('stat-acc')!;
  private clearedStars = document.getElementById('cleared-stars')!;
  private clearedFeedback = document.getElementById('cleared-feedback')!;
  private btnNextLevel = document.getElementById('btn-next-level')!;

  private levelsScreen = document.getElementById('levels-screen')!;
  private levelsTitle = document.getElementById('levels-title')!;
  private levelsSub = document.getElementById('levels-sub')!;
  private levelsGrid = document.getElementById('levels-grid')!;

  private petsScreen = document.getElementById('pets-screen')!;
  private petsTitle = document.getElementById('pets-title')!;
  private petsGrid = document.getElementById('pets-grid')!;
  private btnPets = document.getElementById('btn-pets')!;
  private hudStarsPill = document.getElementById('hud-stars-pill')!;
  private btnFingerGuide = document.getElementById('btn-finger-guide')!;
  private fingerGuidePill = document.getElementById('finger-guide-pill')!;

  private btnSound = document.getElementById('btn-sound')!;
  private iconSoundOn = document.getElementById('icon-sound-on')!;
  private iconSoundOff = document.getElementById('icon-sound-off')!;
  private btnFx = document.getElementById('btn-fx')!;
  private btnKbStudio = document.getElementById('btn-kb-studio')!;
  private kbStudioEl = document.getElementById('kb-studio')!;
  private switchOptionsEl = document.getElementById('switch-options')!;
  private rgbOptionsEl = document.getElementById('rgb-options')!;
  private rgbBrightnessInput = document.getElementById('rgb-brightness') as HTMLInputElement;
  private rgbSpeedInput = document.getElementById('rgb-speed') as HTMLInputElement;

  // FPS telemetry UI
  private fpsWidget = document.getElementById('fps-widget')!;
  private fpsDot = document.getElementById('fps-dot')!;
  private fpsValue = document.getElementById('fps-value')!;
  private fpsMs = document.getElementById('fps-ms')!;
  private fpsBarsEl = document.getElementById('fps-bars')!;
  private fpsBarEls: HTMLSpanElement[] = [];
  private fpsHistory: number[] = [];
  private fpsFrameCount = 0;
  private fpsSampleStart = 0;

  private rafId = 0;
  private lastFrame = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context tidak tersedia.');
    this.ctx = ctx;

    this.loadProgress();
    this.applySavedKeyboardSettings();
    this.initKeyboardStudioUi();
    this.initFpsWidget();
    this.bindEvents();
    this.handleResize();
    this.updateStarHud();
    this.startAdventure(0);

    this.lastFrame = performance.now();
    this.fpsSampleStart = this.lastFrame;
    this.rafId = requestAnimationFrame(this.loop);
  }

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
  }

  private loadProgress(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredData>;
        this.stored = {
          levels: parsed.levels ?? {},
          adventureWorlds: parsed.adventureWorlds ?? {},
          bestSpeedWpm: parsed.bestSpeedWpm ?? {},
          bestSentenceWpm: parsed.bestSentenceWpm ?? 0,
          stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
          unlockedPets: Array.isArray(parsed.unlockedPets) && parsed.unlockedPets.length > 0
            ? parsed.unlockedPets
            : ['mochi'],
          activePet: parsed.activePet ?? 'mochi',
          fingerGuide: parsed.fingerGuide ?? true,
          switchProfile: parsed.switchProfile,
          rgbMode: parsed.rgbMode,
          rgbBrightness: parsed.rgbBrightness,
          rgbSpeed: parsed.rgbSpeed,
        };
      }
    } catch {
      this.stored = {
        levels: {},
        adventureWorlds: {},
        bestSpeedWpm: {},
        bestSentenceWpm: 0,
        stars: 0,
        unlockedPets: ['mochi'],
        activePet: 'mochi',
        fingerGuide: true,
      };
    }
  }

  private saveProgress(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.stored));
    } catch {
      // ignore storage quota errors
    }
  }

  private applySavedKeyboardSettings(): void {
    if (this.stored.switchProfile) {
      this.sound.setSwitchProfile(this.stored.switchProfile);
    }
    if (this.stored.rgbMode) {
      this.keyboard.rgbMode = this.stored.rgbMode;
    }
    if (typeof this.stored.rgbBrightness === 'number') {
      this.keyboard.rgbBrightness = this.stored.rgbBrightness;
    }
    if (typeof this.stored.rgbSpeed === 'number') {
      this.keyboard.rgbSpeed = this.stored.rgbSpeed;
    }
    this.keyboard.fingerGuide = this.stored.fingerGuide ?? true;
    this.updateFingerGuideUi();
    this.pet.setPet(this.stored.activePet ?? 'mochi');
    this.rgbBrightnessInput.value = String(Math.round(this.keyboard.rgbBrightness * 100));
    this.rgbSpeedInput.value = String(Math.round(this.keyboard.rgbSpeed * 100));
  }

  private initKeyboardStudioUi(): void {
    this.renderKeyboardStudioChips();

    this.btnKbStudio.addEventListener('click', () => {
      this.btnKbStudio.blur();
      const willOpen = this.kbStudioEl.classList.contains('hidden');
      this.kbStudioEl.classList.toggle('hidden', !willOpen);
      this.btnKbStudio.setAttribute('aria-expanded', String(willOpen));
    });

    document.getElementById('btn-close-studio')?.addEventListener('click', () => {
      this.kbStudioEl.classList.add('hidden');
      this.btnKbStudio.setAttribute('aria-expanded', 'false');
    });

    this.rgbBrightnessInput.addEventListener('input', () => {
      this.keyboard.rgbBrightness = Number(this.rgbBrightnessInput.value) / 100;
      this.stored.rgbBrightness = this.keyboard.rgbBrightness;
      this.saveProgress();
    });

    this.rgbSpeedInput.addEventListener('input', () => {
      this.keyboard.rgbSpeed = Number(this.rgbSpeedInput.value) / 100;
      this.stored.rgbSpeed = this.keyboard.rgbSpeed;
      this.saveProgress();
    });
  }

  private renderKeyboardStudioChips(): void {
    const activeSwitch = this.sound.getSwitchProfile();
    this.switchOptionsEl.innerHTML = '';
    for (const sw of SWITCH_PROFILES) {
      const btn = document.createElement('button');
      btn.className = sw.id === activeSwitch ? 'kb-chip active' : 'kb-chip';
      btn.textContent = sw.name;
      btn.title = sw.desc;
      btn.addEventListener('click', () => {
        btn.blur();
        this.sound.setSwitchProfile(sw.id);
        this.stored.switchProfile = sw.id;
        this.saveProgress();
        this.sound.playSwitchPreview(false);
        this.renderKeyboardStudioChips();
      });
      this.switchOptionsEl.appendChild(btn);
    }

    const activeRgb = this.keyboard.rgbMode;
    this.rgbOptionsEl.innerHTML = '';
    for (const m of RGB_MODES) {
      const btn = document.createElement('button');
      btn.className = m.id === activeRgb ? 'kb-chip active' : 'kb-chip';
      btn.textContent = m.name;
      btn.addEventListener('click', () => {
        btn.blur();
        this.keyboard.rgbMode = m.id;
        this.stored.rgbMode = m.id;
        this.saveProgress();
        if (m.id === 'reactive') {
          this.keyboard.triggerKey('F', true);
        }
        this.renderKeyboardStudioChips();
      });
      this.rgbOptionsEl.appendChild(btn);
    }
  }

  private initFpsWidget(): void {
    const barCount = 10;
    this.fpsBarsEl.innerHTML = '';
    this.fpsBarEls = [];
    this.fpsHistory = new Array<number>(barCount).fill(60);

    for (let i = 0; i < barCount; i++) {
      const bar = document.createElement('span');
      bar.className = 'fps-bar';
      bar.style.height = '10px';
      this.fpsBarsEl.appendChild(bar);
      this.fpsBarEls.push(bar);
    }

    this.fpsWidget.addEventListener('click', () => {
      this.fpsWidget.blur();
      this.fpsWidget.classList.toggle('compact');
    });
  }

  private updateFpsTelemetry(now: number): void {
    this.fpsFrameCount++;
    const elapsed = now - this.fpsSampleStart;
    if (elapsed < 280) return;

    const fps = Math.max(1, Math.round((this.fpsFrameCount * 1000) / elapsed));
    const frameMs = elapsed / this.fpsFrameCount;

    this.fpsFrameCount = 0;
    this.fpsSampleStart = now;

    this.fpsValue.textContent = String(fps);
    this.fpsMs.textContent = `${frameMs.toFixed(1)}ms`;

    const tier = fps >= 50 ? 'good' : fps >= 30 ? 'warn' : 'low';
    this.fpsDot.className = `fps-dot ${tier}`;

    // Shift sparkline history
    this.fpsHistory.shift();
    this.fpsHistory.push(fps);
    const maxRef = Math.max(60, ...this.fpsHistory);

    for (let i = 0; i < this.fpsBarEls.length; i++) {
      const val = this.fpsHistory[i];
      const h = Math.max(3, Math.min(12, Math.round((val / maxRef) * 12)));
      const barTier = val >= 50 ? '' : val >= 30 ? 'warn' : 'low';
      this.fpsBarEls[i].style.height = `${h}px`;
      this.fpsBarEls[i].className = barTier ? `fps-bar ${barTier}` : 'fps-bar';
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.handleResize());
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));

    // Allow clicking/tapping keys (including spacebar) on the canvas keyboard
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.mode !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = this.keyboard.hitTest(mx, my);
      if (hit) {
        this.processInput(hit.code);
      }
    });

    // Mode tabs
    this.tabAdventure.addEventListener('click', () => {
      this.tabAdventure.blur();
      this.switchPlayMode('adventure');
    });
    this.tabLevels.addEventListener('click', () => {
      this.tabLevels.blur();
      this.switchPlayMode('levels');
    });
    this.tabSentence.addEventListener('click', () => {
      this.tabSentence.blur();
      this.switchPlayMode('sentence');
    });
    this.tabSpeed.addEventListener('click', () => {
      this.tabSpeed.blur();
      this.switchPlayMode('speed');
    });

    // Kid-friendly Finger Guide & Pet Collection buttons
    this.btnFingerGuide.addEventListener('click', () => {
      this.btnFingerGuide.blur();
      this.keyboard.fingerGuide = !this.keyboard.fingerGuide;
      this.stored.fingerGuide = this.keyboard.fingerGuide;
      this.saveProgress();
      this.updateFingerGuideUi();
    });

    this.btnPets.addEventListener('click', () => {
      this.btnPets.blur();
      this.openPets();
    });
    document.getElementById('btn-close-pets')?.addEventListener('click', () => this.closePets());

    // Speed duration toggles (30s / 60s)
    this.dur30Btn.addEventListener('click', () => {
      this.dur30Btn.blur();
      this.speedDurationSec = 30;
      this.startSpeedMode();
    });
    this.dur60Btn.addEventListener('click', () => {
      this.dur60Btn.blur();
      this.speedDurationSec = 60;
      this.startSpeedMode();
    });

    document.getElementById('btn-levels')?.addEventListener('click', () => this.openLevels());
    document.getElementById('btn-open-levels')?.addEventListener('click', () => this.openLevels());
    document.getElementById('btn-close-levels')?.addEventListener('click', () => this.closeLevels());
    this.btnNextLevel.addEventListener('click', () => this.handlePrimaryNextAction());
    document.getElementById('btn-retry-level')?.addEventListener('click', () => this.restartCurrentMode());

    this.btnSound.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.iconSoundOn.classList.toggle('hidden', muted);
      this.iconSoundOff.classList.toggle('hidden', !muted);
    });

    this.btnFx.addEventListener('click', () => {
      this.reduceFx = !this.reduceFx;
      this.btnFx.setAttribute('aria-pressed', String(this.reduceFx));
      const pill = this.btnFx.querySelector('.fx-pill');
      if (pill) pill.textContent = this.reduceFx ? 'FX RINGAN' : 'FX FULL';
    });
  }

  private handleResize(): void {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.keyboard.computeLayout(this.width, this.height);
    this.stage.computeLayout(this.ctx, this.width, this.keyboard.geom.topY);
    this.adventure.resize(this.width, this.keyboard.geom.topY);
  }

  public switchPlayMode(nextMode: PlayMode): void {
    this.playMode = nextMode;
    this.updateModeTabs();
    if (nextMode === 'adventure') {
      this.startAdventure(this.currentWorldIdx);
    } else if (nextMode === 'levels') {
      this.startLevel(this.currentLevelIdx);
    } else if (nextMode === 'sentence') {
      this.startSentenceMode();
    } else {
      this.startSpeedMode();
    }
  }

  private updateModeTabs(): void {
    this.tabAdventure.classList.toggle('active', this.playMode === 'adventure');
    this.tabLevels.classList.toggle('active', this.playMode === 'levels');
    this.tabSentence.classList.toggle('active', this.playMode === 'sentence');
    this.tabSpeed.classList.toggle('active', this.playMode === 'speed');

    this.speedBar.classList.toggle('hidden', this.playMode !== 'speed');
    this.sentenceRibbon.classList.toggle('hidden', this.playMode !== 'sentence');
    this.dur30Btn.classList.toggle('active', this.speedDurationSec === 30);
    this.dur60Btn.classList.toggle('active', this.speedDurationSec === 60);
  }

  private updateFingerGuideUi(): void {
    const on = this.keyboard.fingerGuide;
    this.btnFingerGuide.setAttribute('aria-pressed', String(on));
    this.fingerGuidePill.textContent = on ? 'JARI ON' : 'JARI OFF';
    this.fingerGuidePill.classList.toggle('active', on);
  }

  private updateStarHud(): void {
    const activeSpec = PETS.find((p) => p.id === this.stored.activePet) ?? PETS[0];
    this.hudStarsPill.textContent = `⭐ ${this.stored.stars} · ${activeSpec.name}`;
  }

  private resetCommonRunState(): void {
    this.mode = 'playing';
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.totalTyped = 0;
    this.correctTyped = 0;
    this.wordsClearedCount = 0;
    this.waitingForSpace = false;
    this.startTime = 0;
    this.endTime = 0;
    this.hasStartedTyping = false;
    this.mistakeCountByKey.clear();
    this.trauma = 0;
    this.impactFlashTimer = 0;
    this.fx.clear();

    this.clearedScreen.classList.add('hidden');
    this.levelsScreen.classList.add('hidden');
    this.petsScreen.classList.add('hidden');
    this.startHint.classList.remove('fade-out');
    this.hudWpmMini.textContent = '0 WPM';
  }

  public startAdventure(worldIdx: number): void {
    this.playMode = 'adventure';
    this.currentWorldIdx =
      ((worldIdx % ADVENTURE_WORLDS.length) + ADVENTURE_WORLDS.length) % ADVENTURE_WORLDS.length;
    const world = ADVENTURE_WORLDS[this.currentWorldIdx];

    this.resetCommonRunState();
    this.updateModeTabs();
    this.adventureLastVictory = true;
    this.adventure.start(this.currentWorldIdx, this.width, this.keyboard.geom.topY);
    this.startHint.textContent = `Ketik kata pada monster untuk menembak! Fokus: ${world.focusKeys}`;
    this.pet.say('AYO TEMBAK!', 1.8);

    this.renderHudHeader(world.code, world.name, Math.min(5, Math.ceil(world.id * 0.9)), 'PULAU');
  }

  public startLevel(levelIdx: number): void {
    this.playMode = 'levels';
    this.currentLevelIdx = ((levelIdx % LEVELS.length) + LEVELS.length) % LEVELS.length;
    const level = LEVELS[this.currentLevelIdx];

    this.resetCommonRunState();
    this.updateModeTabs();
    this.startHint.textContent = 'Mulai mengetik huruf yang menyala oranye di keyboard';

    this.wordList = pickLevelWords(level);
    this.wordIdx = 0;

    this.loadCurrentWord();
    this.renderHudHeader(level.code, level.name, level.gravityBars, 'LEVEL');
  }

  public startSentenceMode(): void {
    this.playMode = 'sentence';
    this.resetCommonRunState();
    this.updateModeTabs();
    this.startHint.textContent = 'Ketik tiap kata lalu tekan SPASI untuk kata berikutnya';

    this.sentences = pickSentences(5);
    this.sentenceIdx = 0;
    this.loadCurrentSentence();
    this.renderHudHeader('KL', 'MODE KALIMAT', 4, 'KALIMAT');
  }

  public startSpeedMode(): void {
    this.playMode = 'speed';
    this.resetCommonRunState();
    this.updateModeTabs();
    this.startHint.textContent = `Ketik secepat mungkin dalam ${this.speedDurationSec} detik!`;

    this.speedTimeLeft = this.speedDurationSec;
    this.wordList = buildSpeedWordPool();
    this.wordIdx = 0;

    this.updateTimerDisplay();
    this.loadCurrentWord();
    this.renderHudHeader(`${this.speedDurationSec}D`, 'TES KECEPATAN', 5, 'WAKTU');
  }

  private restartCurrentMode(): void {
    if (this.playMode === 'adventure') this.startAdventure(this.currentWorldIdx);
    else if (this.playMode === 'levels') this.startLevel(this.currentLevelIdx);
    else if (this.playMode === 'sentence') this.startSentenceMode();
    else this.startSpeedMode();
  }

  private handlePrimaryNextAction(): void {
    if (this.playMode === 'adventure') {
      if (this.adventureLastVictory) {
        this.startAdventure((this.currentWorldIdx + 1) % ADVENTURE_WORLDS.length);
      } else {
        this.startAdventure(this.currentWorldIdx);
      }
    } else if (this.playMode === 'levels') {
      this.startLevel((this.currentLevelIdx + 1) % LEVELS.length);
    } else if (this.playMode === 'sentence') {
      this.startSentenceMode();
    } else {
      this.startSpeedMode();
    }
  }

  private loadCurrentWord(): void {
    if (this.playMode === 'speed' && this.wordIdx >= this.wordList.length - 4) {
      this.wordList.push(...buildSpeedWordPool());
    }
    const current = this.wordList[this.wordIdx] ?? '';
    const next = this.wordList[this.wordIdx + 1] ?? '';
    const after = this.wordList[this.wordIdx + 2] ?? '';
    this.stage.setWord(current, next, after);
    this.stage.computeLayout(this.ctx, this.width, this.keyboard.geom.topY);
  }

  private loadCurrentSentence(): void {
    const raw = this.sentences[this.sentenceIdx] ?? '';
    this.sentenceWords = raw.split(' ').filter(Boolean);
    this.sentenceWordIdx = 0;
    this.waitingForSpace = false;
    this.loadCurrentSentenceWord();
    this.renderSentenceRibbon();
  }

  private loadCurrentSentenceWord(): void {
    const current = this.sentenceWords[this.sentenceWordIdx] ?? '';
    const next = this.sentenceWords[this.sentenceWordIdx + 1] ?? '';
    const after = this.sentenceWords[this.sentenceWordIdx + 2] ?? '';
    this.stage.setWord(current, next, after);
    this.stage.computeLayout(this.ctx, this.width, this.keyboard.geom.topY);
  }

  private renderSentenceRibbon(): void {
    this.sentenceRibbon.innerHTML = '';
    this.sentenceWords.forEach((word, idx) => {
      const span = document.createElement('span');
      span.className = 'sent-word';
      if (idx < this.sentenceWordIdx) span.classList.add('done');
      else if (idx === this.sentenceWordIdx) span.classList.add('current');
      span.textContent = word;
      this.sentenceRibbon.appendChild(span);
    });
  }

  private renderHudHeader(code: string, name: string, bars: number, progressLabel: string): void {
    this.hudLevelNum.textContent = code;
    this.hudLevelName.textContent = name;
    this.hudProgressLabel.textContent = progressLabel;

    this.hudGravityBars.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const span = document.createElement('span');
      span.className = i < bars ? 'bar active' : 'bar';
      this.hudGravityBars.appendChild(span);
    }

    this.hudProgress.innerHTML = '';
    for (let i = 0; i < 10; i++) {
      const seg = document.createElement('span');
      seg.className = 'progress-seg';
      this.hudProgress.appendChild(seg);
    }
    this.updateHudNumbers();
  }

  private updateHudNumbers(popCombo = false): void {
    this.hudScore.textContent = String(this.score).padStart(5, '0');
    this.hudCombo.textContent = `x${this.combo}`;
    this.hudCombo.classList.toggle('hot', this.combo >= 10);

    if (popCombo) {
      this.hudCombo.classList.remove('pop');
      void this.hudCombo.offsetWidth;
      this.hudCombo.classList.add('pop');
    }

    let ratio = 0;
    if (this.playMode === 'adventure') {
      ratio = this.adventure.getProgressRatio();
    } else if (this.playMode === 'levels') {
      ratio = this.wordIdx / Math.max(1, this.wordList.length);
    } else if (this.playMode === 'sentence') {
      const sentProgress =
        (this.sentenceIdx + this.sentenceWordIdx / Math.max(1, this.sentenceWords.length)) /
        Math.max(1, this.sentences.length);
      ratio = sentProgress;
    } else {
      ratio = 1 - this.speedTimeLeft / Math.max(1, this.speedDurationSec);
    }

    const filledCount = Math.max(0, Math.min(10, Math.round(ratio * 10)));
    const segs = this.hudProgress.children;
    for (let i = 0; i < segs.length; i++) {
      segs[i].classList.toggle('filled', i < filledCount);
    }
  }

  private updateTimerDisplay(): void {
    const secs = Math.max(0, Math.ceil(this.speedTimeLeft));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    this.hudTimer.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    this.hudTimer.classList.toggle('urgent', this.hasStartedTyping && secs <= 10 && secs > 0);
  }

  private computeLiveWpm(now: number): number {
    if (!this.hasStartedTyping || this.correctTyped === 0) return 0;
    const elapsedMin = Math.max(0.015, (now - this.startTime) / 60000);
    return Math.round(this.correctTyped / 5 / elapsedMin);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (this.mode === 'cleared') {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.handlePrimaryNextAction();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        this.openLevels();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        this.restartCurrentMode();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        this.keyboard.triggerKey(e.key, true);
        this.sound.playKeyHit(0, e.key.charCodeAt(0));
      }
      return;
    }

    if (this.mode === 'levels') {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        this.closeLevels();
      }
      return;
    }

    if (this.mode === 'pets') {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        this.closePets();
      }
      return;
    }

    // Playing mode
    if (e.key === 'Escape') {
      e.preventDefault();
      this.openLevels();
      return;
    }

    if (e.key === ' ') {
      e.preventDefault();
      if (this.waitingForSpace) {
        this.processInput(' ');
      }
      return;
    }

    if (/^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      this.processInput(e.key.toUpperCase());
    }
  }

  private processInput(char: string): void {
    if (!this.hasStartedTyping) {
      this.hasStartedTyping = true;
      this.startTime = performance.now();
      this.startHint.classList.add('fade-out');
    }

    if (this.playMode === 'adventure') {
      this.processAdventureInput(char);
      return;
    }

    // Handle Spacebar press between words in Sentence Mode
    if (this.waitingForSpace) {
      this.totalTyped++;
      const isCorrect = char === ' ';
      const keyState = this.keyboard.triggerKey(char, isCorrect);
      if (isCorrect) {
        this.correctTyped++;
        this.combo++;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;
        this.sound.playKeyHit(this.combo, 32);
        this.waitingForSpace = false;
        this.sentenceWordIdx++;
        this.loadCurrentSentenceWord();
        this.renderSentenceRibbon();

        const nextSlot = this.stage.getCurrentLetter();
        if (keyState && nextSlot) {
          this.fx.spawnFlowLine(keyState.cx, keyState.cy - 8, nextSlot.x, nextSlot.y);
        }
        this.fx.spawnDust(this.width * 0.5, this.stage.baselineY - 4, 2, false);
        this.addTrauma(0.14);
        this.updateHudNumbers(true);
      } else {
        this.combo = 0;
        this.mistakeCountByKey.set('SPASI', (this.mistakeCountByKey.get('SPASI') ?? 0) + 1);
        this.sound.playError();
        this.addTrauma(0.24);
        if (keyState) this.fx.spawnDust(keyState.cx, keyState.cy - 10, 2, true);
        this.updateHudNumbers(false);
      }
      return;
    }

    const active = this.stage.getCurrentLetter();
    if (!active) return;

    this.totalTyped++;
    const isCorrect = char === active.char;
    const keyState = this.keyboard.triggerKey(char, isCorrect);

    if (isCorrect) {
      this.correctTyped++;
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      this.pet.triggerHit(this.combo);

      const destroyed = this.stage.destroyCurrentLetter();
      const hitX = destroyed ? destroyed.x : this.width * 0.5;
      const hitY = destroyed ? destroyed.y : this.stage.baselineY - 70;
      const hitW = destroyed ? destroyed.width : 80;
      const hitH = destroyed ? destroyed.height : 120;

      const wordDone = this.stage.isWordComplete();
      const basePoints = 10 + Math.min(this.combo, 60) * 2;
      const wordBonus = wordDone ? 65 + this.stage.word.length * 14 + Math.min(this.combo, 50) * 2 : 0;
      const gained = basePoints + wordBonus;
      this.score += gained;

      this.sound.playKeyHit(this.combo, char.charCodeAt(0));

      if (keyState) {
        this.fx.spawnFlowLine(keyState.cx, keyState.cy - 6, hitX, hitY);
      }

      const style = this.pickDestructionStyle();
      this.triggerDestructionFx(style, char, hitX, hitY, hitW, hitH, wordDone, keyState?.cx, keyState?.cy);

      if (keyState && (wordDone || this.combo % 2 === 0)) {
        this.fx.spawnFlyingKeycap(char, keyState.cx, keyState.cy, hitX, hitY, true);
      }

      this.fx.spawnText(`+${gained}`, hitX + (Math.random() - 0.5) * 28, hitY - hitH * 0.48, 'score');
      this.addTrauma(wordDone ? 0.42 : style === 'crush' ? 0.28 : 0.2);

      if (this.combo === 10) {
        this.fx.spawnText('x10 MEMBARA!', this.width * 0.5, this.stage.baselineY - 110, 'hype');
      } else if (this.combo === 25) {
        this.fx.spawnText('x25 ON FIRE!', this.width * 0.5, this.stage.baselineY - 110, 'hype');
      } else if (this.combo === 40) {
        this.fx.spawnText('x40 KILAT!', this.width * 0.5, this.stage.baselineY - 110, 'hype');
      } else if (this.combo > 0 && this.combo % 50 === 0) {
        this.fx.spawnText(`x${this.combo} GILA!`, this.width * 0.5, this.stage.baselineY - 110, 'hype');
      } else if (!wordDone && this.combo % 5 === 0) {
        const label = COMIC_WORDS_HIT[this.combo % COMIC_WORDS_HIT.length];
        this.fx.spawnText(
          label,
          hitX + (hitX < this.width * 0.5 ? -85 : 85),
          hitY + 12,
          'comic'
        );
      }

      if (wordDone) {
        this.onWordCompleted(hitX, hitY);
      }

      this.updateHudNumbers(true);
    } else {
      this.combo = 0;
      const expected = active.char;
      this.mistakeCountByKey.set(expected, (this.mistakeCountByKey.get(expected) ?? 0) + 1);

      this.sound.playError();
      this.stage.triggerMistake();
      this.pet.triggerOops();
      this.addTrauma(0.28);
      if (keyState) {
        this.fx.spawnDust(keyState.cx, keyState.cy - 10, 2, true);
      }
      this.updateHudNumbers(false);
    }
  }

  private pickDestructionStyle(): DestructionStyle {
    const cycle = (this.combo + this.wordsClearedCount) % 4;
    if (cycle === 1) return 'slice';
    if (cycle === 2) return 'crush';
    return 'shatter';
  }

  private triggerDestructionFx(
    style: DestructionStyle,
    char: string,
    hitX: number,
    hitY: number,
    hitW: number,
    hitH: number,
    wordDone: boolean,
    keyX?: number,
    keyY?: number
  ): void {
    const floorY = this.stage.baselineY;

    if (style === 'slice') {
      this.sound.playSlice();
      this.fx.spawnDiagonalSlice(char, this.stage.fontSize, hitX, floorY);
      this.fx.spawnLetterShatter(hitX, hitY, hitW * 0.6, hitH * 0.6, 0.55);
      this.fx.spawnDust(hitX, floorY - 4, 1, false);
      this.fx.spawnShockRing(hitX, floorY + 4, 130, '#ff5a1c', 3);
    } else if (style === 'crush') {
      this.sound.playCrush();
      this.fx.spawnGravityCrush(char, this.stage.fontSize, hitX, floorY, hitW, hitH);
      this.fx.spawnDust(hitX, floorY - 4, 2, false);
    } else {
      this.fx.spawnLetterShatter(hitX, hitY, hitW, hitH, wordDone ? 1.35 : 0.95);
      this.fx.spawnDust(hitX, floorY - 4, wordDone ? 3 : 1, false);
      this.fx.spawnShockRing(
        hitX,
        floorY + 4,
        wordDone ? 220 : 120,
        '#ff4a1c',
        wordDone ? 5 : 3
      );
      const roll = (this.combo + char.charCodeAt(0)) % 3;
      if (roll === 0) this.fx.spawnSlash(hitX, hitY, 'slash');
      else if (roll === 1) this.fx.spawnSlash(hitX, hitY, 'starburst');
      else if (keyX !== undefined && keyY !== undefined) this.fx.spawnSlash(keyX, keyY - 10, 'bolt');
    }
  }

  private onWordCompleted(hitX: number, hitY: number): void {
    this.wordsClearedCount++;
    this.fx.spawnFloorCrack(hitX, this.stage.baselineY + 4, 1.15);

    const now = performance.now();
    const canFlash = !this.reduceFx && now - this.lastFlashTime > 480;
    const shouldImpactFlash =
      canFlash && this.combo >= 6 && (this.wordsClearedCount % 3 === 0 || this.combo % 10 < 3);

    if (shouldImpactFlash) {
      this.impactFlashTimer = 0.085;
      this.hitStopTimer = 0.045;
      this.lastFlashTime = now;
      this.addTrauma(0.58);
    } else {
      this.hitStopTimer = this.reduceFx ? 0 : 0.025;
    }

    this.sound.playWordClear(this.combo, shouldImpactFlash);
    this.fx.spawnConfetti(this.width * 0.5, hitY - 20, shouldImpactFlash ? 34 : 18, 440);

    const stamp = COMIC_WORDS_CLEAR[this.wordsClearedCount % COMIC_WORDS_CLEAR.length];
    const side = this.wordsClearedCount % 2 === 0 ? -1 : 1;
    this.fx.spawnText(
      stamp,
      this.width * 0.5 + side * Math.min(260, this.width * 0.25),
      this.stage.baselineY - 30,
      'comic'
    );

    if (this.playMode === 'levels') {
      this.wordIdx++;
      if (this.wordIdx >= this.wordList.length) {
        this.finishRun();
      } else {
        this.loadCurrentWord();
      }
    } else if (this.playMode === 'sentence') {
      if (this.sentenceWordIdx < this.sentenceWords.length - 1) {
        // Require pressing SPACEBAR before next word in the sentence!
        this.waitingForSpace = true;
      } else {
        // Sentence completed!
        this.sentenceIdx++;
        if (this.sentenceIdx >= this.sentences.length) {
          this.finishRun();
        } else {
          this.loadCurrentSentence();
        }
      }
    } else {
      // Speed mode — endless word stream until countdown hits 0
      this.wordIdx++;
      this.loadCurrentWord();
    }
  }

  private processAdventureInput(char: string): void {
    const preKey = this.keyboard.getKey(char);
    const keyX = preKey ? preKey.cx : this.width * 0.5;
    const keyY = preKey ? preKey.cy - 8 : this.keyboard.geom.topY;

    this.totalTyped++;
    const result = this.adventure.handleInput(char, keyX, keyY, this.getAdventureCallbacks());
    const keyState = this.keyboard.triggerKey(char, result.correct);

    if (result.correct) {
      this.correctTyped++;
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      this.sound.playKeyHit(this.combo, char.charCodeAt(0));
      this.addTrauma(0.14);
      this.updateHudNumbers(true);
    } else {
      this.combo = 0;
      if (result.expectedChar) {
        this.mistakeCountByKey.set(
          result.expectedChar,
          (this.mistakeCountByKey.get(result.expectedChar) ?? 0) + 1
        );
      }
      this.sound.playFriendlyBoing();
      this.pet.triggerOops();
      this.addTrauma(0.16);
      if (keyState) {
        this.fx.spawnDust(keyState.cx, keyState.cy - 10, 2, true);
      }
      this.updateHudNumbers(false);
    }
  }

  private getAdventureCallbacks(): AdventureCallbacks {
    return {
      onScore: (points, stars, label, x, y) => {
        this.score += points;
        if (stars > 0) {
          this.stored.stars += stars;
          this.saveProgress();
          this.updateStarHud();
        }
        this.fx.spawnText(label, x, y - 28, 'score');
        this.updateHudNumbers(false);
      },
      onLetterHit: (_char, monster, fromX, fromY) => {
        this.pet.triggerHit(this.combo);
        this.sound.playLaserZap(this.combo);
        this.fx.spawnFlowLine(fromX, fromY, monster.x, monster.y);
        this.fx.spawnLetterShatter(monster.x, monster.y, 26, 28, 0.42);
      },
      onMonsterCleared: (monster: WordMonster) => {
        this.wordsClearedCount++;
        this.sound.playStarCollect();
        const isBoss = monster.kind === 'boss';
        this.fx.spawnConfetti(monster.x, monster.y, isBoss ? 48 : 16, isBoss ? 460 : 320);
        this.fx.spawnShockRing(monster.x, monster.y, isBoss ? 220 : 105, monster.color, isBoss ? 4.5 : 3);
        if (isBoss) {
          this.sound.playBossDefeat();
          this.pet.triggerCelebrate('BOSS KALAH!');
          this.addTrauma(0.55);
          if (!this.reduceFx) {
            this.impactFlashTimer = 0.085;
            this.hitStopTimer = 0.04;
          }
        } else if (this.wordsClearedCount % 4 === 0) {
          this.pet.say('MANTAP!', 1.2);
        }
      },
      onPlayerDamaged: (heartsLeft) => {
        this.combo = 0;
        this.sound.playShieldHit();
        this.pet.triggerOops();
        this.addTrauma(0.32);
        this.fx.spawnText(
          heartsLeft > 0 ? 'AWAS! -1 ❤️' : 'PERISAI PECAH!',
          this.width * 0.5,
          this.keyboard.geom.topY - 52,
          'comic'
        );
        this.updateHudNumbers(false);
      },
      onWaveChanged: (_wave, isBoss, isBonus) => {
        if (isBoss) this.pet.say('LAWAN BOSS!', 1.8);
        else if (isBonus) this.pet.triggerCelebrate('HUJAN BINTANG!');
        else this.pet.triggerCelebrate('WAVE BARU!');
      },
      onWorldCleared: (victory, starsEarned) => {
        this.adventureLastVictory = victory;
        this.finishAdventureRun(victory, starsEarned);
      },
    };
  }

  private finishAdventureRun(victory: boolean, starsEarned: number): void {
    this.mode = 'cleared';
    this.endTime = performance.now();
    const elapsedMin = Math.max(0.02, (this.endTime - this.startTime) / 60000);
    const wpm = Math.max(0, Math.round(this.correctTyped / 5 / elapsedMin));
    const acc = this.totalTyped > 0 ? Math.round((this.correctTyped / this.totalTyped) * 100) : 100;

    if (victory) {
      this.sound.playLevelClear();
      this.fx.spawnConfetti(this.width * 0.5, this.height * 0.32, 85, 560);
      this.pet.triggerCelebrate('MENANG!');
    } else {
      this.sound.playFriendlyBoing();
      this.pet.say('COBA LAGI YUK!', 2.0);
    }

    const stars = victory ? (this.adventure.hearts >= 4 && acc >= 90 ? 3 : this.adventure.hearts >= 2 ? 2 : 1) : 0;
    const world = this.adventure.world;
    if (victory) {
      const prev = this.stored.adventureWorlds[world.id];
      this.stored.adventureWorlds[world.id] = {
        bestScore: Math.max(prev?.bestScore ?? 0, this.score),
        stars: Math.max(prev?.stars ?? 0, stars),
      };
      this.saveProgress();
    }

    this.clearedKicker.textContent = victory
      ? `MENANG! — ${world.code} ${world.name}`
      : `PERISAI HABIS — ${world.code} ${world.name}`;
    this.statWpm.textContent = String(wpm);
    this.statAcc.innerHTML = `${acc}<span class="stat-unit">%</span>`;

    this.clearedStars.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const s = document.createElement('span');
      s.className = i < stars ? 'star earned' : 'star';
      s.textContent = '★';
      this.clearedStars.appendChild(s);
    }

    this.clearedFeedback.textContent = victory
      ? `HEBAT! +${starsEarned} ⭐ BINTANG DIKUMPULKAN (TOTAL: ${this.stored.stars} ⭐).`
      : `KAMU DAPAT +${starsEarned} ⭐ BINTANG! AYO COBA LAGI!`;

    this.btnNextLevel.innerHTML = victory
      ? `<kbd>ENTER</kbd><span>PULAU BERIKUTNYA</span>`
      : `<kbd>ENTER</kbd><span>COBA LAGI PULAU INI</span>`;

    this.clearedScreen.classList.remove('hidden');
  }

  private finishRun(): void {
    this.mode = 'cleared';
    this.endTime = performance.now();
    this.waitingForSpace = false;
    this.sound.playLevelClear();
    this.fx.spawnConfetti(this.width * 0.5, this.height * 0.32, 75, 560);

    const elapsedMin =
      this.playMode === 'speed'
        ? this.speedDurationSec / 60
        : Math.max(0.02, (this.endTime - this.startTime) / 60000);
    const wpm = Math.max(0, Math.round(this.correctTyped / 5 / elapsedMin));
    const acc = this.totalTyped > 0 ? Math.round((this.correctTyped / this.totalTyped) * 100) : 100;

    let stars = 1;
    let kickerText = 'SELESAI';
    let extraNote = '';

    if (this.playMode === 'levels') {
      const level = LEVELS[this.currentLevelIdx];
      kickerText = `SELESAI — ${level.code} ${level.name}`;
      stars = this.computeStars(wpm, acc, level.targetWpm);
      const prev = this.stored.levels[level.id];
      this.stored.levels[level.id] = {
        bestWpm: Math.max(prev?.bestWpm ?? 0, wpm),
        bestAcc: Math.max(prev?.bestAcc ?? 0, acc),
        stars: Math.max(prev?.stars ?? 0, stars),
      };
      this.btnNextLevel.innerHTML = `<kbd>ENTER</kbd><span>LEVEL BERIKUTNYA</span>`;
    } else if (this.playMode === 'sentence') {
      kickerText = 'SELESAI — MODE KALIMAT';
      stars = this.computeStars(wpm, acc, [28, 48, 68]);
      const prevBest = this.stored.bestSentenceWpm;
      if (wpm > prevBest) this.stored.bestSentenceWpm = wpm;
      extraNote = ` REKOR KALIMAT: ${this.stored.bestSentenceWpm} WPM.`;
      this.btnNextLevel.innerHTML = `<kbd>ENTER</kbd><span>KALIMAT BARU</span>`;
    } else {
      kickerText = `SELESAI — KECEPATAN ${this.speedDurationSec} DETIK`;
      stars = this.computeStars(wpm, acc, [32, 54, 76]);
      const prevBest = this.stored.bestSpeedWpm[this.speedDurationSec] ?? 0;
      const isNewRecord = wpm > prevBest;
      if (isNewRecord) this.stored.bestSpeedWpm[this.speedDurationSec] = wpm;
      extraNote = isNewRecord
        ? ` REKOR BARU! ${this.wordsClearedCount} KATA SELESAI.`
        : ` ${this.wordsClearedCount} KATA · REKOR: ${this.stored.bestSpeedWpm[this.speedDurationSec]} WPM.`;
      this.btnNextLevel.innerHTML = `<kbd>ENTER</kbd><span>TES LAGI (${this.speedDurationSec}D)</span>`;
    }

    const bonusStarCoins = stars * 2;
    this.stored.stars += bonusStarCoins;
    this.pet.triggerCelebrate(`+${bonusStarCoins}⭐`);
    this.updateStarHud();
    this.saveProgress();

    this.clearedKicker.textContent = kickerText;
    this.statWpm.textContent = String(wpm);
    this.statAcc.innerHTML = `${acc}<span class="stat-unit">%</span>`;

    this.clearedStars.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const s = document.createElement('span');
      s.className = i < stars ? 'star earned' : 'star';
      s.textContent = '★';
      this.clearedStars.appendChild(s);
    }

    let worstKey = '';
    let worstCount = 0;
    for (const [k, count] of this.mistakeCountByKey.entries()) {
      if (count > worstCount) {
        worstCount = count;
        worstKey = k;
      }
    }

    if (worstCount === 0) {
      this.clearedFeedback.textContent =
        (stars === 3
          ? `SEMPURNA! KOMBO MAX x${this.maxCombo}.`
          : `TANPA TOMBOL LEMAH. LEBIH CEPAT LAGI! (KOMBO x${this.maxCombo})`) +
        extraNote +
        ` (+${bonusStarCoins} ⭐)`;
    } else {
      this.clearedFeedback.textContent =
        `TOMBOL SERING MELESET: "${worstKey}" (${worstCount}x).` +
        extraNote +
        ` (+${bonusStarCoins} ⭐)`;
    }

    this.clearedScreen.classList.remove('hidden');
  }

  private computeStars(wpm: number, acc: number, thresholds: [number, number, number]): number {
    let stars = 1;
    if (wpm >= thresholds[1] && acc >= 90) stars = 2;
    if (wpm >= thresholds[2] && acc >= 94) stars = 3;
    return stars;
  }

  private openLevels(): void {
    this.mode = 'levels';
    this.clearedScreen.classList.add('hidden');
    this.petsScreen.classList.add('hidden');
    this.levelsScreen.classList.remove('hidden');
    this.startHint.classList.add('fade-out');
    this.renderLevelsGrid();
  }

  private closeLevels(): void {
    this.levelsScreen.classList.add('hidden');
    if (this.playMode === 'levels' && this.wordIdx >= this.wordList.length) {
      this.mode = 'cleared';
      this.clearedScreen.classList.remove('hidden');
    } else {
      this.mode = 'playing';
      if (!this.hasStartedTyping) {
        this.startHint.classList.remove('fade-out');
      }
    }
  }

  private openPets(): void {
    this.mode = 'pets';
    this.clearedScreen.classList.add('hidden');
    this.levelsScreen.classList.add('hidden');
    this.petsScreen.classList.remove('hidden');
    this.startHint.classList.add('fade-out');
    this.renderPetsGrid();
  }

  private closePets(): void {
    this.petsScreen.classList.add('hidden');
    this.mode = 'playing';
    if (!this.hasStartedTyping) {
      this.startHint.classList.remove('fade-out');
    }
  }

  private renderPetsGrid(): void {
    this.petsTitle.textContent = `KOLEKSI PET KEYBOARD — ⭐ ${this.stored.stars} BINTANG`;
    this.petsGrid.innerHTML = '';

    for (const petSpec of PETS) {
      const unlocked = this.stored.unlockedPets.includes(petSpec.id);
      const isActive = this.stored.activePet === petSpec.id;
      const canAfford = this.stored.stars >= petSpec.cost;

      const card = document.createElement('button');
      card.className = isActive
        ? 'level-card pet-card active'
        : unlocked
          ? 'level-card pet-card'
          : 'level-card pet-card locked';

      const statusText = isActive
        ? 'DIPAKAI'
        : unlocked
          ? 'PILIH'
          : `BUKA ${petSpec.cost} ⭐`;

      card.innerHTML = `
        <div class="pet-badge-row">
          <span class="pet-swatch" style="background:${petSpec.primaryColor};color:#171615;">${petSpec.name[0]}</span>
          <span class="pet-status-tag">${statusText}</span>
        </div>
        <div class="level-card-name">${petSpec.name} · ${petSpec.species.toUpperCase()}</div>
        <div class="level-card-desc">${petSpec.desc}</div>
        <div class="level-card-best">${
          unlocked
            ? isActive
              ? 'Sedang menemanimu di keyboard!'
              : 'Sudah dimiliki — klik untuk pakai'
            : canAfford
              ? 'Bintang cukup! Klik untuk buka'
              : `Butuh ${petSpec.cost - this.stored.stars} ⭐ lagi`
        }</div>
      `;

      card.addEventListener('click', () => {
        if (unlocked) {
          this.stored.activePet = petSpec.id;
          this.pet.setPet(petSpec.id);
          this.sound.playStarCollect();
          this.saveProgress();
          this.updateStarHud();
          this.renderPetsGrid();
        } else if (canAfford) {
          this.stored.stars -= petSpec.cost;
          this.stored.unlockedPets.push(petSpec.id);
          this.stored.activePet = petSpec.id;
          this.pet.setPet(petSpec.id);
          this.sound.playBossDefeat();
          this.saveProgress();
          this.updateStarHud();
          this.renderPetsGrid();
        } else {
          this.sound.playFriendlyBoing();
        }
      });

      this.petsGrid.appendChild(card);
    }
  }

  private renderLevelsGrid(): void {
    this.levelsGrid.innerHTML = '';

    if (this.playMode === 'adventure') {
      this.levelsTitle.textContent = 'PILIH PULAU PETUALANGAN (P1–P6)';
      this.levelsSub.textContent = 'Belajar mengetik bertahap dari Home Row sampai Master Anak!';

      ADVENTURE_WORLDS.forEach((world, idx) => {
        const prog = this.stored.adventureWorlds[world.id];
        const card = document.createElement('button');
        card.className = idx === this.currentWorldIdx ? 'level-card active' : 'level-card';
        const starsHtml = prog ? '★'.repeat(prog.stars) + '☆'.repeat(3 - prog.stars) : '☆☆☆';
        const bestText = prog
          ? `TERBAIK: ${prog.bestScore} SKOR · BOSS ${world.bossEmoji}`
          : `FOKUS: ${world.focusKeys}`;

        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-card-num">${world.code} ${world.bossEmoji}</span>
            <span class="level-card-stars">${starsHtml}</span>
          </div>
          <div class="level-card-name">${world.name}</div>
          <div class="level-card-desc">${world.subtitle}</div>
          <div class="level-card-best">${bestText}</div>
        `;
        card.addEventListener('click', () => this.startAdventure(idx));
        this.levelsGrid.appendChild(card);
      });
      return;
    }

    this.levelsTitle.textContent = 'PILIH LEVEL (01–15) — BAHASA INDONESIA';
    this.levelsSub.textContent = 'Klik kartu level mana saja untuk mulai bermain';

    LEVELS.forEach((lvl: LevelConfig, idx: number) => {
      const prog = this.stored.levels[lvl.id];
      const card = document.createElement('button');
      card.className =
        this.playMode === 'levels' && idx === this.currentLevelIdx
          ? 'level-card active'
          : 'level-card';

      const starsHtml = prog ? '★'.repeat(prog.stars) + '☆'.repeat(3 - prog.stars) : '☆☆☆';
      const bestText = prog
        ? `TERBAIK: ${prog.bestWpm} WPM · ${prog.bestAcc}%`
        : `${lvl.wordsCount} KATA · TARGET ${lvl.targetWpm[2]} WPM`;

      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-card-num">${lvl.code}</span>
          <span class="level-card-stars">${starsHtml}</span>
        </div>
        <div class="level-card-name">${lvl.name}</div>
        <div class="level-card-desc">${lvl.description}</div>
        <div class="level-card-best">${bestText}</div>
      `;
      card.addEventListener('click', () => this.startLevel(idx));
      this.levelsGrid.appendChild(card);
    });
  }

  private addTrauma(amount: number): void {
    const mult = this.reduceFx ? 0.3 : 1.0;
    this.trauma = Math.min(1, this.trauma + amount * mult);
  }

  private loop = (now: number): void => {
    const rawDt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.elapsedTime += rawDt;
    this.updateFpsTelemetry(now);

    // Speed Mode countdown timer & live WPM update
    if (this.mode === 'playing' && this.hasStartedTyping) {
      const liveWpm = this.computeLiveWpm(now);
      this.hudWpmMini.textContent = `${liveWpm} WPM`;

      if (this.playMode === 'speed') {
        this.hudLiveWpm.textContent = `${liveWpm} WPM`;
        this.speedTimeLeft = Math.max(0, this.speedTimeLeft - rawDt);
        this.updateTimerDisplay();
        this.updateHudNumbers(false);
        if (this.speedTimeLeft <= 0) {
          this.finishRun();
        }
      }
    }

    if (this.trauma > 0) {
      this.trauma = Math.max(0, this.trauma - 2.4 * rawDt);
      this.shakeTime += rawDt * 38;
    }
    if (this.impactFlashTimer > 0) {
      this.impactFlashTimer = Math.max(0, this.impactFlashTimer - rawDt);
    }

    const targetHeat = this.mode === 'playing' ? Math.min(1, this.combo / 45) : 0;
    this.comboHeat += (targetHeat - this.comboHeat) * Math.min(1, rawDt * 3.2);
    this.hudEl.classList.toggle('dark-mode', this.comboHeat > 0.52 && this.mode === 'playing');

    let simDt = rawDt;
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - rawDt);
      simDt = rawDt * 0.08;
    }

    if (this.mode === 'playing' && this.playMode === 'adventure') {
      this.adventure.update(simDt, this.hasStartedTyping, this.getAdventureCallbacks());
      this.updateHudNumbers(false);
    }

    this.keyboard.update(rawDt);
    this.pet.update(rawDt, this.combo);
    this.stage.update(simDt);
    this.fx.update(simDt, this.keyboard.geom.topY + 14);

    this.draw();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private draw(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const impactFlash = this.impactFlashTimer > 0;
    const darkMode = this.comboHeat > 0.52 && this.mode === 'playing';

    ctx.save();
    this.drawBackdrop(ctx, w, h, impactFlash);

    if (this.trauma > 0) {
      const shake = this.trauma * this.trauma;
      const ox = Math.sin(this.shakeTime * 1.7) * 14 * shake;
      const oy = Math.sin(this.shakeTime * 2.3) * 10 * shake;
      const rot = Math.sin(this.shakeTime * 1.1) * 0.014 * shake;
      ctx.translate(w * 0.5 + ox, h * 0.5 + oy);
      ctx.rotate(rot);
      ctx.translate(-w * 0.5, -h * 0.5);
    }

    this.fx.drawFloorRings(ctx, impactFlash);

    const hideWord = this.mode !== 'playing' || this.playMode === 'adventure';
    this.stage.draw(ctx, impactFlash, this.comboHeat, hideWord);

    if (this.mode === 'playing' && this.playMode === 'adventure') {
      this.adventure.draw(ctx, impactFlash, darkMode);
    }

    // Spacebar prompt pill on canvas when waiting for SPACE in Sentence Mode
    if (this.mode === 'playing' && this.waitingForSpace) {
      this.drawSpacePrompt(ctx, impactFlash);
    }

    const targetChar =
      this.mode !== 'playing'
        ? null
        : this.playMode === 'adventure'
          ? this.adventure.getTargetChar()
          : this.waitingForSpace
            ? ' '
            : (this.stage.getCurrentLetter()?.char ?? null);

    // Draw companion pet sitting on top-left bezel of the 2.5D keyboard
    this.pet.draw(
      ctx,
      this.keyboard.geom.centerX,
      this.keyboard.geom.topWidth,
      this.keyboard.geom.topY,
      impactFlash
    );

    this.keyboard.draw(ctx, targetChar, impactFlash, this.comboHeat);

    if (this.keyboard.fingerGuide && this.mode === 'playing') {
      drawFingerHandsWidget(ctx, targetChar, h, darkMode, this.elapsedTime);
    }

    this.fx.drawForeground(ctx, impactFlash);
    ctx.restore();
  }

  private drawSpacePrompt(ctx: CanvasRenderingContext2D, impactFlash: boolean): void {
    const cx = this.width * 0.5;
    const cy = this.stage.baselineY - 40;
    ctx.save();
    ctx.font = '900 32px "Archivo Black", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#171615';
    ctx.strokeText('TEKAN SPASI ␣', cx, cy);
    ctx.fillStyle = impactFlash ? '#ffffff' : '#ff521c';
    ctx.fillText('TEKAN SPASI ␣', cx, cy);
    ctx.restore();
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    impactFlash: boolean
  ): void {
    if (impactFlash) {
      ctx.fillStyle = '#ff5412';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 3;
      const cx = w * 0.5;
      const cy = this.stage.baselineY - 60;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 180, cy + Math.sin(a) * 180);
        ctx.lineTo(cx + Math.cos(a) * Math.max(w, h), cy + Math.sin(a) * Math.max(w, h));
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const heat = this.comboHeat;
    const horizonY = this.keyboard.geom.topY + 10;

    const topColor = blendRgb([238, 232, 224], [38, 27, 46], heat);
    const midColor = blendRgb([224, 216, 206], [24, 18, 30], heat);
    const floorColor = blendRgb([206, 196, 185], [16, 12, 20], heat);

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, topColor);
    bgGrad.addColorStop(Math.max(0.2, Math.min(0.8, horizonY / h)), midColor);
    bgGrad.addColorStop(1, floorColor);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const spot = ctx.createRadialGradient(
      w * 0.5,
      horizonY - 90,
      30,
      w * 0.5,
      horizonY - 40,
      Math.max(w, h) * 0.62
    );
    if (heat > 0.35) {
      spot.addColorStop(0, `rgba(255, 92, 34, ${0.14 + heat * 0.14})`);
      spot.addColorStop(0.55, `rgba(110, 48, 125, ${heat * 0.1})`);
      spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      spot.addColorStop(0, 'rgba(255, 252, 246, 0.55)');
      spot.addColorStop(1, 'rgba(255, 252, 246, 0)');
    }
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);
  }
}

function blendRgb(a: [number, number, number], b: [number, number, number], t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * c);
  const g = Math.round(a[1] + (b[1] - a[1]) * c);
  const bl = Math.round(a[2] + (b[2] - a[2]) * c);
  return `rgb(${r}, ${g}, ${bl})`;
}
