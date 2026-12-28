import { useEffect, useRef } from 'react';

interface HeartParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftSpeed: number;
  driftAmp: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
  color: string;
}

const PALETTE = [
  '#3b82f6', // royal blue
  '#60a5fa', // sky royal blue
  '#9333ea', // electric purple
  '#c084fc', // soft electric violet
  '#10b981', // emerald green
  '#34d399', // luminous neon emerald
];

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  opacity: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = size * 0.6;

  const s = size / 16;
  ctx.beginPath();
  ctx.moveTo(0, 5 * s);
  ctx.bezierCurveTo(0, -1 * s, -9 * s, -5 * s, -9 * s, 2.5 * s);
  ctx.bezierCurveTo(-9 * s, 8 * s, 0, 12.5 * s, 0, 15.5 * s);
  ctx.bezierCurveTo(0, 12.5 * s, 9 * s, 8 * s, 9 * s, 2.5 * s);
  ctx.bezierCurveTo(9 * s, -5 * s, 0, -1 * s, 0, 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function HeartCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(Math.max(Math.floor(width / 24), 28), 58);

    const createParticle = (startRandomY: boolean): HeartParticle => {
      const size = 9 + Math.random() * 17;
      return {
        x: Math.random() * width,
        y: startRandomY ? Math.random() * height : height + 20 + Math.random() * 80,
        size,
        speedY: 0.75 + Math.random() * 1.45,
        driftSpeed: 0.008 + Math.random() * 0.015,
        driftAmp: 18 + Math.random() * 34,
        phase: Math.random() * Math.PI * 2,
        rotation: (Math.random() - 0.5) * 0.55,
        rotSpeed: (Math.random() - 0.5) * 0.012,
        opacity: 0.42 + Math.random() * 0.45,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
      };
    };

    const particles: HeartParticle[] = Array.from({ length: count }, () =>
      createParticle(true)
    );

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.y -= p.speedY;
        p.rotation += p.rotSpeed;
        const swayX = p.x + Math.sin(tick * p.driftSpeed + p.phase) * p.driftAmp;

        // Fade near top edge for seamless exit
        const edgeFade = p.y < 140 ? Math.max(p.y / 140, 0) : 1;
        drawHeart(ctx, swayX, p.y, p.size, p.rotation, p.color, p.opacity * edgeFade);

        if (p.y < -40) {
          particles[i] = createParticle(false);
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60]"
    />
  );
}
