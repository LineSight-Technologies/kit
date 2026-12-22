import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Heading } from "./heading";

const meta = MANIFEST.find((m) => m.id === "heading")!;

export const headingEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "The four sizes",
      wide: true,
      render: () => (
        <div className="flex flex-col gap-4">
          <Heading level="page">Sales Orders</Heading>
          <Heading level="section">Lines</Heading>
          <Heading level="card">Shipping</Heading>
          <Heading level="group">Customer</Heading>
        </div>
      ),
      code: `<Heading level="page">Sales Orders</Heading>     {/* 24px, PageHeader draws it */}
<Heading level="section">Lines</Heading>         {/* 18px; a full-screen message */}
<Heading level="card">Shipping</Heading>         {/* 16px; a pop-up's heading */}
<Heading level="group">Customer</Heading>        {/* 13px gray: a named group */}`,
    },
    {
      title: "The small label above a block: gray semibold words, no capitals",
      render: () => (
        <div className="flex max-w-xs flex-col gap-1.5">
          <Heading level="group" as="p">
            Bill to
          </Heading>
          <p className="text-sm text-fg">Delta Machine, 400 Foundry Ave, Peoria, IL</p>
        </div>
      ),
      code: `<Heading level="group" as="p">Bill to</Heading>`,
    },
  ],
  props: [
    { name: "level", type: "'page' | 'section' | 'card' | 'group'", default: "'section'", description: "24px, 18px, 16px, or 13px gray semibold. Nothing in between." },
    { name: "as", type: "'h1' … 'h6' | 'p' | 'span'", description: "Defaults to h1, h2, h3, h4 by level. `p` for a label that is not a heading." },
  ],
};
