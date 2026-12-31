import {useMemo} from 'react';

interface Petal {
  id: number;
  left: string;
  size: number;
  color: string;
  dx: string;
  dy: string;
  rot: string;
  duration: string;
  delay: string;
  opacity: number;
}

const PETAL_COLORS = [
  '#b81d3a', // ruby rose
  '#d94f6b', // deep blush rose
  '#8f102a', // velvet crimson
  '#f0b5c4', // soft blush
  '#f6e7db', // champagne ivory
];

export function TulipPetals({burstKey, count = 18}: {burstKey: number; count?: number}) {
  const petals = useMemo<Petal[]>(() => {
    const seedBase = (burstKey + 1) * 97;
    return Array.from({length: count}, (_, i) => {
      const pseudo = (n: number) => {
        const x = Math.sin(seedBase + i * 13.7 + n * 41.3) * 10000;
        return x - Math.floor(x);
      };
      return {
        id: i,
        left: `${6 + pseudo(1) * 88}%`,
        size: 14 + Math.floor(pseudo(2) * 14),
        color: PETAL_COLORS[Math.floor(pseudo(3) * PETAL_COLORS.length)],
        dx: `${Math.round((pseudo(4) - 0.5) * 160)}px`,
        dy: `${Math.round(420 + pseudo(5) * 420)}px`,
        rot: `${Math.round((pseudo(6) - 0.5) * 460)}deg`,
        duration: `${(3.8 + pseudo(7) * 3.2).toFixed(2)}s`,
        delay: `${(pseudo(8) * 1.1).toFixed(2)}s`,
        opacity: Number((0.55 + pseudo(9) * 0.38).toFixed(2)),
      };
    });
  }, [burstKey, count]);

  if (burstKey === 0) return null;

  return (
    <div
      key={burstKey}
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
      aria-hidden="true"
    >
      {petals.map((petal) => (
        <span
          key={petal.id}
          className="animate-petal-drift absolute -top-6"
          style={{
            left: petal.left,
            width: `${petal.size}px`,
            height: `${Math.round(petal.size * 1.35)}px`,
            ['--petal-dx' as string]: petal.dx,
            ['--petal-dy' as string]: petal.dy,
            ['--petal-rot' as string]: petal.rot,
            ['--petal-dur' as string]: petal.duration,
            ['--petal-delay' as string]: petal.delay,
            ['--petal-opacity' as string]: String(petal.opacity),
            animationDelay: petal.delay,
          }}
        >
          <svg viewBox="0 0 24 34" className="h-full w-full drop-shadow-sm">
            <path
              d="M12 1C6.5 5 1.8 12.2 2.4 20.5C2.9 27.6 7.4 32.2 12 33C16.6 32.2 21.1 27.6 21.6 20.5C22.2 12.2 17.5 5 12 1Z"
              fill={petal.color}
            />
            <path
              d="M12 4.5C9.2 10.5 8.5 18.5 12 30"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth="0.9"
              fill="none"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}
