import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Field } from "../field/field";
import { PasswordInput } from "./password-input";

const meta = MANIFEST.find((m) => m.id === "password-input")!;

export const passwordInputEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "On a page, and on a floor screen",
      render: () => (
        <div className="flex w-80 flex-col gap-4">
          <Field label="ERP password" hint="Stored encrypted. Leave blank to keep the current one.">
            <PasswordInput autoComplete="new-password" defaultValue="correct-horse" />
          </Field>
          <Field label="PIN" size="floor">
            <PasswordInput inputMode="numeric" defaultValue="4821" />
          </Field>
        </div>
      ),
      code: `<Field label="ERP password">
  <PasswordInput autoComplete="new-password" />
</Field>`,
    },
  ],
  props: [
    { name: "…InputProps", type: "InputProps without type and trailing", description: "Everything the text box takes: size, a Field around it, disabled, value." },
    { name: "autoComplete", type: "string", default: "\"current-password\"", description: "\"new-password\" where someone sets one, so the browser offers to make one up." },
    { name: "showLabel / hideLabel", type: "string", description: "Override the eye's spoken names (\"Show password\", \"Hide password\")." },
  ],
};
