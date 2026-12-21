import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../button/button";
import { ResultLine } from "../notice/notice";
import { Toaster, notify } from "./toast";

const meta = MANIFEST.find((m) => m.id === "toast")!;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export const toastEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Errors only: a solid red box, one at a time, with an X",
      render: () => (
        <>
          <Toaster />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() =>
                notify.error("Could not save SO 10234", {
                  description: "The server did not answer. Try again.",
                })
              }
            >
              Show an error
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                notify.error("Printer offline", {
                  description: "Dock B did not take the 12 tags.",
                  action: { label: "Retry", onClick: () => {} },
                })
              }
            >
              Error with Retry
            </Button>
          </div>
        </>
      ),
      code: `// mount once, in the shell
<Toaster />

notify.error("Could not save SO 10234", { description: "The server did not answer. Try again." });`,
    },
    {
      title: "No success pop-ups: the page says what happened",
      render: () => (
        <div className="flex items-center gap-3">
          <ResultLine>Invoice e-mailed to Apex Fabrication</ResultLine>
          <Button size="sm" variant="outline">
            E-mail again
          </Button>
        </div>
      ),
      code: `notify.success(…)   // deprecated: does nothing
<ResultLine>Invoice e-mailed to Apex Fabrication</ResultLine>`,
    },
    {
      title: "A promise: only a failure shows",
      render: () => (
        <Button
          variant="outline"
          onClick={() =>
            void notify
              .promise(
                wait(800).then(() => {
                  throw new Error("offline");
                }),
                { error: "Could not print the tags. Dock B is offline." },
              )
              .catch(() => {})
          }
        >
          Print tags (fails)
        </Button>
      ),
      code: `notify.promise(printTags(ids), { error: "Could not print the tags. Dock B is offline." });`,
    },
  ],
  props: [
    {
      name: "notify.error",
      type: "(message, { description?, action?, id?, duration? })",
      description:
        "The only call that shows anything: the solid red box, bottom right (top on phones).",
    },
    {
      name: "notify.promise",
      type: "(promise, { error })",
      description:
        "Shows the error box if the promise rejects. loading and success are ignored.",
    },
    {
      name: "notify.success / info / warning / loading",
      type: "deprecated",
      description:
        "Do nothing. Show results on the page (ResultLine, Notice, a busy Button).",
    },
  ],
};
