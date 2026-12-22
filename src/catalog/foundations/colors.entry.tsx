"use client";

import { useEffect, useState } from "react";
import { MANIFEST } from "../manifest";
import type { KitEntry } from "../types";
import { Bell, Flame } from "lucide-react";
import { TONES, toneDot, toneSoft, toneSolid, toneText } from "../../lib/tone";

const meta = MANIFEST.find((m) => m.id === "colors")!;

/* Read the tokens from the live stylesheet so the catalog never drifts from tokens.css. */

interface Swatch {
  name: string;
  hex: string;
  contrast: number | null;
}

const SEMANTIC = /^--ls-(surface|line|fg|accent|link|focus|attention|neutral)(-|$)/;
const TEXT_TOKEN = /^--ls-(fg|ink|accent|link|success|warn|danger|toll|info)(-\d)?$/;

function listTokenNames(): string[] {
  const names = new Set<string>();
  if (typeof document === "undefined") return [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // cross-origin sheet
    }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSStyleRule)) continue;
      if (!/(^|,)\s*:root\s*(,|$)/.test(rule.selectorText)) continue;
      for (let i = 0; i < rule.style.length; i++) {
        const prop = rule.style[i];
        if (prop && prop.startsWith("--ls-")) names.add(prop);
      }
    }
  }
  return Array.from(names);
}

function toHex(rgb: string): string | null {
  const m = rgb.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  if (!m) return null;
  const part = (s: string | undefined) => Number(s ?? 0).toString(16).padStart(2, "0");
  return `#${part(m[1])}${part(m[2])}${part(m[3])}`;
}

/** Paint the value as a colour and read it back; null when the value is not a colour (shadows, fonts). */
function resolveHex(probe: HTMLElement, value: string): string | null {
  probe.style.color = "";
  probe.style.color = value;
  if (!probe.style.color) return null;
  return toHex(getComputedStyle(probe).color);
}

function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * (lin[0] ?? 0) + 0.7152 * (lin[1] ?? 0) + 0.0722 * (lin[2] ?? 0);
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

function readSwatches(): { semantic: Swatch[]; primitives: Swatch[] } {
  if (typeof document === "undefined") return { semantic: [], primitives: [] };
  const root = getComputedStyle(document.documentElement);
  const probe = document.createElement("span");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  document.body.appendChild(probe);
  try {
    const paper = resolveHex(probe, root.getPropertyValue("--ls-surface-card").trim()) ?? "#ffffff";
    const semantic: Swatch[] = [];
    const primitives: Swatch[] = [];
    for (const name of listTokenNames()) {
      const value = root.getPropertyValue(name).trim();
      if (!value) continue;
      const hex = resolveHex(probe, value);
      if (!hex) continue;
      const swatch: Swatch = {
        name,
        hex,
        contrast: TEXT_TOKEN.test(name) ? contrast(hex, paper) : null,
      };
      (SEMANTIC.test(name) ? semantic : primitives).push(swatch);
    }
    return { semantic, primitives };
  } finally {
    probe.remove();
  }
}

