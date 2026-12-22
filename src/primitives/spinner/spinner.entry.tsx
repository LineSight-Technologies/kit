import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Spinner } from "./spinner";

const meta = MANIFEST.find((m) => m.id === "spinner")!;

export const spinnerEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Sizes",
      render: () => (
        <div className="flex items-center gap-4">
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
          <Spinner size="floor" />
        </div>
      ),
      code: `<Spinner size="sm" />
<Spinner />
<Spinner size="lg" />
<Spinner size="floor" />   // inside a floor-size button`,
    },
    {
      title: "Takes the surrounding color",
      render: () => (
        <div className="flex items-center gap-4">
          <span className="text-fg-3">
            <Spinner />
          </span>
          <span className="text-link">
            <Spinner />
          </span>
          <span className="inline-flex size-9 items-center justify-center rounded-md bg-surface-inverse text-fg-inverse">
            <Spinner />
          </span>
        </div>
      ),
      code: `<span className="text-fg-3"><Spinner /></span>`,
    },
    {
      title: "A button at work: a spinner and the words",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex h-control items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg opacity-80">
            <Spinner label="Saving" /> Saving…
          </span>
          <span className="inline-flex h-control items-center gap-2 rounded-md border border-line-strong bg-surface-card px-4 text-sm font-medium text-fg">
            <Spinner label="Sending" /> Emailing documents…
          </span>
        </div>
      ),
      code: `<Button loading>Saving…</Button>   // the Button draws this; content that loads uses Skeleton`,
    },
  ],
  props: [
    { name: "size", type: "'sm' | 'md' | 'lg' | 'floor'", default: "'md'", description: "14 / 16 / 24 / 20px (floor: beside 16px words in a floor button)." },
    { name: "label", type: "string", default: "'Loading'", description: "Screen-reader text (role=status). Never shown visually." },
  ],
};
