import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import * as React from "react";
import { StatRow, StatTile } from "./stat";

function FilterTiles() {
  const [filter, setFilter] = React.useState<string | null>("late");
  const toggle = (key: string) => setFilter((f) => (f === key ? null : key));
  return (
    <StatRow>
      <StatTile label="Open orders" value="128" onClick={() => toggle("open")} pressed={filter === "open"} />
      <StatTile label="Due this week" value="23" onClick={() => toggle("week")} pressed={filter === "week"} />
      <StatTile label="Late" value="7" onClick={() => toggle("late")} pressed={filter === "late"} />
    </StatRow>
  );
}

const meta = MANIFEST.find((m) => m.id === "stat")!;

export const statEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "The book summary: four tiles, label over the number, a thin line at the left",
      wide: true,
      render: () => (
        <StatRow>
          <StatTile label="Open orders" value="128" />
          <StatTile label="On hand" value="542,700" unit="lbs" />
          <StatTile label="Shipped this month" value="$1,204,310" />
          <StatTile label="Late" value="7" tone="warn" />
        </StatRow>
      ),
      code: `<StatRow>
  <StatTile label="Open orders" value={formatNumber(open)} />
  <StatTile label="On hand" value={formatNumber(lbs)} unit="lbs" />
  <StatTile label="Shipped this month" value={formatMoney(shipped, { whole: true })} />
  <StatTile label="Late" value={late} tone={late > 0 ? "warn" : "neutral"} />   {/* only the number turns amber */}
</StatRow>`,
    },
    {
      title: "Filter tiles: press one to filter the list below",
      wide: true,
      render: () => <FilterTiles />,
      code: `<StatTile label="Late" value="7" onClick={() => toggle("late")} pressed={filter === "late"} />`,
    },
    {
      title: "Loading",
      wide: true,
      render: () => (
        <StatRow columns={4}>
          <StatTile label="Open orders" value="" loading />
          <StatTile label="On hand" value="" loading />
          <StatTile label="Shipped" value="" loading />
          <StatTile label="Late" value="" loading />
        </StatRow>
      ),
      code: `<StatTile label="Open orders" value={data?.open} loading={isLoading} />`,
    },
    {
      title: "Floor size",
      render: () => (
        <StatRow>
          <StatTile label="Coils to slit" value="6" size="floor" />
          <StatTile label="Done today" value="11" size="floor" />
        </StatRow>
      ),
      code: `<StatTile label="Coils to slit" value="6" size="floor" />`,
    },
  ],
  props: [
    { name: "label", type: "ReactNode", description: "Names the number; 13px gray above it." },
    { name: "value", type: "ReactNode", description: "Formatted number (lib/format), big and tabular." },
    { name: "unit", type: "string", description: "Beside the number: lbs, %. Never a second figure under it: that is a second tile." },
    { name: "href / onClick", type: "string / handler", description: "A link, or a filter button; the line at the left turns black on hover." },
    { name: "pressed", type: "boolean", description: "A filter tile that is on: the line stays black (aria-pressed)." },
    { name: "tone", type: "'neutral' | 'warn' | 'danger'", default: "'neutral'", description: "Colors only the number: amber for a figure to look at (late), red for a hard stop. No dot, no colored tile." },
    { name: "size", type: "'default' | 'floor'", default: "'default'", description: "Floor screens: 16px label, 28px number." },
    { name: "loading", type: "boolean", default: "false", description: "Gray bars beside the same line." },
    { name: "delta", type: "{ value; direction; tone }", description: "Deprecated. Drawn beside the number when given." },
    { name: "StatRow.columns", type: "2 | 3 | 4", description: "Defaults to the number of tiles. On a phone the tiles swipe sideways in one row. More than four warns in development." },
  ],
};