function useSwatches() {
  const [state, setState] = useState<{ semantic: Swatch[]; primitives: Swatch[] }>({ semantic: [], primitives: [] });
  useEffect(() => {
    setState(readSwatches());
    // Re-read when the theme class flips (html.dark), so the hex values follow dark mode.
    const observer = new MutationObserver(() => setState(readSwatches()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => observer.disconnect();
  }, []);
  return state;
}

const MONO = "font-mono text-xs"; // lint-classes-ignore

function SwatchGrid({ items }: { items: Swatch[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((s) => (
        <div key={s.name} className="overflow-hidden rounded-lg border border-line bg-surface">
          <div className="h-14 border-b border-line" style={{ background: `var(${s.name})` }} />
          <div className="flex flex-col gap-0.5 p-2.5">
            <div className={`${MONO} text-fg`}>{s.name.replace("--ls-", "")}</div>
            <div className="flex items-center justify-between text-xs text-fg-3">
              <span className={MONO}>{s.hex}</span>
              {s.contrast !== null ? <span className="tabular-nums">{s.contrast.toFixed(1)}:1</span> : null}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function SemanticSwatches() {
  return <SwatchGrid items={useSwatches().semantic} />;
}

function PrimitiveSwatches() {
  return <SwatchGrid items={useSwatches().primitives} />;
}

/** What each colour now means (Dec 20 picks). One row per job; the swatch reads the live token. */
const MEANINGS: { token: string; cls: string; name: string; means: string }[] = [
  { token: "surface", cls: "bg-surface", name: "Page", means: "The off-white page." },
  { token: "surface-card", cls: "bg-surface-card", name: "Card", means: "The white card: every box on the page." },
  { token: "surface-2", cls: "bg-surface-2 / bg-surface-3", name: "Beige", means: "Panels, the table header; surface-3 for hover." },
  { token: "line", cls: "border-line", name: "Hairline", means: "The 1px beige line around boxes, between groups and between rows." },
  { token: "line-strong", cls: "border-line-strong", name: "Text box outline", means: "The gray outline of a text box." },
  { token: "fg", cls: "text-fg", name: "Text", means: "Near-black. Everything you read first." },
  { token: "fg-2", cls: "text-fg-2", name: "Darker gray", means: "Words you still read: the line under a title, statuses." },
  { token: "fg-3", cls: "text-fg-3", name: "Medium gray", means: "Labels, column headings, hints, times and the empty dash." },
  { token: "accent", cls: "bg-accent", name: "Chosen: black", means: "The main button and anything chosen: a ticked box, a chosen tab, a chosen strip segment." },
  { token: "link", cls: "text-link", name: "LineSight orange", means: "Record links and text links." },
  { token: "focus", cls: "ring-focus / border-focus", name: "Orange", means: "The box you are typing in." },
  { token: "attention", cls: "bg-attention", name: "Orange", means: "Only counts that wait for you: the bell, To approve." },
  { token: "success", cls: "text-success", name: "Green", means: "Only a passed check or a match: fits, balanced, cert on file, credit OK. Finished statuses (Paid, Received) are plain words." },
  { token: "warn", cls: "text-warn", name: "Amber", means: "Look at this, you may go past it: credit hold, a late date, paused, unmatched." },
  { token: "danger", cls: "text-danger", name: "Red", means: "A hard stop. The one exception is the HOT flag." },
  { token: "toll", cls: "text-toll", name: "Plum", means: "The TOLL tag only (customer-owned steel)." },
  { token: "info", cls: "(none)", name: "Blue", means: "Means nothing any more. Open, Planned, Quoted, Allocated read in the same gray as every other status." },
];

function Meanings() {
  return (
    <div className="flex w-full flex-col">
      {MEANINGS.map((m) => (
        <div key={m.token + m.cls} className="grid grid-cols-[2.5rem_10rem_1fr] items-center gap-4 border-b border-line py-2.5 last:border-b-0">
          <span className="size-8 rounded-md border border-line" style={{ background: `var(--ls-${m.token})` }} />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-fg">{m.name}</span>
            <span className="text-xs text-fg-3">{m.cls}</span>
          </div>
          <span className="text-sm text-fg-2">{m.means}</span>
        </div>
      ))}
    </div>
  );
}

/** The picks together, as a list row and a record header would show them. */
function InUse() {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="overflow-hidden rounded-lg border border-line bg-surface-card shadow-ls-1">
        <div className="grid grid-cols-[7rem_1fr_9rem_7rem_6rem] items-center gap-3 border-b border-line bg-surface-2 px-4 py-2 text-label font-medium text-fg-3">
          <span>Order</span>
          <span>Customer</span>
          <span>Spec</span>
          <span>Ship date</span>
          <span>Status</span>
        </div>
        {[
          { so: "SO 10234", customer: "Apex Fabrication", hot: true, toll: false, ship: "Dec 22, 2026", late: true, status: "Open" },
          { so: "SO 10235", customer: "Delta Machine", hot: false, toll: true, ship: "Jan 4, 2027", late: false, status: "Planned" },
          { so: "SO 10236", customer: "Barrett Steel", hot: false, toll: false, ship: "Jan 6, 2027", late: false, status: "Credit hold" },
        ].map((r) => (
          <div key={r.so} className="grid grid-cols-[7rem_1fr_9rem_7rem_6rem] items-center gap-3 border-b border-line px-4 py-2.5 text-sm last:border-b-0">
            <a href="#colors" className="font-medium text-link hover:underline">
              {r.so}
            </a>
            <span className="flex items-center gap-2 text-fg">
              {r.customer}
              {r.hot ? (
                <span className="inline-flex items-center gap-1 rounded-sm bg-danger px-1.5 py-0.5 text-2xs font-semibold text-fg-inverse">
                  <Flame className="size-3" aria-hidden="true" />
                  HOT
                </span>
              ) : null}
              {r.toll ? (
                <span className="rounded-sm border border-toll-line bg-toll-soft px-1.5 py-0.5 text-2xs font-medium text-toll">TOLL</span>
              ) : null}
            </span>
            <span className="tabular-nums text-fg">0.0598 × 48&quot; HDG</span>
            <span className={`tabular-nums ${r.late ? "text-warn" : "text-fg"}`}>{r.ship}</span>
            <span className={r.status === "Credit hold" ? "text-warn" : "text-fg-2"}>{r.status}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <button type="button" className="inline-flex h-control items-center rounded-md bg-accent px-4 text-sm font-semibold text-accent-fg shadow-ls-1 hover:bg-accent-hover">
          Save
        </button>
        <div className="flex items-center gap-1 border-b border-line text-sm">
          <span className="border-b-2 border-accent px-2 pb-2 font-medium text-fg">Lines</span>
          <span className="px-2 pb-2 font-medium text-fg-3">Shipments</span>
          <span className="flex items-center gap-1.5 px-2 pb-2 font-medium text-fg-3">
            To approve
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-attention px-1 text-2xs font-semibold text-attention-fg">3</span>
          </span>
        </div>
        <span className="relative inline-flex">
          <Bell className="size-5 text-fg-2" aria-hidden="true" />
          <span className="absolute -right-1.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-attention px-1 text-2xs font-semibold text-attention-fg">2</span>
        </span>
        <span className="inline-flex h-control w-48 items-center rounded-md border border-focus bg-surface-card px-3 text-sm text-fg">M410074</span>
        <span className="text-sm text-success">Fits</span>
      </div>
    </div>
  );
}

const AREAS = ["overview", "sales", "production", "materials", "logistics", "finance", "system"] as const;
const BAND: Record<(typeof AREAS)[number], string> = {
  overview: "bg-area-overview-band",
  sales: "bg-area-sales-band",
  production: "bg-area-production-band",
  materials: "bg-area-materials-band",
  logistics: "bg-area-logistics-band",
  finance: "bg-area-finance-band",
  system: "bg-area-system-band",
};
const DOT: Record<(typeof AREAS)[number], string> = {
  overview: "bg-area-overview",
  sales: "bg-area-sales",
  production: "bg-area-production",
  materials: "bg-area-materials",
  logistics: "bg-area-logistics",
  finance: "bg-area-finance",
  system: "bg-area-system",
};

function Areas() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-2">
      {AREAS.map((a) => (
        <div key={a} className="flex flex-col gap-2">
          <div className={`rounded-lg px-4 py-3 ${BAND[a]}`}>
            <div className="font-display text-lg font-semibold tracking-ls-tight text-fg capitalize">{a}</div>
          </div>
          <div className="flex items-center gap-2 px-1 text-sm text-fg-2">
            <span className={`size-2 rounded-full ${DOT[a]}`} />
            <span className="capitalize">{a}</span>
            <span className="text-xs text-fg-3">{BAND[a]}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function ToneSpecimens() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4 text-sm">
        {TONES.map((t) => (
          <span key={t} className={`inline-flex items-center gap-1.5 ${toneText[t]}`}>
            <span className={`size-2 rounded-full ${toneDot[t]}`} />
            {t}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {TONES.map((t) => (
          <span key={t} className={`inline-flex items-center rounded-sm px-1.5 py-0.5 text-2xs font-medium ${toneSoft[t]}`}>
            {t}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {TONES.map((t) => (
          <span key={t} className={`inline-flex items-center rounded-sm px-1.5 py-0.5 text-2xs font-semibold ${toneSolid[t]}`}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export const colorsEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "What each color means",
      render: () => <Meanings />,
      wide: true,
      code: `<div className="bg-surface">page</div>  <div className="bg-surface-card border border-line">card</div>
<p className="text-fg-2">Open</p>          {/* statuses are plain words */}
<p className="text-fg-3">Ship date</p>     {/* labels, headings, hints, times */}
<button className="bg-accent text-accent-fg">Save</button>   {/* chosen = black */}
<a className="text-link">SO 10234</a>      {/* orange: links */}
<span className="bg-attention text-attention-fg">3</span>    {/* orange: counts waiting for you */}`,
    },
    {
      title: "In use",
      render: () => <InUse />,
      wide: true,
      code: `<a className="text-link">SO 10234</a>
<span className="bg-danger text-fg-inverse">HOT</span>        {/* red: the one exception */}
<span className="bg-toll-soft text-toll border-toll-line">TOLL</span>
<span className="text-warn">Dec 22, 2026</span>              {/* late: only the date turns amber */}
<span className="text-success">Fits</span>                   {/* green: a passed check */}`,
    },
    {
      title: "Area paints: the header band and the menu dot only",
      render: () => <Areas />,
      wide: true,
      code: `<header className="rounded-lg bg-area-sales-band">…</header>   {/* 13%, every area */}
<span className="size-2 rounded-full bg-area-sales" />          {/* the menu dot */}`,
    },
    {
      title: "Status tones (lib/tone)",
      render: () => <ToneSpecimens />,
      code: `import { toneText, toneSoft, toneSolid } from "@linesight/kit";

<span className={toneText.warn}>Paused 2 h</span>
<span className={toneSoft.toll}>TOLL</span>
<span className={toneSolid.danger}>HOT</span>`,
    },
    {
      title: "All semantic tokens (live, follows dark mode)",
      render: () => <SemanticSwatches />,
      wide: true,
    },
    {
      title: "Brand primitives and palette",
      render: () => <PrimitiveSwatches />,
      wide: true,
      code: `/* Direct scale access, for illustration and marketing moments only */
<div className="bg-ink text-paper">…</div>`,
    },
  ],
};
