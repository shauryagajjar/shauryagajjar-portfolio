import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';

type GameStatus = 'idle' | 'running' | 'gameover';

interface Obstacle {
  kind: 'cactus-sm' | 'cactus-lg' | 'cactus-double' | 'bird';
  x: number;
  y: number;
  w: number;
  h: number;
  wingPhase?: number;
}

interface Cloud {
  x: number;
  y: number;
  speed: number;
}

interface Pebble {
  x: number;
  w: number;
  yOffset: number;
}

const HI_KEY = 'shaurya_portfolio_dino_hi';

// Pixel art bitmap matrices (1 = solid pixel) for authentic Chrome T-Rex
const DINO_STAND: string[] = [
  '..........########..',
  '.........##########.',
  '.........##.#######.',
  '.........##########.',
  '.........##########.',
  '.........#####......',
  '.........########...',
  '....#...#####.......',
  '....##.#######......',
  '....###########.....',
  '....#############...',
  '....############....',
  '.....##########.....',
  '......########......',
  '.......######.......',
  '.......##..##.......',
  '.......##..##.......',
  '.......###.###......',
];

const DINO_RUN_A: string[] = [
  '..........########..',
  '.........##########.',
  '.........##.#######.',
  '.........##########.',
  '.........##########.',
  '.........#####......',
  '.........########...',
  '....#...#####.......',
  '....##.#######......',
  '....###########.....',
  '....#############...',
  '....############....',
  '.....##########.....',
  '......########......',
  '.......######.......',
  '.......##...##......',
  '.......###..........',
  '....................',
];

const DINO_RUN_B: string[] = [
  '..........########..',
  '.........##########.',
  '.........##.#######.',
  '.........##########.',
  '.........##########.',
  '.........#####......',
  '.........########...',
  '....#...#####.......',
  '....##.#######......',
  '....###########.....',
  '....#############...',
  '....############....',
  '.....##########.....',
  '......########......',
  '.......######.......',
  '.......##..##.......',
  '...........###......',
  '....................',
];

const DINO_DUCK_A: string[] = [
  '............................',
  '............................',
  '.............########.......',
  '............##########......',
  '....#......###.########.....',
  '....###..##############.....',
  '....###################.....',
  '.....##################.....',
  '......#############.........',
  '.......##########...........',
  '........###...##............',
  '........####................',
];

const DINO_DUCK_B: string[] = [
  '............................',
  '............................',
  '.............########.......',
  '............##########......',
  '....#......###.########.....',
  '....###..##############.....',
  '....###################.....',
  '.....##################.....',
  '......#############.........',
  '.......##########...........',
  '........##...###............',
  '.............####...........',
];

const CACTUS_SMALL: string[] = [
  '...##...',
  '...##...',
  '#..##...',
  '#..##..#',
  '#..##..#',
  '####...#',
  '...#####',
  '...##...',
  '...##...',
  '...##...',
  '...##...',
];

const CACTUS_LARGE: string[] = [
  '....###....',
  '....###....',
  '.#..###....',
  '##..###..##',
  '##..###..##',
  '##..###..##',
  '######...##',
  '....#######',
  '....###....',
  '....###....',
  '....###....',
  '....###....',
  '....###....',
  '....###....',
];

const BIRD_UP: string[] = [
  '......##......',
  '.....###......',
  '....####......',
  '..#######.....',
  '############..',
  '....########..',
  '......###.....',
];

const BIRD_DOWN: string[] = [
  '..............',
  '..###.........',
  '############..',
  '....########..',
  '.....#####....',
  '......###.....',
  '.......##.....',
];

function drawSprite(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  x: number,
  y: number,
  px: number,
  color: string
) {
  ctx.fillStyle = color;
  for (let row = 0; row < matrix.length; row++) {
    const line = matrix[row];
    for (let col = 0; col < line.length; col++) {
      if (line[col] === '#') {
        ctx.fillRect(Math.round(x + col * px), Math.round(y + row * px), px, px);
      }
    }
  }
}

