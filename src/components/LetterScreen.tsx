import {useEffect, useMemo, useState} from 'react';
import {LetterPayload, formatFirstName} from '../lib/letterData';
import {RoseBouquet3D} from './RoseBouquet3D';

interface LetterScreenProps {
  payload: LetterPayload;
  tapCount: number;
  onReplayReveal: () => void;
  onBackToEnvelope: () => void;
  onPetalBurst: () => void;
}

function LetterRoseEmblem() {
  return (
    <svg
      viewBox="0 0 36 40"
      className="h-9 w-8 text-[#a63047]"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="18"
        cy="14"
        r="7.2"
        fill="rgba(181, 27, 56, 0.16)"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M14.2 12.6C15.5 10.2 19.8 10.1 21.1 12.5C22.2 14.6 20.5 17.3 18 17.3C15.8 17.3 14.6 15.6 15.3 14C16.1 12.4 18.4 12.3 19.1 13.7"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path d="M18 21.5V36" stroke="#4f6d4a" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M18 32C13.6 31 11 28.5 10.5 25.2C14 25.8 16.6 28 18 32Z"
        fill="#4f6d4a"
        fillOpacity="0.62"
      />
      <path
        d="M18 30.5C22.4 29.5 25 27 25.5 23.7C22 24.3 19.4 26.5 18 30.5Z"
        fill="#4f6d4a"
        fillOpacity="0.62"
      />
    </svg>
  );
}

export function LetterScreen({
  payload,
  tapCount,
  onReplayReveal,
  onBackToEnvelope,
  onPetalBurst,
}: LetterScreenProps) {
  const [rosesOpen, setRosesOpen] = useState(false);
  const [popKey, setPopKey] = useState(0);
  const firstName = formatFirstName(payload.to);

  const paragraphs = useMemo(() => {
    return payload.body
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
  }, [payload.body]);

  const psLine =
    tapCount > 0
      ? `P.S. You tried to open this ${tapCount} ${tapCount === 1 ? 'time' : 'times'}. I'm not complaining.`
      : 'P.S. You waited. Thank you.';

  const popOutRoses = () => {
    onPetalBurst();
    setPopKey((k) => k + 1);
    setRosesOpen(true);
  };

  useEffect(() => {
    if (!rosesOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setRosesOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [rosesOpen]);

  return (
    <main className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      {/* Pure centered cream cotton letter — tapping pops the 3D rose bouquet straight out */}
      <article
        role="button"
        tabIndex={0}
        onClick={popOutRoses}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            popOutRoses();
          }
        }}
        aria-label="Letter from sender. Tap anywhere on the letter to pop out your 3D bouquet of roses."
        className={`letter-sheet group relative my-auto w-full max-w-[620px] cursor-pointer rounded-[6px] border border-[#d6c29d]/85 px-7 py-10 text-[#2a1f16] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.82),0_1px_0_rgba(255,252,245,0.8)_inset] transition-all duration-300 active:scale-[0.996] sm:px-12 sm:py-14 ${
          rosesOpen ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-[10px] rounded-[3px] border border-[#c6ae82]/35"
          aria-hidden="true"
        />

        <div className="mb-6 flex flex-col items-center text-center">
          <LetterRoseEmblem />
          <div className="mt-2 h-px w-16 bg-[#c6ae82]/55" />
        </div>

        {/* Line-by-line handwriting prose */}
        <div className="space-y-4 font-hand text-[26px] leading-[1.42] text-[#2a1f16] sm:text-[30px]">
          {paragraphs.map((line, index) => {
            const isSalutation = index === 0;
            const isSignature =
              index === paragraphs.length - 1 && paragraphs.length > 2;
            return (
              <p
                key={`${index}-${line.slice(0, 12)}`}
                className={`animate-line-reveal ${
                  isSalutation
                    ? 'font-serif text-[28px] font-medium tracking-tight text-[#231912] sm:text-[32px]'
                    : isSignature
                      ? 'pt-2 text-right font-serif text-[24px] font-medium italic text-[#3b2c20] sm:text-[26px]'
                      : ''
                }`}
                style={{animationDelay: `${160 + index * 290}ms`}}
              >
                {line}
              </p>
            );
          })}
        </div>

        {/* P.S. line */}
        <div
          className="animate-line-reveal mt-8 border-t border-[#d2be99]/55 pt-5"
          style={{animationDelay: `${240 + paragraphs.length * 290}ms`}}
        >
          <p className="font-serif text-base italic leading-relaxed text-[#5c4938] sm:text-[17px]">
            {psLine}
          </p>
          <p className="mt-3 text-center text-xs tracking-[0.06em] text-[#8d745a]/90 transition-colors duration-200 group-hover:text-[#7f1d2d]">
            Tap anywhere on this letter for your roses
          </p>
        </div>
      </article>

      {/* Quiet bottom navigation */}
      <footer
        className={`mt-8 flex w-full max-w-2xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#b8a98d]/80 transition-opacity duration-300 ${
          rosesOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={popOutRoses}
          className="cursor-pointer whitespace-nowrap underline decoration-[#e395a4]/50 underline-offset-4 transition-colors duration-200 hover:text-[#f8dce2]"
        >
          Open roses
        </button>
        <span aria-hidden="true" className="text-[#d4af63]/35">
          ·
        </span>
        <button
          type="button"
          onClick={onReplayReveal}
          className="cursor-pointer whitespace-nowrap underline decoration-[#d4af63]/35 underline-offset-4 transition-colors duration-200 hover:text-[#f5e3b3]"
        >
          Replay reveal
        </button>
        <span aria-hidden="true" className="text-[#d4af63]/35">
          ·
        </span>
        <button
          type="button"
          onClick={onBackToEnvelope}
          className="cursor-pointer whitespace-nowrap underline decoration-[#b8a98d]/30 underline-offset-4 transition-colors duration-200 hover:text-[#fbf6ec]"
        >
          Back to envelope
        </button>
      </footer>

      {/* Pop-out interactive 3D Rose Bouquet overlay with live New Year fireworks behind */}
      {rosesOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="3D Bouquet of Roses"
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#050c19]/30 px-4 py-6 sm:px-8 sm:py-8"
        >
          <div className="flex w-full max-w-4xl items-center justify-between gap-4">
            <div className="text-left">
              <p className="font-serif text-xl text-[#fbf6ec] sm:text-2xl">
                For you, {firstName}
              </p>
              <p className="text-xs text-[#c2b294]/80">
                Drag to rotate · Scroll or pinch to zoom
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRosesOpen(false)}
              className="cursor-pointer rounded-full border border-[#d4af63]/45 px-5 py-2 text-xs font-medium text-[#f5e7c4] transition-colors hover:border-[#e2c275] hover:bg-[#e2c275]/15"
            >
              Back to letter
            </button>
          </div>

          <div className="relative my-auto w-full max-w-4xl">
            <div
              className="pointer-events-none absolute inset-x-12 inset-y-8 rounded-full bg-[radial-gradient(circle,rgba(224,96,126,0.16)_0%,rgba(226,194,117,0.08)_46%,rgba(5,12,25,0)_76%)]"
              aria-hidden="true"
            />
            <RoseBouquet3D key={popKey} variant="expanded" />
          </div>

          <p className="font-serif text-lg italic text-[#e5c77e]/90">
            Happy New Year, 2027.
          </p>
        </div>
      ) : null}
    </main>
  );
}
