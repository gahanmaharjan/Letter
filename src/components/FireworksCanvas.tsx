import {useEffect, useRef} from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  radius: number;
  color: string;
  trail: Array<{x: number; y: number}>;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
}

const FIREWORK_COLORS = [
  '#f6d88b', // soft champagne gold
  '#fff4dc', // warm ivory
  '#f3b6c4', // tulip blush pink
  '#e78aa0', // rose petal
  '#e8c474', // antique gold
  '#f9dce2', // pale peony
];

export function FireworksCanvas({
  active,
  intensity = 'full',
}: {
  active: boolean;
  intensity?: 'full' | 'soft';
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles: Particle[] = [];
    const rockets: Rocket[] = [];

    const spawnBurst = (cx: number, cy: number, color: string, count: number) => {
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speed = 1.4 + Math.random() * (intensity === 'full' ? 3.8 : 2.5);
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.009 + Math.random() * 0.011,
          radius: 1.4 + Math.random() * 1.9,
          color: Math.random() > 0.28 ? color : '#fff8ec',
          trail: [],
        });
      }
    };

    const launchRocket = (customX?: number) => {
      const margin = Math.min(120, width * 0.14);
      const x = customX ?? margin + Math.random() * Math.max(80, width - margin * 2);
      const targetY = height * (0.14 + Math.random() * 0.34);
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      rockets.push({
        x,
        y: height + 10,
        vy: -(8.5 + Math.random() * 3.4),
        targetY,
        color,
      });
    };

    // Immediate opening salvo so the midnight moment feels celebratory
    launchRocket(width * 0.28);
    launchRocket(width * 0.72);
    if (intensity === 'full') {
      spawnBurst(width * 0.5, height * 0.28, '#f6d88b', 54);
    }

    let frameId = 0;
    let lastLaunch = performance.now();
    const launchGap = intensity === 'full' ? 680 : 1950;

    const tick = (now: number) => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      if (now - lastLaunch > launchGap) {
        launchRocket();
        if (intensity === 'full' && Math.random() > 0.52) {
          launchRocket();
        }
        lastLaunch = now;
      }

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.988;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.4) {
          spawnBurst(
            r.x,
            r.y,
            r.color,
            intensity === 'full' ? 42 + Math.floor(Math.random() * 20) : 24,
          );
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.trail.push({x: p.x, y: p.y});
        if (p.trail.length > 5) p.trail.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.972;
        p.vy = p.vy * 0.972 + 0.042;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t += 1) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = p.alpha * 0.45;
          ctx.lineWidth = p.radius * 0.9;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [active, intensity]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      aria-hidden="true"
    />
  );
}
