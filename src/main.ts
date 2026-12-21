import './style.css';
import { TypingGame } from './game';

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) throw new Error('Canvas #game-canvas tidak ditemukan.');

  // Wait briefly for web fonts so the giant 3D extruded word renders in Archivo Black immediately
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  new TypingGame(canvas);
}

void bootstrap();
