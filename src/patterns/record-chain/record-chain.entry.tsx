import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { RecordChain, RecordChainStep } from "./record-chain";

const meta = MANIFEST.find((m) => m.id === "record-chain")!;

export const recordChainEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "On a reject: order to credit memo",
      wide: true,
      render: () => (
        <RecordChain aria-label="Reject chain">
          <a href="#record-chain" className="no-underline">
            <RecordChainStep label="Order" value="SO 10234" />
          </a>
          <a href="#record-chain" className="no-underline">
            <RecordChainStep label="Shipment" value="BOL-5521" />
          </a>
          <a href="#record-chain" className="no-underline">
            <RecordChainStep label="Invoice" value="INV-3" />
          </a>
          <RecordChainStep label="Reject" value="RJ-12" current />
          <RecordChainStep label="Credit memo" />
        </RecordChain>
      ),
      code: `<RecordChain aria-label="Reject chain">
  <RecordLink to="/sales/orders/10234"><RecordChainStep label="Order" value="SO 10234" /></RecordLink>
  …
  <RecordChainStep label="Reject" value="RJ-12" current />
  <RecordChainStep label="Credit memo" />          // no record yet: dashed, "not yet"
</RecordChain>`,
    },
  ],
  props: [
    { name: "RecordChain aria-label", type: "string", description: "Required: names the chain for a screen reader (\"Reject chain\")." },
    { name: "RecordChainStep label", type: "ReactNode", description: "What the step is: \"Invoice\"." },
    { name: "RecordChainStep value", type: "ReactNode", description: "Its number; leave it out while there is none yet." },
    { name: "RecordChainStep empty", type: "ReactNode", default: "\"not yet\"", description: "The words for a step with no record yet." },
    { name: "RecordChainStep current", type: "boolean", description: "The record this page is: drawn black." },
  ],
};