function playTone(
  audioRef: React.MutableRefObject<AudioContext | null>,
  muted: boolean,
  freq: number,
  duration: number,
  type: OscillatorType = 'square',
  freqEnd?: number
) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioRef.current) {
      audioRef.current = new AudioCtx();
    }
    const ctx = audioRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(0.045, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

/**
 * Interactive Chrome Dino runner built cleanly into the bottom of the portfolio.
 * Supports click/tap to start & jump, Space / ArrowUp to jump, ArrowDown to duck,
 * persistent localStorage high score, milestone chimes, cacti & pterodactyls.
 */
export default function ChromeDino() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<AudioContext | null>(null);

  const [status, setStatus] = useState<GameStatus>('idle');
  const [score, setScore] = useState(0);
  const [hiScore, setHiScore] = useState(() => {
    try {
      return Number(localStorage.getItem(HI_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  });
  const [muted, setMuted] = useState(false);

  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const gameRef = useRef({
    status: 'idle' as GameStatus,
    dinoY: 0,
    dinoVy: 0,
    ducking: false,
    speed: 5.4,
    distance: 0,
    score: 0,
    lastMilestone: 0,
    hiScore: 0,
    animTick: 0,
    spawnTimer: 45,
    obstacles: [] as Obstacle[],
    clouds: [] as Cloud[],
    pebbles: [] as Pebble[],
    width: 570,
    height: 150,
    groundY: 126,
    flashFrames: 0,
  });

  gameRef.current.hiScore = hiScore;

  const resetAndStart = useCallback(() => {
    const g = gameRef.current;
    g.status = 'running';
    g.dinoY = 0;
    g.dinoVy = 0;
    g.ducking = false;
    g.speed = 5.5;
    g.distance = 0;
    g.score = 0;
    g.lastMilestone = 0;
    g.obstacles = [];
    g.spawnTimer = 42;
    g.flashFrames = 0;
    setScore(0);
    setStatus('running');
  }, []);

  const triggerJump = useCallback(() => {
    const g = gameRef.current;
    if (g.status === 'idle' || g.status === 'gameover') {
      resetAndStart();
      g.dinoVy = -10.8;
      playTone(audioRef, mutedRef.current, 420, 0.085, 'square', 640);
      return;
    }
    if (g.status === 'running' && g.dinoY >= -0.5) {
      g.dinoVy = -11.2;
      g.ducking = false;
      playTone(audioRef, mutedRef.current, 440, 0.085, 'square', 680);
    }
  }, [resetAndStart]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const g = gameRef.current;
    const PIX = 2.2;
    const DINO_X = 36;
    const GRAVITY = 0.64;

    const initScenery = () => {
      g.clouds = [
        { x: g.width * 0.28, y: 28, speed: 0.45 },
        { x: g.width * 0.66, y: 44, speed: 0.32 },
        { x: g.width * 0.92, y: 24, speed: 0.5 },
      ];
      g.pebbles = Array.from({ length: 24 }, (_, i) => ({
        x: (i / 24) * g.width + Math.random() * 18,
        w: 2 + Math.floor(Math.random() * 4),
        yOffset: 4 + Math.floor(Math.random() * 9),
      }));
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width));
      const h = 152;
      g.width = w;
      g.height = h;
      g.groundY = h - 24;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (g.clouds.length === 0) initScenery();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const spawnObstacle = () => {
      const canBird = g.score >= 220;
      const roll = Math.random();

      if (canBird && roll < 0.24) {
        const flyHeights = [g.groundY - 26, g.groundY - 46];
        const y = flyHeights[Math.floor(Math.random() * flyHeights.length)];
        g.obstacles.push({
          kind: 'bird',
          x: g.width + 24,
          y,
          w: BIRD_UP[0].length * PIX,
          h: BIRD_UP.length * PIX,
          wingPhase: 0,
        });
      } else if (roll < 0.56) {
        const w = CACTUS_SMALL[0].length * PIX;
        const h = CACTUS_SMALL.length * PIX;
        g.obstacles.push({
          kind: 'cactus-sm',
          x: g.width + 20,
          y: g.groundY - h,
          w,
          h,
        });
      } else if (roll < 0.84) {
        const w = CACTUS_LARGE[0].length * PIX;
        const h = CACTUS_LARGE.length * PIX;
        g.obstacles.push({
          kind: 'cactus-lg',
          x: g.width + 20,
          y: g.groundY - h,
          w,
          h,
        });
      } else {
        const w = CACTUS_SMALL[0].length * PIX * 2 + 4;
        const h = CACTUS_SMALL.length * PIX;
        g.obstacles.push({
          kind: 'cactus-double',
          x: g.width + 20,
          y: g.groundY - h,
          w,
          h,
        });
      }
    };

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(2, (now - lastTime) / 16.6667);
      lastTime = now;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, g.width, g.height);

      // Update physics when running
      if (g.status === 'running') {
        g.animTick += dt;
        g.speed = Math.min(12.2, 5.5 + g.score * 0.0042);
        g.distance += g.speed * dt;

        const nextScore = Math.floor(g.distance * 0.16);
        if (nextScore !== g.score) {
          g.score = nextScore;
          setScore(nextScore);
          if (nextScore > 0 && Math.floor(nextScore / 100) > g.lastMilestone) {
            g.lastMilestone = Math.floor(nextScore / 100);
            g.flashFrames = 26;
            playTone(audioRef, mutedRef.current, 784, 0.07, 'square');
            window.setTimeout(() => {
              playTone(audioRef, mutedRef.current, 1046, 0.11, 'square');
            }, 85);
          }
        }

        // Dino jump / gravity
        const gravityNow = g.ducking && g.dinoY < 0 ? GRAVITY * 1.85 : GRAVITY;
        g.dinoVy += gravityNow * dt;
        g.dinoY += g.dinoVy * dt;
        if (g.dinoY > 0) {
          g.dinoY = 0;
          g.dinoVy = 0;
        }

        // Clouds
        for (const cl of g.clouds) {
          cl.x -= cl.speed * dt;
          if (cl.x < -46) {
            cl.x = g.width + 30 + Math.random() * 60;
            cl.y = 18 + Math.random() * 34;
          }
        }

        // Pebbles
        for (const p of g.pebbles) {
          p.x -= g.speed * dt;
          if (p.x < -10) {
            p.x = g.width + Math.random() * 24;
            p.w = 2 + Math.floor(Math.random() * 5);
          }
        }

        // Spawn obstacles
        g.spawnTimer -= dt;
        if (g.spawnTimer <= 0) {
          spawnObstacle();
          const minGap = Math.max(38, 66 - g.speed * 2.2);
          g.spawnTimer = minGap + Math.random() * 44;
        }

        // Move obstacles & check forgiving hitbox collision
        const isDuck = g.ducking && g.dinoY >= -2;
        const dinoH = (isDuck ? DINO_DUCK_A.length : DINO_STAND.length) * PIX;
        const dinoW = (isDuck ? DINO_DUCK_A[0].length : DINO_STAND[0].length) * PIX;
        const dinoTop = g.groundY - dinoH + g.dinoY;

        const dBox = {
          x: DINO_X + 8,
          y: dinoTop + 6,
          w: dinoW - 18,
          h: dinoH - 10,
        };

        for (const ob of g.obstacles) {
          ob.x -= g.speed * dt;
          if (ob.kind === 'bird') {
            ob.wingPhase = (ob.wingPhase ?? 0) + 0.16 * dt;
          }

          const pad = ob.kind === 'bird' ? 5 : 4;
          const hit =
            dBox.x < ob.x + ob.w - pad &&
            dBox.x + dBox.w > ob.x + pad &&
            dBox.y < ob.y + ob.h - pad &&
            dBox.y + dBox.h > ob.y + pad;

          if (hit) {
            g.status = 'gameover';
            setStatus('gameover');
            playTone(audioRef, mutedRef.current, 210, 0.16, 'sawtooth', 85);
            if (g.score > g.hiScore) {
              g.hiScore = g.score;
              setHiScore(g.score);
              try {
                localStorage.setItem(HI_KEY, String(g.score));
              } catch {
                // ignore storage quota
              }
            }
            break;
          }
        }

        g.obstacles = g.obstacles.filter((ob) => ob.x + ob.w > -30);
        if (g.flashFrames > 0) g.flashFrames -= dt;
      } else if (g.status === 'idle') {
        g.animTick += dt;
        // Gently drift clouds even while idle
        for (const cl of g.clouds) {
          cl.x -= cl.speed * 0.35 * dt;
          if (cl.x < -46) cl.x = g.width + 30;
        }
      }

      // --- DRAW SCENE ---
      const ink = '#e6edf9';
      const mutedInk = 'rgba(180, 198, 232, 0.32)';
      const cactusInk = '#6ab8ff';
      const birdInk = '#9ccaff';

      // Draw pixel clouds
      ctx.fillStyle = 'rgba(180, 198, 232, 0.18)';
      for (const cl of g.clouds) {
        const cx = Math.round(cl.x);
        const cy = Math.round(cl.y);
        ctx.fillRect(cx + 6, cy, 18, 4);
        ctx.fillRect(cx + 2, cy + 4, 28, 5);
        ctx.fillRect(cx + 8, cy - 3, 10, 3);
      }

      // Draw horizon line
      ctx.fillStyle = mutedInk;
      ctx.fillRect(0, g.groundY, g.width, 1.5);

      // Draw ground pebbles
      ctx.fillStyle = 'rgba(180, 198, 232, 0.24)';
      for (const p of g.pebbles) {
        ctx.fillRect(Math.round(p.x), g.groundY + p.yOffset, p.w, 1.5);
      }

      // Draw obstacles
      for (const ob of g.obstacles) {
        if (ob.kind === 'cactus-sm') {
          drawSprite(ctx, CACTUS_SMALL, ob.x, ob.y, PIX, cactusInk);
        } else if (ob.kind === 'cactus-lg') {
          drawSprite(ctx, CACTUS_LARGE, ob.x, ob.y, PIX, cactusInk);
        } else if (ob.kind === 'cactus-double') {
          drawSprite(ctx, CACTUS_SMALL, ob.x, ob.y, PIX, cactusInk);
          drawSprite(ctx, CACTUS_SMALL, ob.x + CACTUS_SMALL[0].length * PIX + 3, ob.y + 2, PIX, cactusInk);
        } else {
          const flap = Math.floor(ob.wingPhase ?? 0) % 2 === 0;
          drawSprite(ctx, flap ? BIRD_UP : BIRD_DOWN, ob.x, ob.y, PIX, birdInk);
        }
      }

      // Draw T-Rex sprite
      const isDuck = g.ducking && g.dinoY >= -2 && g.status === 'running';
      let sprite = DINO_STAND;
      if (g.status === 'running') {
        if (isDuck) {
          sprite = Math.floor(g.animTick / 5) % 2 === 0 ? DINO_DUCK_A : DINO_DUCK_B;
        } else if (g.dinoY < -1) {
          sprite = DINO_STAND;
        } else {
          sprite = Math.floor(g.animTick / 5) % 2 === 0 ? DINO_RUN_A : DINO_RUN_B;
        }
      }

      const dinoHeight = sprite.length * PIX;
      const dinoDrawY = g.groundY - dinoHeight + g.dinoY;
      drawSprite(ctx, sprite, DINO_X, dinoDrawY, PIX, ink);

      // Startled X-eye highlight on game over
      if (g.status === 'gameover') {
        ctx.fillStyle = '#ff6b6b';
        ctx.fillRect(Math.round(DINO_X + 11 * PIX), Math.round(dinoDrawY + 2 * PIX), PIX * 1.4, PIX * 1.4);
      }

      // Subtle milestone score flash shimmer on ground
      if (g.flashFrames > 0 && Math.floor(g.flashFrames / 4) % 2 === 0) {
        ctx.fillStyle = 'rgba(106, 184, 255, 0.45)';
        ctx.fillRect(0, g.groundY, g.width, 2);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  // Keyboard bindings scoped safely: only intercept Space/ArrowUp/ArrowDown when
  // the Dino stage is focused or a run is actively in progress.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const g = gameRef.current;
      const stageFocused =
        stageRef.current &&
        (document.activeElement === stageRef.current ||
          stageRef.current.contains(document.activeElement));

      if (!stageFocused && g.status !== 'running') return;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w') {
        e.preventDefault();
        triggerJump();
      } else if (e.code === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        g.ducking = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.key === 's') {
        gameRef.current.ducking = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [triggerJump]);

  const formatScore = (val: number) => String(Math.min(99999, val)).padStart(5, '0');

  return (
    <section
      aria-label="Interactive Chrome Dino runner"
      className="mt-10 border-t border-white/10 pt-5"
      data-dino-stage=""
    >
      <div className="mb-2 flex items-center justify-between gap-4 text-[12.5px] text-[#94a0b8]">
        <div className="flex items-center gap-3">
          <span className="text-[#fafafa]">Dino Run</span>
          <span className="text-[#7c89a3]">
            {status === 'idle'
              ? 'Tap or press Space to jump'
              : status === 'running'
                ? 'Space / ↑ jump · ↓ duck'
                : 'Game over — tap or press Space'}
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono text-[12px] tabular-nums">
          {hiScore > 0 && <span className="text-[#7c89a3]">HI {formatScore(hiScore)}</span>}
          <span className="text-[#fafafa]">{formatScore(score)}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMuted((m) => !m);
            }}
            aria-label={muted ? 'Unmute game sound' : 'Mute game sound'}
            className="inline-flex h-6 w-6 items-center justify-center rounded text-[#7c89a3] transition-colors hover:text-[#fafafa]"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        data-pointer="dot"
        aria-label={
          status === 'gameover'
            ? `Game over with score ${score}. Activate to restart Chrome Dino.`
            : status === 'running'
              ? 'Jump Chrome Dino'
              : 'Start Chrome Dino runner'
        }
        onPointerDown={(e) => {
          e.preventDefault();
          stageRef.current?.focus({ preventScroll: true });
          triggerJump();
        }}
        className="relative w-full cursor-pointer select-none overflow-hidden rounded-[8px] border border-white/10 bg-[#0d121d]/75 transition-colors hover:border-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38a5ff]"
        style={{ touchAction: 'manipulation' }}
      >
        <canvas
          ref={canvasRef}
          className="block h-[152px] w-full"
        />

        {status === 'gameover' && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#0d121d]/35">
            <div className="font-mono text-[13px] font-medium tracking-[0.16em] text-[#fafafa]">
              GAME OVER
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-[#94a0b8]">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tap or press Space to retry</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
