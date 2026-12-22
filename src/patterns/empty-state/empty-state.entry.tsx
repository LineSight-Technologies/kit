import { Plus } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { EmptyState, ErrorState } from "./empty-state";

const meta = MANIFEST.find((m) => m.id === "empty-state")!;

const card = "w-full rounded-lg border border-line bg-surface-card shadow-ls-1";

export const emptyStateEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "A list with nothing in it: plain gray words",
      wide: true,
      render: () => (
        <div className={card}>
          <EmptyState title="No open orders" hint="Orders you take show up here." action={<Button variant="outline" leadingIcon={<Plus />}>New order</Button>} />
        </div>
      ),
      code: `<EmptyState title="No open orders" hint="Orders you take show up here." action={<Button variant="outline">New order</Button>} />`,
    },
    {
      title: "A section with nothing in it: one gray line",
      render: () => (
        <div className={`${card} p-6`}>
          <h2 className="mb-2 font-display text-base font-semibold text-fg">Attachments</h2>
          <EmptyState size="inline" title="No attachments" />
        </div>
      ),
      code: `<EmptyState size="inline" title="No attachments" />`,
    },
    {
      title: "A table body (sm)",
      render: () => (
        <div className={card}>
          <EmptyState size="sm" title="No coils match these filters" action={<Button variant="outline" size="sm">Clear filters</Button>} />
        </div>
      ),
      code: `<EmptyState size="sm" title="No coils match these filters" action={…} />`,
    },
    {
      title: "A list that could not load: red words and Try again",
      wide: true,
      render: () => (
        <div className={card}>
          <ErrorState title="This list could not load" onRetry={() => {}} />
        </div>
      ),
      code: `<ErrorState title="This list could not load" error={error} onRetry={refetch} />   {/* error is not shown: log it */}`,
    },
    {
      title: "A section that could not load: one red line",
      render: () => (
        <div className={`${card} p-6`}>
          <h2 className="mb-2 font-display text-base font-semibold text-fg">History</h2>
          <ErrorState size="inline" title="Could not load the history" onRetry={() => {}} />
        </div>
      ),
      code: `<ErrorState size="inline" title="Could not load the history" onRetry={refetch} />`,
    },
  ],
  props: [
    { name: "title", type: "ReactNode", description: "What is not here, in gray words." },
    { name: "hint", type: "ReactNode", description: "One lighter gray line under it (centered sizes only)." },
    { name: "action", type: "ReactNode", description: "One button that teaches the next step." },
    { name: "size", type: "'sm' | 'md' | 'inline'", default: "'md'", description: "md: a list or page body, centered. sm: a table body or panel. inline: one line inside a section." },
    { name: "icon", type: "ReactNode", description: "Deprecated: the pick is plain words. Drawn small and gray if given." },
    { name: "ErrorState.title", type: "ReactNode", default: "'This could not load'", description: "Red words naming what did not load." },
    { name: "ErrorState.error", type: "unknown", description: "Accepted, not shown: the technical text means nothing to the reader." },
    { name: "ErrorState.onRetry", type: "() => void", description: "Shows Try again (36px; 32px inline)." },
  ],
};
