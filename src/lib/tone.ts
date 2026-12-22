/**
 * One tone vocabulary for every status-coloured thing (Badge, StatusBadge, Alert, StatTile delta,
 * Timeline dot, DataTable row marker). Add a tone here, never a one-off colour in a component.
 *
 * What each tone means (Dec 20 picks):
 * - `neutral`: the default. Statuses read as plain muted words.
 * - `accent`: chosen. Black (ink), the colour of anything picked.
 * - `success` (green): only a passed check or a match (fits, balanced, cert on file).
 * - `warn` (amber): look at this, you may go past it (credit hold, late date, paused, unmatched).
 * - `danger` (red): a hard stop, and the HOT flag.
 * - `toll` (plum): the TOLL tag only.
 * - `info` (blue): carries no meaning any more. Kept so nothing breaks; it renders as neutral words.
 *   @deprecated use `neutral`.
 */
export const TONES = ["neutral", "accent", "success", "warn", "danger", "toll", "info"] as const;
export type Tone = (typeof TONES)[number];

/** Soft fill + strong text: the rare tag that must jump out (TOLL), and tinted boxes. */
export const toneSoft: Record<Tone, string> = {
  neutral: "bg-neutral-soft text-fg-2",
  accent: "bg-accent-soft text-fg",
  success: "bg-success-soft text-success",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  toll: "bg-toll-soft text-toll",
  info: "bg-neutral-soft text-fg-2",
};

/** Solid fill: used sparingly (HOT, counts on a dark surface). Solid fills keep their light colour in dark. */
export const toneSolid: Record<Tone, string> = {
  neutral: "bg-surface-inverse text-fg-inverse",
  accent: "bg-accent text-accent-fg",
  success: "bg-success text-fg-inverse",
  warn: "bg-warn text-fg-inverse",
  danger: "bg-danger text-fg-inverse",
  toll: "bg-toll text-fg-inverse",
  info: "bg-surface-inverse text-fg-inverse",
};

/** Text only: inline status words, deltas. Neutral (and info) are the darker gray, fg-2. */
export const toneText: Record<Tone, string> = {
  neutral: "text-fg-2",
  accent: "text-accent",
  success: "text-success",
  warn: "text-warn",
  danger: "text-danger",
  toll: "text-toll",
  info: "text-fg-2",
};

/** Dot / marker fill. */
export const toneDot: Record<Tone, string> = {
  neutral: "bg-paper-6",
  accent: "bg-accent",
  success: "bg-success",
  warn: "bg-warn",
  danger: "bg-danger",
  toll: "bg-toll",
  info: "bg-paper-6",
};

/** The hairline that goes with a soft fill (a tinted box's border, a tag's outline). */
export const toneBorder: Record<Tone, string> = {
  neutral: "border-neutral-line",
  accent: "border-accent",
  success: "border-success-line",
  warn: "border-warn-line",
  danger: "border-danger-line",
  toll: "border-toll-line",
  info: "border-neutral-line",
};
