import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Search } from "lucide-react";
import { Kbd, KbdGroup, KbdShortcut } from "./kbd";

const meta = MANIFEST.find((m) => m.id === "kbd")!;

export const kbdEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "At the right of the top-bar search: ⌘K on a Mac, Ctrl K on Windows",
      render: () => (
        <div className="flex flex-col gap-3">
          {(["mac", "other"] as const).map((platform) => (
            <div
              key={platform}
              className="flex h-control-lg w-96 items-center gap-2 rounded-lg border border-line-strong bg-surface-card px-2.5 text-sm text-fg-3"
            >
              <Search aria-hidden="true" className="size-4 shrink-0" />
              <span className="flex-1">Search</span>
              <KbdShortcut keys="mod+k" platform={platform} />
            </div>
          ))}
        </div>
      ),
      code: `<KbdShortcut keys="mod+k" />   // reads the platform: ⌘K on a Mac, Ctrl K on Windows`,
    },
    {
      title: "Keys",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Kbd>⌘K</Kbd>
          <Kbd>Esc</Kbd>
          <Kbd>↵</Kbd>
          <Kbd>⇧↵</Kbd>
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          <Kbd>/</Kbd>
        </div>
      ),
      code: `<Kbd>⌘K</Kbd>
<Kbd>Esc</Kbd>`,
    },
    {
      title: "Sequences",
      render: () => (
        <div className="flex flex-wrap items-center gap-4">
          <KbdGroup>
            <Kbd>G</Kbd>
            <Kbd>O</Kbd>
          </KbdGroup>
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>⇧</Kbd>
            <Kbd>P</Kbd>
          </KbdGroup>
        </div>
      ),
      code: `<KbdGroup><Kbd>G</Kbd><Kbd>O</Kbd></KbdGroup>`,
    },
    {
      title: "In context: menu items",
      render: () => (
        <div className="flex w-64 flex-col rounded-lg border border-line bg-surface-card p-1 shadow-ls-2 text-sm text-fg">
          {[
            ["Go to orders", ["G", "O"]],
            ["Go to inventory", ["G", "I"]],
            ["New work order", ["⌘", "N"]],
            ["Search", ["⌘K"]],
          ].map(([label, keys]) => (
            <div key={label as string} className="flex h-8 items-center justify-between rounded-sm px-2 hover:bg-surface-3">
              <span>{label as string}</span>
              <KbdGroup>
                {(keys as string[]).map((k) => (
                  <Kbd key={k}>{k}</Kbd>
                ))}
              </KbdGroup>
            </div>
          ))}
        </div>
      ),
    },
  ],
  props: [
    { name: "children", type: "ReactNode", description: "The key cap text, e.g. ⌘K, Esc, ↵." },
    { name: "KbdShortcut.keys", type: "string", description: "Keys joined by +; mod is ⌘ on a Mac and Ctrl elsewhere: \"mod+k\"." },
    { name: "KbdShortcut.platform", type: "'mac' | 'other'", description: "Force a platform. Detected from the browser after mount otherwise." },
    { name: "KbdGroup", type: "component", description: "Lays several Kbd in a row for sequences and chords." },
  ],
};
