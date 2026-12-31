import {useMemo} from 'react';

interface StarSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  minOpacity: number;
  maxOpacity: number;
  duration: string;
  delay: string;
  tint: string;
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function Starfield({density = 88}: {density?: number}) {
  const stars = useMemo<StarSpec[]>(() => {
    const rand = seededRandom(20270101);
    const palette = ['#fbf7ef', '#f4e8ca', '#dce7f7', '#f7dce2'];
    return Array.from({length: density}, (_, i) => {
      const sizeRoll = rand();
      const size = sizeRoll > 0.92 ? 2.6 : sizeRoll > 0.65 ? 1.8 : 1.15;
      return {
        id: i,
        left: `${(rand() * 100).toFixed(2)}%`,
        top: `${(rand() * 100).toFixed(2)}%`,
        size,
        minOpacity: 0.14 + rand() * 0.2,
        maxOpacity: 0.55 + rand() * 0.42,
        duration: `${(3.8 + rand() * 5.2).toFixed(2)}s`,
        delay: `${(-rand() * 7).toFixed(2)}s`,
        tint: palette[Math.floor(rand() * palette.length)],
      };
    });
  }, [density]);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {stars.map((star) => (
        <span
          key={star.id}
          className="star absolute rounded-full"
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            backgroundColor: star.tint,
            boxShadow:
              star.size > 2
                ? `0 0 8px 1px ${star.tint}66`
                : `0 0 4px 0 ${star.tint}44`,
            ['--star-min' as string]: String(star.minOpacity),
            ['--star-max' as string]: String(star.maxOpacity),
            ['--star-dur' as string]: star.duration,
            ['--star-delay' as string]: star.delay,
          }}
        />
      ))}
    </div>
  );
}
