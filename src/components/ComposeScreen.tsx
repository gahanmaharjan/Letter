import {useState} from 'react';
import {ArrowLeft, Check, Copy, Eye, Share2} from 'lucide-react';
import {
  DEFAULT_OPENS_AT,
  LetterPayload,
  MAX_LETTER_CHARS,
  WAX_SEAL_IMAGE,
  buildDefaultLetter,
  buildShareUrl,
  formatUnlockLabel,
  toDatetimeLocalValue,
} from '../lib/letterData';

interface ComposeScreenProps {
  initialPayload: LetterPayload;
  onBack: () => void;
  onPreview: (payload: LetterPayload) => void;
  onApplyPayload: (payload: LetterPayload) => void;
}

export function ComposeScreen({
  initialPayload,
  onBack,
  onPreview,
  onApplyPayload,
}: ComposeScreenProps) {
  const [to, setTo] = useState(initialPayload.to);
  const [from, setFrom] = useState(initialPayload.from);
  const [body, setBody] = useState(initialPayload.body);
  const [opensAt, setOpensAt] = useState(initialPayload.opensAt);
  const [sealedUrl, setSealedUrl] = useState<string | null>(null);
  const [isStamping, setIsStamping] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const currentPayload: LetterPayload = {
    to: to.trim() || initialPayload.to,
    from: from.trim() || initialPayload.from,
    body: body.slice(0, MAX_LETTER_CHARS),
    opensAt,
  };

  const handleResetTemplate = () => {
    setBody(buildDefaultLetter(to, from));
    setSealedUrl(null);
  };

  const handleSealIt = () => {
    setIsStamping(true);
    setCopied(false);
    setShareNote(null);
    onApplyPayload(currentPayload);

    window.setTimeout(() => {
      const url = buildShareUrl(currentPayload);
      setSealedUrl(url);
      setIsStamping(false);
    }, 520);
  };

  const handleCopy = async () => {
    if (!sealedUrl) return;
    try {
      await navigator.clipboard.writeText(sealedUrl);
      setCopied(true);
      setShareNote('Link copied.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setShareNote('Select and copy the link below.');
    }
  };

  const handleShare = async () => {
    if (!sealedUrl) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Midnight Letter for ${currentPayload.to}`,
          text: `I sealed a New Year letter for you. It opens at midnight.`,
          url: sealedUrl,
        });
        return;
      } catch {
        // User cancelled or share sheet unavailable — fall back cleanly
      }
    }
    await handleCopy();
  };

  const handleDatetimeChange = (value: string) => {
    if (!value) return;
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      setOpensAt(parsed.toISOString());
      setSealedUrl(null);
    }
  };

  const handleSetNepalMidnight = () => {
    setOpensAt(DEFAULT_OPENS_AT);
    setSealedUrl(null);
  };

  return (
    <main className="relative z-20 flex min-h-screen w-full flex-col items-center px-5 py-8 sm:px-8 sm:py-10">
      <header className="flex w-full max-w-2xl items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-[#d4c5aa] transition-colors duration-200 hover:text-[#fbf6ec]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to envelope</span>
        </button>
        <span className="font-serif text-lg tracking-wide text-[#f2e8d6]/90">
          Midnight Letter
        </span>
      </header>

      <section className="my-8 w-full max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-[#fbf6ec] sm:text-4xl">
            Seal a letter for midnight
          </h1>
          <p className="mt-2 text-sm text-[#c2b294]/85">
            Your words stay tucked inside the link itself—no account or database needed.
          </p>
        </div>

        <div className="space-y-6 rounded-[8px] border border-[#d4af63]/22 bg-[#0a1730]/75 p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.72)] backdrop-blur-sm sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="letter-to"
                className="mb-2 block text-xs tracking-[0.14em] text-[#cbbd9f] uppercase"
              >
                To
              </label>
              <input
                id="letter-to"
                type="text"
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setSealedUrl(null);
                }}
                placeholder="Sumina Shrestha"
                className="w-full rounded-[6px] border border-[#d4af63]/25 bg-[#061021]/75 px-3.5 py-2.5 text-sm text-[#fbf6ec] placeholder:text-[#8f826a] focus:border-[#e2c275]"
              />
            </div>

            <div>
              <label
                htmlFor="letter-from"
                className="mb-2 block text-xs tracking-[0.14em] text-[#cbbd9f] uppercase"
              >
                From
              </label>
              <input
                id="letter-from"
                type="text"
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setSealedUrl(null);
                }}
                placeholder="Gahan Raj Dangol"
                className="w-full rounded-[6px] border border-[#d4af63]/25 bg-[#061021]/75 px-3.5 py-2.5 text-sm text-[#fbf6ec] placeholder:text-[#8f826a] focus:border-[#e2c275]"
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-4">
              <label
                htmlFor="letter-body"
                className="block text-xs tracking-[0.14em] text-[#cbbd9f] uppercase"
              >
                Your letter
              </label>
              <div className="flex items-center gap-3 text-xs text-[#b7a88a]">
                <button
                  type="button"
                  onClick={handleResetTemplate}
                  className="cursor-pointer underline decoration-[#d4af63]/35 underline-offset-4 transition-colors hover:text-[#f5e3b3]"
                >
                  Use default
                </button>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {body.length}/{MAX_LETTER_CHARS}
                </span>
              </div>
            </div>
            <textarea
              id="letter-body"
              rows={8}
              maxLength={MAX_LETTER_CHARS}
              value={body}
              onChange={(e) => {
                setBody(e.target.value.slice(0, MAX_LETTER_CHARS));
                setSealedUrl(null);
              }}
              placeholder="Write something she will remember..."
              className="w-full resize-y rounded-[6px] border border-[#d4af63]/25 bg-[#fbf6ec] px-4 py-3 font-hand text-2xl leading-relaxed text-[#2b2017] placeholder:text-[#8f7e68] focus:border-[#e2c275]"
            />
            <p className="mt-2 text-xs text-[#a99b80]">
              Nepali text and emoji are preserved safely inside the shared link.
            </p>
          </div>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="letter-opens-at"
                className="block text-xs tracking-[0.14em] text-[#cbbd9f] uppercase"
              >
                Opens at
              </label>
              <button
                type="button"
                onClick={handleSetNepalMidnight}
                className="cursor-pointer text-xs text-[#dfc078] underline decoration-[#d4af63]/35 underline-offset-4 transition-colors hover:text-[#f8e6b7]"
              >
                Reset to Nepal midnight
              </button>
            </div>
            <input
              id="letter-opens-at"
              type="datetime-local"
              value={toDatetimeLocalValue(opensAt)}
              onChange={(e) => handleDatetimeChange(e.target.value)}
              className="w-full rounded-[6px] border border-[#d4af63]/25 bg-[#061021]/75 px-3.5 py-2.5 text-sm text-[#fbf6ec] tabular-nums [color-scheme:dark] focus:border-[#e2c275]"
            />
            <p className="mt-1.5 text-xs text-[#b7a88a]">
              Unlocks on {formatUnlockLabel(opensAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSealIt}
              disabled={isStamping}
              className="cursor-pointer rounded-full bg-[#e2c275] px-7 py-2.5 font-serif text-lg font-semibold text-[#17120c] transition-all duration-200 hover:bg-[#ecd496] disabled:opacity-75"
            >
              {isStamping ? 'Sealing…' : 'Seal it'}
            </button>
            <button
              type="button"
              onClick={() => onPreview(currentPayload)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d4af63]/35 px-5 py-2.5 text-sm text-[#f2e8d6] transition-colors duration-200 hover:border-[#e2c275]/70 hover:bg-[#e2c275]/10"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>Preview</span>
            </button>
          </div>

          {/* Wax-stamp seal confirmation + share links */}
          {(isStamping || sealedUrl) && (
            <div className="mt-4 border-t border-[#d4af63]/20 pt-6">
              <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                <div className="wax-seal-shape animate-seal-stamp h-16 w-16 shrink-0 overflow-hidden border border-[#520f1a]/60 shadow-[0_10px_22px_rgba(0,0,0,0.5)]">
                  <img
                    src={WAX_SEAL_IMAGE}
                    alt="Stamped rose wax seal"
                    referrerPolicy="no-referrer"
                    className="h-full w-full scale-[1.18] object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-xl text-[#fbf6ec]">
                    {isStamping
                      ? 'Pressing the wax seal…'
                      : `Sealed for ${currentPayload.to}.`}
                  </p>
                  {sealedUrl ? (
                    <>
                      <p className="mt-1 truncate text-xs text-[#b7a88a]">{sealedUrl}</p>
                      <div className="mt-3 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4af63]/40 bg-[#061021]/80 px-4 py-2 text-xs font-medium text-[#f5e7c4] transition-colors hover:border-[#e2c275] hover:bg-[#e2c275]/15"
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{copied ? 'Copied' : 'Copy link'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleShare}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4af63]/40 bg-[#061021]/80 px-4 py-2 text-xs font-medium text-[#f5e7c4] transition-colors hover:border-[#e2c275] hover:bg-[#e2c275]/15"
                        >
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Share</span>
                        </button>
                      </div>
                      {shareNote ? (
                        <p className="mt-2 text-xs text-[#dfc078]" role="status">
                          {shareNote}
                        </p>
                      ) : null}
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
