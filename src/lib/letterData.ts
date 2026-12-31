export interface LetterPayload {
  to: string;
  from: string;
  body: string;
  opensAt: string; // ISO string with timezone offset, e.g. 2027-01-01T00:00:00+05:45
}

export const DEFAULT_TO = 'Sumina Shrestha';
export const DEFAULT_FROM = 'Gahan Raj Dangol';
export const DEFAULT_OPENS_AT = '2027-01-01T00:00:00+05:45'; // Nepal Standard Time
export const MAX_LETTER_CHARS = 500;

export const WAX_SEAL_IMAGE = '/src/assets/images/wax_seal_rose_1798711793185.jpg';

export const SEALED_TAP_MESSAGES = [
  'Not yet.',
  "Patience. It's worth it.",
  'Still sealed. Still yours.',
] as const;

export function buildDefaultLetter(to: string, from: string): string {
  const safeTo = to.trim() || DEFAULT_TO;
  const safeFrom = from.trim() || DEFAULT_FROM;
  return [
    `Dear ${safeTo},`,
    '',
    'Happy New Year.',
    '',
    'I wanted this to reach you a little differently.',
    '',
    'I hope 2027 is gentle with you. I hope it brings you slow mornings, loud laughs, and at least one thing you thought was out of reach.',
    '',
    "And on the days it isn't kind, I hope you remember that someone is quietly cheering for you.",
    '',
    "Here's to you, and to whatever this year has waiting.",
    '',
    safeFrom,
  ].join('\n');
}

export const DEFAULT_PAYLOAD: LetterPayload = {
  to: DEFAULT_TO,
  from: DEFAULT_FROM,
  body: buildDefaultLetter(DEFAULT_TO, DEFAULT_FROM),
  opensAt: DEFAULT_OPENS_AT,
};

/**
 * UTF-8 safe Base64URL encoder so emoji and Nepali (Devanagari) text
 * survive URL hash encoding cleanly across phones and browsers.
 */
function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeLetterHash(payload: LetterPayload): string {
  const compact = {
    t: payload.to.trim() || DEFAULT_TO,
    f: payload.from.trim() || DEFAULT_FROM,
    b: payload.body.slice(0, MAX_LETTER_CHARS),
    o: payload.opensAt || DEFAULT_OPENS_AT,
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return `#m=${bytesToBase64Url(bytes)}`;
}

export function decodeLetterFromHash(hash: string): {
  payload: LetterPayload;
  isSharedLink: boolean;
  linkKey: string;
} {
  const trimmed = hash.trim();
  const match = trimmed.match(/#m=([A-Za-z0-9_-]+)/);
  if (!match) {
    return {
      payload: DEFAULT_PAYLOAD,
      isSharedLink: false,
      linkKey: 'default-sumina-gahan-2027',
    };
  }

  const encoded = match[1];
  try {
    const bytes = base64UrlToBytes(encoded);
    const decoded = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(decoded) as Partial<{
      t: string;
      f: string;
      b: string;
      o: string;
    }>;

    const to = typeof parsed.t === 'string' && parsed.t.trim() ? parsed.t.trim() : DEFAULT_TO;
    const from = typeof parsed.f === 'string' && parsed.f.trim() ? parsed.f.trim() : DEFAULT_FROM;
    const body =
      typeof parsed.b === 'string' && parsed.b.trim()
        ? parsed.b.slice(0, MAX_LETTER_CHARS)
        : buildDefaultLetter(to, from);
    const opensAt =
      typeof parsed.o === 'string' && !Number.isNaN(Date.parse(parsed.o))
        ? parsed.o
        : DEFAULT_OPENS_AT;

    return {
      payload: {to, from, body, opensAt},
      isSharedLink: true,
      linkKey: `shared-${encoded.slice(0, 24)}`,
    };
  } catch {
    return {
      payload: DEFAULT_PAYLOAD,
      isSharedLink: false,
      linkKey: 'default-sumina-gahan-2027',
    };
  }
}

export function buildShareUrl(payload: LetterPayload): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}${encodeLetterHash(payload)}`;
}

export function getTapCount(linkKey: string): number {
  try {
    const raw = window.localStorage.getItem(`midnight-letter-taps:${linkKey}`);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function incrementTapCount(linkKey: string): number {
  const next = getTapCount(linkKey) + 1;
  try {
    window.localStorage.setItem(`midnight-letter-taps:${linkKey}`, String(next));
  } catch {
    // Ignore storage quota or private browsing errors
  }
  return next;
}

export function formatFirstName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts[0] || fullName.trim() || 'you';
}

export function getCountdownParts(targetMs: number, nowMs: number) {
  const remaining = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.ceil(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    remaining,
    totalSeconds,
    days,
    hours,
    minutes,
    seconds,
    isUnlocked: remaining <= 0,
  };
}

export function toDatetimeLocalValue(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '2027-01-01T00:00';
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatUnlockLabel(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'January 1, 2027 at 12:00 AM NPT';
  }

  // Show Nepal time label clearly when set to the default NPT midnight timestamp
  if (isoString.endsWith('+05:45')) {
    const nptFormatter = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'Asia/Kathmandu',
    });
    return `${nptFormatter.format(date)} Nepal Time`;
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}
