import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { DictationButton } from "../dictation-button/dictation-button";
import { Field } from "../field/field";
import { Textarea } from "./textarea";

const meta = MANIFEST.find((m) => m.id === "textarea")!;

export const textareaEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Notes box (80px, grows as you type)",
      render: () => (
        <div className="w-96">
          <Field label="Notes">
            <Textarea placeholder="Anything the floor should know about this order" />
          </Field>
        </div>
      ),
      code: `<Field label="Notes">\n  <Textarea />\n</Field>`,
    },
    {
      title: "Message box (160px) for an e-mail",
      render: () => (
        <div className="w-96">
          <Field label="Message">
            <Textarea
              size="message"
              defaultValue={"Hi Dana,\n\nAttached is INV-3 for SO 10234 (two coils, 24,800 lbs).\n\nThanks,\nBarrett Steel"}
            />
          </Field>
        </div>
      ),
      code: `<Textarea size="message" />`,
    },
    {
      title: "With a character count and a mic",
      render: () => (
        <div className="flex w-96 items-start gap-2">
          <Field label="Request" className="flex-1">
            <Textarea limit={110} defaultValue="Please slit M410074 into four 12 in mults for Delta Machine and hold the edge trim for scrap." />
          </Field>
          <DictationButton label="Dictate your request" className="mt-6" />
        </div>
      ),
      code: `<Textarea limit={120} />   // the count shows from 80% of the limit; red past it\n<DictationButton label="Dictate your request" />`,
    },
    {
      title: "Floor screens",
      render: () => (
        <div className="w-96">
          <Field label="Note for the next shift" size="floor">
            <Textarea />
          </Field>
        </div>
      ),
      code: `<Field label="Note for the next shift" size="floor">\n  <Textarea />\n</Field>`,
    },
  ],
  props: [
    { name: "size", type: "'notes' | 'message' | 'floor'", default: "'notes' (floor inside a floor Field)", description: "80px notes box, 160px e-mail message, 16px-text floor box." },
    { name: "limit", type: "number", description: "Shows \"n/limit\" from 80% of it, red past it. Never blocks typing." },
    { name: "minRows / maxRows", type: "number", default: "size's height / 10", description: "Grows with content between these; scrolls past maxRows." },
    { name: "resize", type: "boolean", default: "false", description: "Show the drag handle." },
  ],
};
