# Midnight Letter: PRD (CRCT format)

A sealed New Year letter for someone special. It opens only when 2027 begins.

## C: Context

It is New Year's Eve 2026. A normal "happy new year" text gets buried among dozens of others. Midnight Letter sends a link instead: the person sees a sealed envelope with their name and a countdown. At midnight it opens, with fireworks and a personal letter.

- **Sender:** writes the letter once and shares a link.
- **Receiver:** opens the link on a phone, waits, and reads.
- **Deadline:** must be live and shared before 31 December 2026 ends.

## R: Role

Act as a senior front-end developer and interaction designer. Build a small, polished, mobile-first web experience that feels handmade and warm, not like a template.

## C: Constraints

- One self-contained `index.html` (HTML, CSS, JavaScript). No backend, database, login or build step.
- Designed for phones first (360 px wide and up), and works on laptops.
- The letter travels inside the link, after the `#`, encoded so it is not readable at a glance. Emoji and Nepali text must survive encoding.
- Unlock time is one fixed moment, default `2027-01-01T00:00:00+05:45` (Nepal). The sender can change it if the receiver lives elsewhere.
- Original artwork drawn with CSS or SVG. No copyrighted music, characters or images.
- No tracking or analytics.
- Respect "reduce motion": replace animations with simple fades.
- This is a surprise, not a vault. A technical person could decode the link or change their device clock, so never put anything private or sensitive in the letter.

## T: Task

Build the four screens below.

### 1. Write

- Fields: **To**, **Your letter** (500 characters max), **From**, **Opens at**.
- The letter field is pre-filled with the default letter below and can be edited.
- A **Seal it** button plays a wax-seal stamp, then shows **Copy link** and **Share**.
- **Preview** shows the finished letter to the sender without waiting.

### 2. Sealed (receiver, before midnight)

- Envelope with a wax seal, "For [name]", and a live countdown.
- Tapping the seal wiggles the envelope and shows one of these, in turn:
  - "Not yet."
  - "Patience. It's worth it."
  - "Still sealed. Still yours."
- Count the taps and remember them on that device.

### 3. Midnight

- The last 10 seconds appear as large numbers.
- At zero: fireworks, a glowing **2027**, the seal breaks and the letter slides out.
- If the link is opened after midnight, show the envelope with **Open it**, then the same reveal.

### 4. Letter

Paper texture, handwriting-style font, text appearing line by line.

**Default letter:**

> Dear [name],
>
> Happy New Year.
>
> I wanted this to reach you a little differently.
>
> I hope 2027 is gentle with you. I hope it brings you slow mornings, loud laughs, and at least one thing you thought was out of reach.
>
> And on the days it isn't kind, I hope you remember that someone is quietly cheering for you.
>
> Here's to you, and to whatever this year has waiting.
>
> [your name]

**P.S. line**, shown last:

- If they tapped early: "P.S. You tried to open this [n] times. I'm not complaining."
- If they didn't: "P.S. You waited. Thank you."

## Look and feel

| Element | Choice |
|---|---|
| Background | Deep night blue with slow twinkling stars |
| Envelope | Warm cream with a deep red seal |
| Accent | Soft gold |
| Fonts | Caveat (handwriting), Cormorant Garamond (headings) |
| Sound | None by default |

## Done when

- [ ] A link made on one phone opens correctly on another.
- [ ] The letter cannot be opened from the screen before the unlock time.
- [ ] Refreshing keeps the countdown and tap count correct.
- [ ] Emoji and Nepali text display correctly.
- [ ] The full reveal runs smoothly on an ordinary phone.
- [ ] The site is hosted on a free static host (GitHub Pages or Netlify) and the shared link works.

## Out of scope

Accounts, photo uploads, scheduled messaging, replies and multiple themes.
