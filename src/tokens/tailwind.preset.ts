/**
 * Tailwind v3 preset. Every name here also exists in theme.v4.css, so kit components compile
 * identically under v3 (platform, ERP, catalog) and v4 (Carbon).
 *
 *   // tailwind.config.ts
 *   import kit from "../../packages/kit/src/tokens/tailwind.preset";
 *   export default { presets: [kit], content: [..., "../../packages/kit/src/**\/*.{ts,tsx}"] }
 *
 * Values are CSS variables from tokens.css, so an app can retune a token without touching Tailwind.
 * Colours go through RGB triplets, so opacity modifiers work, but prefer the `-soft` tints; the class
 * lint warns on a modifier. Dark mode needs nothing here: tokens.css redefines the variables under
 * html.dark / .dark, so no kit class carries a `dark:` variant.
 */
const v = (name: string) => `var(--ls-${name})`;
/** Colour with Tailwind v3 opacity-modifier support (`bg-ink/50`), via the RGB triplets in tokens.css. */
const c = (name: string) => `rgb(var(--ls-${name}-rgb) / <alpha-value>)`;

const scale = (name: string, steps: number, extra: Record<string, string> = {}) => {
  const out: Record<string, string> = { DEFAULT: c(name), ...extra };
  for (let i = 2; i <= steps; i++) out[String(i)] = c(`${name}-${i}`);
  return out;
};

const hsl = (name: string) => `hsl(var(--${name}))`;

const AREAS = ["overview", "sales", "production", "materials", "logistics", "finance", "system"] as const;
/** Area paint at the header band's one strength (13%), over whatever is behind it. */
const band = (area: string) => `color-mix(in srgb, var(--ls-area-${area}) 13%, transparent)`;
const area = Object.fromEntries(AREAS.flatMap((a) => [[a, c(`area-${a}`)], [`${a}-band`, band(a)]]));

/** A status tone: DEFAULT = words and marks, soft = tinted box, line = its hairline. */
const tone = (name: string) => ({ DEFAULT: c(name), soft: c(`${name}-soft`), line: c(`${name}-line`) });
/** Backgrounds of a tone read its -solid colour, which keeps its light value in dark (as the ERP's solid fills do). */
const toneBg = (name: string) => ({ DEFAULT: c(`${name}-solid`), soft: c(`${name}-soft`), line: c(`${name}-line`) });

/** One of the eight type sizes, with its line height. */
const size = (name: string) => [v(`text-${name}`), { lineHeight: v(`text-${name}-lh`) }];

/**
 * Variants Tailwind v3 does not have but v4 does, which kit classes use. v3 builds in only aria-busy, checked,
 * disabled, expanded, hidden, pressed, readonly, required and selected; without this, `aria-invalid:border-danger`
 * on Input, Checkbox and Combobox generated nothing in a v3 app and an invalid box showed no red outline.
 */
export const kitAria = { invalid: 'invalid="true"' } as const;

