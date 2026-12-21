import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { DictationButton } from "./dictation-button";

const meta = MANIFEST.find((m) => m.id === "dictation-button")!;

export const dictationButtonEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Idle, recording, working",
      render: () => (
        <div className="flex items-center gap-4">
          <DictationButton label="Dictate your request" />
          <DictationButton label="Dictate your request" state="recording" />
          <DictationButton label="Dictate your request" state="working" />
        </div>
      ),
      code: `<DictationButton label="Dictate your request" state={recording ? "recording" : "idle"} onClick={toggle} />`,
    },
    {
      title: "Floor screens",
      render: () => <DictationButton label="Dictate a note" size="floor" />,
      code: `<DictationButton size="floor" label="Dictate a note" />`,
    },
  ],
  props: [
    { name: "label", type: "string", description: "Accessible name: what the mic fills in." },
    { name: "state", type: "'idle' | 'recording' | 'working'", default: "'idle'", description: "Recording turns it orange with a stop square; working shows a spinner and is disabled." },
    { name: "stopLabel", type: "string", default: "'Stop dictation'", description: "Accessible name while recording." },
    { name: "size", type: "'md' | 'floor'", default: "'md'", description: "32px / 48px." },
  ],
};
