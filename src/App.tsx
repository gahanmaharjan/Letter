import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ComposeScreen} from './components/ComposeScreen';
import {FireworksCanvas} from './components/FireworksCanvas';
import {LetterScreen} from './components/LetterScreen';
import {
  EnvelopePhase,
  SealedEnvelopeScreen,
} from './components/SealedEnvelopeScreen';
import {Starfield} from './components/Starfield';
import {TulipPetals} from './components/TulipPetals';
import {
  LetterPayload,
  decodeLetterFromHash,
  getTapCount,
  incrementTapCount,
} from './lib/letterData';

type Screen = 'sealed' | 'letter' | 'compose';

export default function App() {
  const initialHashState = useMemo(() => {
    if (typeof window === 'undefined') {
      return decodeLetterFromHash('');
    }
    return decodeLetterFromHash(window.location.hash);
  }, []);

  const [payload, setPayload] = useState<LetterPayload>(initialHashState.payload);
  const [linkKey, setLinkKey] = useState<string>(initialHashState.linkKey);
  const [screen, setScreen] = useState<Screen>('sealed');
  const [envelopePhase, setEnvelopePhase] = useState<EnvelopePhase>('sealed');
  const [fireworksActive, setFireworksActive] = useState(false);
  const [fireworksIntensity, setFireworksIntensity] = useState<'full' | 'soft'>(
    'full',
  );
  const [showYearBanner, setShowYearBanner] = useState(false);
  const [petalBurstKey, setPetalBurstKey] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [tapCount, setTapCount] = useState(() =>
    typeof window !== 'undefined' ? getTapCount(initialHashState.linkKey) : 0,
  );

  const timersRef = useRef<number[]>([]);
  const autoTriggeredRef = useRef(false);

  const targetMs = useMemo(() => {
    const parsed = Date.parse(payload.opensAt);
    return Number.isNaN(parsed) ? Date.parse('2027-01-01T00:00:00+05:45') : parsed;
  }, [payload.opensAt]);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduledTimers();
  }, [clearScheduledTimers]);

  // Listen for hash changes if user pastes or switches a shared link in-tab
  useEffect(() => {
    const onHashChange = () => {
      const next = decodeLetterFromHash(window.location.hash);
      setPayload(next.payload);
      setLinkKey(next.linkKey);
      setTapCount(getTapCount(next.linkKey));
      setScreen('sealed');
      setEnvelopePhase('sealed');
      setFireworksActive(false);
      setShowYearBanner(false);
      autoTriggeredRef.current = false;
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Keep live countdown ticking smoothly every 250ms while sealed
  useEffect(() => {
    if (screen !== 'sealed') return;
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => window.clearInterval(interval);
  }, [screen]);

  const triggerPetalBurst = useCallback(() => {
    setPetalBurstKey((k) => k + 1);
  }, []);

  const startRevealSequence = useCallback(() => {
    clearScheduledTimers();
    setScreen('sealed');
    setFireworksIntensity('full');
    setFireworksActive(true);
    setShowYearBanner(true);
    setEnvelopePhase('cracking');

    timersRef.current.push(
      window.setTimeout(() => {
        setEnvelopePhase('flap-open');
      }, 650),
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setEnvelopePhase('letter-out');
      }, 1350),
    );

    // Go straight from the fireworks + glowing 2027 + emerging envelope
    // right into the letter while gentle New Year fireworks keep glowing behind.
    timersRef.current.push(
      window.setTimeout(() => {
        setShowYearBanner(false);
        setFireworksIntensity('soft');
        setFireworksActive(true);
        setScreen('letter');
        window.scrollTo({top: 0, behavior: 'auto'});
      }, 2850),
    );
  }, [clearScheduledTimers]);

  // If watching the live countdown hit zero, trigger the reveal automatically
  const initialUnlockedRef = useRef(Date.now() >= targetMs);
  useEffect(() => {
    if (screen !== 'sealed' || envelopePhase !== 'sealed') return;
    if (initialUnlockedRef.current) return;
    if (nowMs >= targetMs && !autoTriggeredRef.current) {
      autoTriggeredRef.current = true;
      startRevealSequence();
    }
  }, [nowMs, targetMs, screen, envelopePhase, startRevealSequence]);

  const handleEarlyTap = useCallback(() => {
    const nextCount = incrementTapCount(linkKey);
    setTapCount(nextCount);
  }, [linkKey]);

  const handleBackToEnvelope = useCallback(() => {
    clearScheduledTimers();
    setShowYearBanner(false);
    setFireworksActive(false);
    setEnvelopePhase('sealed');
    setScreen('sealed');
    window.scrollTo({top: 0, behavior: 'auto'});
  }, [clearScheduledTimers]);

  const handleComposePreview = useCallback(
    (nextPayload: LetterPayload) => {
      setPayload(nextPayload);
      startRevealSequence();
    },
    [startRevealSequence],
  );

  return (
    <div className="night-sky relative min-h-screen w-full overflow-x-hidden">
      <Starfield density={92} />

      <FireworksCanvas active={fireworksActive} intensity={fireworksIntensity} />

      <TulipPetals burstKey={petalBurstKey} count={16} />

      {/* Glowing 2027 midnight banner during the wax-seal break */}
      {showYearBanner ? (
        <div
          className="pointer-events-none fixed inset-x-0 top-10 z-30 flex flex-col items-center text-center sm:top-12"
          aria-live="polite"
        >
          <span className="animate-year-glow font-serif text-6xl font-semibold tracking-[0.06em] text-[#f8e19f] drop-shadow-[0_0_32px_rgba(246,216,139,0.55)] sm:text-7xl">
            2027
          </span>
        </div>
      ) : null}

      {screen === 'sealed' ? (
        <SealedEnvelopeScreen
          payload={payload}
          nowMs={nowMs}
          targetMs={targetMs}
          phase={envelopePhase}
          tapCount={tapCount}
          onEarlyTap={handleEarlyTap}
          onOpenLetter={startRevealSequence}
        />
      ) : null}

      {screen === 'letter' ? (
        <LetterScreen
          payload={payload}
          tapCount={tapCount}
          onReplayReveal={startRevealSequence}
          onBackToEnvelope={handleBackToEnvelope}
          onPetalBurst={triggerPetalBurst}
        />
      ) : null}

      {screen === 'compose' ? (
        <ComposeScreen
          initialPayload={payload}
          onBack={handleBackToEnvelope}
          onPreview={handleComposePreview}
          onApplyPayload={(nextPayload) => {
            setPayload(nextPayload);
          }}
        />
      ) : null}
    </div>
  );
}