export const kitTheme = {
  aria: kitAria,
  fontFamily: {
    sans: [v("font-sans")],
    display: [v("font-display")],
    mono: [v("font-mono")],
  },
  // Exactly eight sizes (11 12 13 14 16 18 24 28) plus the wide-screen page title (38). The class lint
  // bans every other size.
  fontSize: {
    "2xs": size("2xs"),
    xs: size("xs"),
    label: size("label"),
    sm: size("sm"),
    base: size("base"),
    lg: size("lg"),
    "2xl": size("2xl"),
    "3xl": size("3xl"),
    "title-wide": size("title-wide"),
  },
  colors: {
    // Semantic (components use these)
    surface: { DEFAULT: c("surface"), 2: c("surface-2"), 3: c("surface-3"), card: c("surface-card"), inverse: c("surface-inverse") },
    line: { DEFAULT: c("line"), strong: c("line-strong"), hover: c("line-hover") },
    fg: { DEFAULT: c("fg"), 2: c("fg-2"), 3: c("fg-3"), disabled: c("fg-disabled"), inverse: c("fg-inverse") },
    // Accent is black (ink): the main button and anything chosen.
    accent: { DEFAULT: c("accent"), hover: c("accent-hover"), fg: c("accent-fg"), soft: c("accent-soft"), foreground: hsl("accent-foreground") },
    // LineSight orange, three jobs: links, the box you type in, counts waiting for you.
    link: { DEFAULT: c("link"), hover: c("link-hover") },
    focus: c("focus"),
    attention: { DEFAULT: c("attention"), fg: c("attention-fg") },
    success: tone("success"),
    warn: tone("warn"),
    danger: tone("danger"),
    info: tone("info"),
    toll: tone("toll"),
    neutral: { DEFAULT: c("neutral"), soft: c("neutral-soft"), line: c("neutral-line") },
    area,

    // Brand primitives (direct access: bg-ink, text-flame-2)
    ink: scale("ink", 6),
    paper: scale("paper", 6),
    flame: scale("flame", 6),
    ember: { DEFAULT: c("ember"), deep: c("ember-deep") },

    // Platform legacy names: keep existing classes rendering
    "ls-success": c("success"),
    "ls-warn": c("warn"),
    "ls-danger": c("danger"),
    "ls-info": c("info"),
    "steel-grey": c("paper-5"),
    "waste-red": c("danger"),
    "kpi-green": c("success"),
    "kpi-yellow": c("warn"),
    "kpi-red": c("danger"),

    // shadcn vocabulary (platform legacy)
    border: hsl("border"),
    input: hsl("input"),
    ring: hsl("ring"),
    background: hsl("background"),
    foreground: hsl("foreground"),
    primary: { DEFAULT: hsl("primary"), foreground: hsl("primary-foreground"), bg: c("paper-2") },
    secondary: { DEFAULT: hsl("secondary"), foreground: hsl("secondary-foreground") },
    destructive: { DEFAULT: hsl("destructive"), foreground: hsl("destructive-foreground") },
    muted: { DEFAULT: hsl("muted"), foreground: hsl("muted-foreground") },
    popover: { DEFAULT: hsl("popover"), foreground: hsl("popover-foreground") },
    card: { DEFAULT: hsl("card"), foreground: hsl("card-foreground") },
  },
  // A filled status tag keeps its light colour in dark; the same tone as words lightens.
  backgroundColor: {
    success: toneBg("success"),
    warn: toneBg("warn"),
    danger: toneBg("danger"),
    info: toneBg("info"),
    toll: toneBg("toll"),
  },
  // Four corners: sm 4px (tags, checkboxes), md 6px (buttons, text boxes), lg 8px (every box, pop-up,
  // menu, header band), full. xl is a legacy alias for 8px; the class lint bans it in kit code.
  borderRadius: {
    sm: v("radius-sm"),
    md: v("radius-md"),
    lg: v("radius-lg"),
    xl: v("radius-xl"),
  },
  // Three depths: ls-1 faint (boxes, buttons), ls-2 lifted (menus, popovers), ls-3 deep (pop-ups).
  boxShadow: {
    "ls-1": v("shadow-1"),
    "ls-2": v("shadow-2"),
    "ls-3": v("shadow-3"),
    "ls-flame": v("shadow-flame"),
  },
  letterSpacing: {
    "ls-display": v("tracking-display"),
    "ls-tight": v("tracking-tight"),
    "ls-overline": "0.14em",
  },
  // In spacing so h-/w-/size-/min-h-control-* mean the same here as v4's --spacing-* namespace.
  spacing: {
    control: v("control-md"),
    "control-sm": v("control-sm"),
    "control-lg": v("control-lg"),
    "control-floor": v("control-floor"),
    "control-floor-lg": v("control-floor-lg"),
    sidebar: v("sidebar"),
    rail: v("sidebar-rail"),
  },
  height: {
    control: v("control-md"),
    "control-sm": v("control-sm"),
    "control-lg": v("control-lg"),
    "control-floor": v("control-floor"),
    "control-floor-lg": v("control-floor-lg"),
  },
  minHeight: {
    control: v("control-md"),
    "control-sm": v("control-sm"),
    "control-lg": v("control-lg"),
    "control-floor": v("control-floor"),
    "control-floor-lg": v("control-floor-lg"),
  },
  width: { sidebar: v("sidebar"), rail: v("sidebar-rail") },
  // page: the ERP's 1680px page, which lists run the full width of. record: the centered 1024px column
  // for record and form pages.
  maxWidth: { page: v("page-max"), record: v("record-max") },
  zIndex: {
    sticky: v("z-sticky"),
    dropdown: v("z-dropdown"),
    sheet: v("z-sheet"),
    dialog: v("z-dialog"),
    toast: v("z-toast"),
    tooltip: v("z-tooltip"),
  },
  transitionTimingFunction: { "ls-out": v("ease-out"), "ls-inout": v("ease-inout") },
  keyframes: {
    "ls-fade-in": { from: { opacity: "0", transform: "translateY(4px)" }, to: { opacity: "1", transform: "translateY(0)" } },
    "ls-fade-out": { from: { opacity: "1" }, to: { opacity: "0" } },
    "ls-scale-in": { from: { opacity: "0", transform: "scale(0.97)" }, to: { opacity: "1", transform: "scale(1)" } },
    "ls-scale-out": { from: { opacity: "1", transform: "scale(1)" }, to: { opacity: "0", transform: "scale(0.97)" } },
    "ls-slide-in-right": { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
    "ls-slide-out-right": { from: { transform: "translateX(0)" }, to: { transform: "translateX(100%)" } },
    "ls-slide-in-left": { from: { transform: "translateX(-100%)" }, to: { transform: "translateX(0)" } },
    "ls-slide-out-left": { from: { transform: "translateX(0)" }, to: { transform: "translateX(-100%)" } },
    "ls-slide-in-up": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
    "ls-shimmer": { "0%": { transform: "translateX(-100%)" }, "100%": { transform: "translateX(100%)" } },
    "ls-spin": { to: { transform: "rotate(360deg)" } },
    "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
    "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
  },
  animation: {
    "ls-fade-in": "ls-fade-in 320ms var(--ls-ease-out)",
    "ls-fade-out": "ls-fade-out 150ms var(--ls-ease-inout)",
    "ls-scale-in": "ls-scale-in 200ms var(--ls-ease-out)",
    "ls-scale-out": "ls-scale-out 150ms var(--ls-ease-inout)",
    "ls-slide-in-right": "ls-slide-in-right 320ms var(--ls-ease-out)",
    "ls-slide-out-right": "ls-slide-out-right 200ms var(--ls-ease-inout)",
    "ls-slide-in-left": "ls-slide-in-left 320ms var(--ls-ease-out)",
    "ls-slide-out-left": "ls-slide-out-left 200ms var(--ls-ease-inout)",
    "ls-slide-in-up": "ls-slide-in-up 200ms var(--ls-ease-out)",
    "ls-shimmer": "ls-shimmer 1.6s linear infinite",
    "ls-spin": "ls-spin 0.8s linear infinite",
    "accordion-down": "accordion-down 0.2s ease-out",
    "accordion-up": "accordion-up 0.2s ease-out",
  },
  backgroundImage: {
    "waste-pattern": "repeating-linear-gradient(135deg, var(--ls-danger) 0px, var(--ls-danger) 2px, transparent 2px, transparent 6px)",
    "ls-wash": "radial-gradient(120% 140% at 50% -10%, #E26A2C 0%, #B94A17 28%, #6B2A10 62%, var(--ls-ember) 88%, var(--ls-ember-deep) 100%)",
  },
  backgroundSize: { "waste-size": "6px 6px" },
} as const;

// Typed loosely on purpose: this file is consumed by Tailwind v3 but typechecked here against v4's types.
const preset = {
  darkMode: "class",
  content: [] as string[],
  theme: { extend: kitTheme },
  plugins: [] as unknown[],
};

export default preset;
