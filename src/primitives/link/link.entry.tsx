import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { ExternalLink, RecordLink, TextLink } from "./link";

const meta = MANIFEST.find((m) => m.id === "link")!;

export const linkEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Record numbers: orange, always underlined",
      render: () => (
        <p className="max-w-md text-sm text-fg-2">
          <RecordLink href="#so-10234" onOpen={() => {}}>
            SO 10234
          </RecordLink>{" "}
          for Apex Fabrication is cut on{" "}
          <RecordLink href="#wo-07006" onOpen={() => {}}>
            WO-07006
          </RecordLink>{" "}
          from coil{" "}
          <RecordLink href="#m410074" onOpen={() => {}}>
            M410074
          </RecordLink>
          .
        </p>
      ),
      code: `<RecordLink href="/sales-orders/10234" onOpen={() => openRecord("so", 10234)}>SO 10234</RecordLink>`,
    },
    {
      title: "Words that take you somewhere: underlined when pointed at",
      render: () => (
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <TextLink href="#all">View all invoices</TextLink>
          <TextLink href="#settings">Printer settings</TextLink>
        </div>
      ),
      code: `<TextLink asChild><Link to="/invoices">View all invoices</Link></TextLink>`,
    },
    {
      title: "Leaving the app, a file, an e-mail",
      render: () => (
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <ExternalLink href="https://example.com/mill-cert.pdf">Mill cert for M410074</ExternalLink>
          <ExternalLink href="mailto:ap@example.com">ap@example.com</ExternalLink>
        </div>
      ),
      code: `<ExternalLink href={certUrl}>Mill cert for M410074</ExternalLink>
<ExternalLink href="mailto:ap@example.com">ap@example.com</ExternalLink>`,
    },
  ],
  props: [
    { name: "RecordLink.onOpen", type: "() => void", description: "Opens the record pop-up on a plain click; ctrl / cmd click follows href." },
    { name: "RecordLink.href / TextLink.href", type: "string", description: "The full page. Use asChild to wrap a router Link." },
    { name: "asChild", type: "boolean", default: "false", description: "TextLink and RecordLink: style the child element." },
    { name: "ExternalLink.hideIcon", type: "boolean", default: "false", description: "Leave out the new-tab icon. mailto: and tel: never show it and open in place." },
  ],
};
