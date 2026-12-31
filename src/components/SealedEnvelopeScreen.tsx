import {useEffect, useRef, useState} from 'react';
import {
  LetterPayload,
  SEALED_TAP_MESSAGES,
  WAX_SEAL_IMAGE,
  formatUnlockLabel,
  getCountdownParts,
} from '../lib/letterData';

export type EnvelopePhase = 'sealed' | 'cracking' | 'flap-open' | 'letter-out';

interface SealedEnvelopeScreenProps {
  payload: LetterPayload;
  nowMs: number;
  targetMs: number;
  phase: EnvelopePhase;
  tapCount: number;
  onEarlyTap: () => void;
  onOpenLetter: () => void;
}

export function SealedEnvelopeScreen({
  payload,
  nowMs,
  targetMs,
  phase,
  tapCount,
  onEarlyTap,
  onOpenLetter,
}: SealedEnvelopeScreenProps) {
  const [wiggling, setWiggling] = useState(false);
  const [whisperMessage, setWhisperMessage] = useState<string | null>(null);
  const [whisperKey, setWhisperKey] = useState(0);
  const [sealBrokenImgFailed, setSealBrokenImgFailed] = useState(false);
  const wiggleTimerRef = useRef<number | null>(null);
  const whisperTimerRef = useRef<number | null>(null);

  const countdown = getCountdownParts(targetMs, nowMs);
  const isRevealing = phase !== 'sealed';
  const isFinalTen =
    phase === 'sealed' && !countdown.isUnlocked && countdown.totalSeconds <= 10;

  useEffect(() => {
    return () => {
      if (wiggleTimerRef.current) window.clearTimeout(wiggleTimerRef.current);
      if (whisperTimerRef.current) window.clearTimeout(whisperTimerRef.current);
    };
  }, []);

  const handleEnvelopeTap = () => {
    if (isRevealing) return;
    if (countdown.isUnlocked) {
      onOpenLetter();
      return;
    }

    const message = SEALED_TAP_MESSAGES[tapCount % SEALED_TAP_MESSAGES.length];
    onEarlyTap();
    setWhisperMessage(message);
    setWhisperKey((k) => k + 1);
    setWiggling(false);
    window.requestAnimationFrame(() => {
      setWiggling(true);
    });

    if (wiggleTimerRef.current) window.clearTimeout(wiggleTimerRef.current);
    wiggleTimerRef.current = window.setTimeout(() => setWiggling(false), 540);

    if (whisperTimerRef.current) window.clearTimeout(whisperTimerRef.current);
    whisperTimerRef.current = window.setTimeout(() => setWhisperMessage(null), 2600);
  };

  const pad = (n: number) => String(n).padStart(2, '0');
  const countdownUnits = countdown.days > 0
    ? [
        {label: countdown.days === 1 ? 'Day' : 'Days', value: pad(countdown.days)},
        {label: 'Hours', value: pad(countdown.hours)},
        {label: 'Minutes', value: pad(countdown.minutes)},
        {label: 'Seconds', value: pad(countdown.seconds)},
      ]
    : [
        {label: 'Hours', value: pad(countdown.hours)},
        {label: 'Minutes', value: pad(countdown.minutes)},
        {label: 'Seconds', value: pad(countdown.seconds)},
      ];

  const renderWaxSealContent = () => {
    if (!sealBrokenImgFailed) {
      return (
        <img
          src={WAX_SEAL_IMAGE}
          alt="Crimson rose wax seal"
          referrerPolicy="no-referrer"
          onError={() => setSealBrokenImgFailed(true)}
          className="h-full w-full scale-[1.18] object-cover"
        />
      );
    }

    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#962638] via-[#731826] to-[#4f0f19]">
        <svg viewBox="0 0 36 36" className="h-9 w-9 text-[#d9a8af]" fill="none">
          <path
            d="M18 6C13.5 9.5 11.2 14.5 12 19.6C12.7 23.2 15.1 25 18 25.2C20.9 25 23.3 23.2 24 19.6C24.8 14.5 22.5 9.5 18 6Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M18 25V31" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    );
  };

  return (
    <main className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center px-5 py-8 sm:px-8 sm:py-10">
      {/* Main focal anchor: Sealed Envelope + Timer directly below */}
      <section className="flex w-full max-w-xl flex-col items-center py-4 sm:py-6">
        {/* Final 10-second giant countdown overlay right above the envelope */}
        {isFinalTen ? (
          <div className="mb-6 flex h-28 flex-col items-center justify-center sm:h-32">
            <span
              key={countdown.totalSeconds}
              className="animate-digit-bloom font-serif text-8xl font-semibold tracking-tight text-[#f6dc99] tabular-nums drop-shadow-[0_0_28px_rgba(246,216,139,0.42)] sm:text-9xl"
            >
              {countdown.totalSeconds}
            </span>
          </div>
        ) : (
          <div className="mb-7 text-center sm:mb-9">
            <h1 className="font-serif text-4xl font-medium tracking-tight text-[#fbf6ec] text-balance sm:text-5xl">
              {countdown.isUnlocked && !isRevealing
                ? 'Midnight has arrived.'
                : 'A Surprise For You'}
            </h1>
            {countdown.isUnlocked && !isRevealing ? (
              <p className="mt-2 font-sans text-xs tracking-[0.04em] text-[#cabca2]/85 sm:text-sm">
                Ready to open.
              </p>
            ) : (
              <p className="mt-2 font-sans text-xs tracking-[0.04em] text-[#cabca2]/85 sm:text-sm">
                {formatUnlockLabel(payload.opensAt)}
              </p>
            )}
          </div>
        )}

        {/* Tactile cream envelope */}
        <div
          className={`relative w-full max-w-[390px] sm:max-w-[440px] ${
            !isRevealing && !wiggling ? 'animate-envelope-float' : ''
          }`}
        >
          {/* Ambient golden rim halo behind the envelope */}
          <div
            className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(226,194,117,0.14)_0%,rgba(226,194,117,0)_68%)]"
            aria-hidden="true"
          />

          <div
            className={`envelope-scene relative ${
              wiggling ? 'animate-envelope-wiggle' : ''
            }`}
          >
            <button
              type="button"
              onClick={handleEnvelopeTap}
              disabled={isRevealing}
              aria-label={
                countdown.isUnlocked
                  ? `Open letter for ${payload.to}`
                  : `Sealed envelope for ${payload.to}. Tap the wax seal.`
              }
              className="group relative block aspect-[1.36/1] w-full cursor-pointer rounded-[6px] text-left transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2c275] disabled:cursor-default sm:aspect-[1.46/1]"
            >
              {/* Envelope back body */}
              <div className="paper-cream absolute inset-0 overflow-hidden rounded-[6px] shadow-[0_28px_72px_-18px_rgba(0,0,0,0.78),0_2px_0_rgba(255,250,240,0.65)_inset]" />

              {/* Rising cream letter sheet peeking out during reveal */}
              {phase === 'flap-open' || phase === 'letter-out' ? (
                <div
                  className={`letter-sheet absolute right-[7%] bottom-[12%] left-[7%] z-10 flex h-[78%] flex-col items-center justify-start rounded-[3px] border border-[#d6c29b]/70 px-6 pt-6 shadow-[0_12px_30px_rgba(20,14,10,0.28)] ${
                    phase === 'letter-out' ? 'animate-letter-emerge' : ''
                  }`}
                >
                  <span className="font-serif text-[11px] tracking-[0.2em] text-[#8d7456] uppercase">
                    New Year · 2027
                  </span>
                  <p className="mt-2 font-hand text-2xl text-[#31261d]">
                    Dear {payload.to},
                  </p>
                  <div className="mt-3 h-px w-16 bg-[#c9b086]/60" />
                </div>
              ) : null}

              {/* Subtle gold hairline frame on front face */}
              <div
                className="pointer-events-none absolute inset-[10px] z-20 rounded-[3px] border border-[#bfa472]/35"
                aria-hidden="true"
              />

              {/* Bottom & side envelope folds (clean diagonal SVG geometry) */}
              <svg
                viewBox="0 0 440 290"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-[6px]"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="leftFold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#efe5d3" />
                    <stop offset="100%" stopColor="#e5d6bd" />
                  </linearGradient>
                  <linearGradient id="rightFold" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ece0cc" />
                    <stop offset="100%" stopColor="#e2d2b7" />
                  </linearGradient>
                  <linearGradient id="bottomFold" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="#e9dac1" />
                    <stop offset="100%" stopColor="#f4ecde" />
                  </linearGradient>
                </defs>
                {/* Left flap */}
                <polygon points="0,0 220,156 0,290" fill="url(#leftFold)" opacity="0.72" />
                {/* Right flap */}
                <polygon points="440,0 220,156 440,290" fill="url(#rightFold)" opacity="0.72" />
                {/* Bottom flap */}
                <polygon points="0,290 220,148 440,290" fill="url(#bottomFold)" opacity="0.95" />
                <polyline
                  points="0,290 220,148 440,290"
                  fill="none"
                  stroke="#c8b087"
                  strokeWidth="1"
                  opacity="0.55"
                />
              </svg>

              {/* Top triangular flap that folds open in 3D */}
              <div
                className={`envelope-flap-inner pointer-events-none absolute inset-x-0 top-0 z-30 h-[50%] ${
                  phase === 'flap-open' || phase === 'letter-out'
                    ? 'envelope-flap-open z-0'
                    : ''
                }`}
              >
                <svg
                  viewBox="0 0 440 150"
                  className="h-full w-full drop-shadow-[0_6px_12px_rgba(32,20,10,0.16)]"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="topFlapGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fbf6ec" />
                      <stop offset="100%" stopColor="#efe4cf" />
                    </linearGradient>
                  </defs>
                  <polygon points="0,0 440,0 220,144" fill="url(#topFlapGrad)" />
                  <polyline
                    points="0,0 220,144 440,0"
                    fill="none"
                    stroke="#c9af81"
                    strokeWidth="1.2"
                    opacity="0.7"
                  />
                </svg>
              </div>

              {/* Wax seal centered cleanly on the pure cream envelope */}
              <div
                className="pointer-events-none absolute top-[50%] left-1/2 z-40 h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 sm:h-[84px] sm:w-[84px]"
                aria-hidden="true"
              >
                {phase === 'sealed' ? (
                  <div className="wax-seal-shape relative h-full w-full overflow-hidden border border-[#520f1a]/60 shadow-[0_12px_26px_rgba(32,10,14,0.48),0_2px_4px_rgba(255,214,218,0.18)_inset] transition-transform duration-200 group-hover:scale-[1.04]">
                    {renderWaxSealContent()}
                  </div>
                ) : phase === 'cracking' ? (
                  <>
                    <div
                      className="wax-seal-shape animate-crack-left absolute inset-0 overflow-hidden shadow-[0_10px_22px_rgba(32,10,14,0.4)]"
                      style={{clipPath: 'polygon(0 0, 52% 0, 44% 52%, 54% 100%, 0 100%)'}}
                    >
                      {renderWaxSealContent()}
                    </div>
                    <div
                      className="wax-seal-shape animate-crack-right absolute inset-0 overflow-hidden shadow-[0_10px_22px_rgba(32,10,14,0.4)]"
                      style={{clipPath: 'polygon(52% 0, 100% 0, 100% 100%, 54% 100%, 44% 52%)'}}
                    >
                      {renderWaxSealContent()}
                    </div>
                  </>
                ) : null}
              </div>
            </button>
          </div>
        </div>

        {/* Playful whisper feedback when she taps before midnight */}
        <div className="mt-5 flex min-h-[26px] items-center justify-center">
          {whisperMessage ? (
            <p
              key={whisperKey}
              className="animate-line-reveal font-serif text-lg italic tracking-wide text-[#efd89c]"
              role="status"
              aria-live="polite"
            >
              {whisperMessage}
            </p>
          ) : !countdown.isUnlocked && phase === 'sealed' ? (
            <p className="text-xs tracking-[0.06em] text-[#b9ab90]/75">
              Tap the seal to peek
            </p>
          ) : null}
        </div>

        {/* Timer directly below the envelope (or "Open it" CTA once midnight arrives) */}
        {phase === 'sealed' ? (
          countdown.isUnlocked ? (
            <div className="mt-3 flex flex-col items-center">
              <button
                type="button"
                onClick={onOpenLetter}
                className="cursor-pointer rounded-full border border-[#e5c77e]/65 bg-[#e2c275] px-8 py-3 font-serif text-lg font-semibold tracking-wide text-[#17120c] shadow-[0_12px_36px_-8px_rgba(226,194,117,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ecd496] active:translate-y-0"
              >
                Open it
              </button>
            </div>
          ) : (
            <div
              className="mt-2 flex items-start justify-center gap-5 sm:gap-8"
              aria-label={`Time remaining until letter unlocks: ${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes, ${countdown.seconds} seconds`}
            >
              {countdownUnits.map((unit, idx) => (
                <div key={unit.label} className="flex items-start gap-5 sm:gap-8">
                  <div className="flex flex-col items-center">
                    <span className="font-serif text-4xl font-medium tracking-tight text-[#fbf6ec] tabular-nums sm:text-5xl">
                      {unit.value}
                    </span>
                    <span className="mt-1 font-sans text-[11px] tracking-[0.14em] text-[#c2b294]/80 uppercase">
                      {unit.label}
                    </span>
                  </div>
                  {idx < countdownUnits.length - 1 ? (
                    <span
                      className="pt-1 font-serif text-3xl text-[#d4af63]/55 sm:text-4xl"
                      aria-hidden="true"
                    >
                      :
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="mt-4 h-16" aria-hidden="true" />
        )}
      </section>
    </main>
  );
}
