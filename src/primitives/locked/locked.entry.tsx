import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../button/button";
import { Locked } from "./locked";

const meta = MANIFEST.find((m) => m.id === "locked")!;

export const lockedEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Desk: faded; point at it for the lock and the reason",
      render: () => (
        <div className="flex flex-wrap items-center gap-4 py-2">
          <Locked action="approve bills">
            <Button>Approve bill</Button>
          </Locked>
          <Locked action="cancel orders">
            <Button variant="outline">Cancel order</Button>
          </Locked>
          <Locked action="approve bills" locked={false}>
            <Button variant="outline">Allowed: untouched</Button>
          </Locked>
        </div>
      ),
      code: `<Locked action="approve bills" locked={cannot("bills.approve")}>
  <Button onClick={approve}>Approve bill</Button>
</Locked>`,
    },
    {
      title: "Floor and scanner: the lock and the reason on a line under it",
      render: () => (
        <div className="w-80">
          <Locked action="move coils" size="floor">
            <Button size="floor" className="w-full">
              Move coil
            </Button>
          </Locked>
        </div>
      ),
      code: `<Locked action="move coils" size="floor" locked={cannot("coils.move")}>
  <Button size="floor">Move coil</Button>
</Locked>`,
    },
  ],
  props: [
    { name: "action", type: "string", description: "The words after \"You don't have access to:\", e.g. \"approve bills\"." },
    { name: "locked", type: "boolean", default: "true", description: "Pass the access check, e.g. cannot(op); when false the control renders untouched." },
    { name: "size", type: "'default' | 'floor'", default: "'default'", description: "Desk: reason on pointing. Floor and scanner: reason written under the faded control." },
    { name: "block", type: "boolean", default: "false", description: "Stretch to full width (desk), for full-width buttons." },
  ],
};
