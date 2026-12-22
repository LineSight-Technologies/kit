"use client";

import * as React from "react";
import { Button } from "../button/button";
import { Input } from "../input/input";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../dialog/dialog";
import { useKitLabels } from "../../lib/labels";

/**
 * The colour of the yes button, by its job (Dec 20 pick):
 * - `danger` red: Delete, Void, Cancel (cannot be undone).
 * - `warn` amber: go ahead past a warning (a reason may be asked for the record).
 * - `accent` the normal main button (black): every other yes.
 */
export type ConfirmTone = "danger" | "warn" | "accent";

const confirmVariant = { danger: "danger", warn: "warn", accent: "primary" } as const;

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Names the thing: "Delete coil C-10422?" */
  title: React.ReactNode;
  /** One sentence naming the consequence. */
  body?: React.ReactNode;
  /** A verb. */
  confirmLabel?: string;
  cancelLabel?: string;
  /** Colour of the yes button by its job: red deletes, voids or cancels; amber goes past a warning; accent is every other yes. */
  tone?: ConfirmTone;
  /** Async: the confirm button shows a spinner and `pendingLabel` until it settles; rejects stay open and show the error. */
  onConfirm: () => void | Promise<void>;
  /** Words on the yes button while it works: "Voiding…". Defaults to `confirmLabel`. */
  pendingLabel?: string;
  /** Require this exact text to be typed before confirm enables. */
  typeToConfirm?: string;
  /** Floor screens: 24px title, 56px buttons, 44px X. */
  floor?: boolean;
}

function errorMessage(e: unknown, fallback: string) {
  if (e instanceof Error && e.message) return e.message;
  if (typeof e === "string" && e) return e;
  return fallback;
}

function ConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  confirmLabel,
  cancelLabel,
  tone = "danger",
  onConfirm,
  pendingLabel,
  typeToConfirm,
  floor = false,
}: ConfirmDialogProps) {
  const labels = useKitLabels();
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [typed, setTyped] = React.useState("");
  const inputId = React.useId();

  React.useEffect(() => {
    if (open) {
      setTyped("");
      setError(null);
      setPending(false);
    }
  }, [open]);

  const locked = typeToConfirm !== undefined && typed !== typeToConfirm;

  const handleOpenChange = (next: boolean) => {
    if (!next && pending) return;
    onOpenChange(next);
  };

  const confirm = async () => {
    if (pending || locked) return;
    setError(null);
    try {
      const result = onConfirm();
      if (result && typeof (result as Promise<void>).then === "function") {
        setPending(true);
        await result;
        setPending(false);
      }
      onOpenChange(false);
    } catch (e) {
      setPending(false);
      setError(errorMessage(e, labels.somethingWentWrong));
    }
  };

  const buttonSize = floor ? "floor" : "md";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* Dec 20 pick: looks like every other pop-up (blurred page, heading-font title, X in the corner). */}
      <DialogContent
        size="sm"
        floor={floor}
        onEscapeKeyDown={(e) => {
          if (pending) e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {body ? (
            <DialogDescription asChild>
              <div>{body}</div>
            </DialogDescription>
          ) : null}
        </DialogHeader>
        {typeToConfirm !== undefined || error ? (
          <DialogBody className="flex flex-col gap-3">
            {typeToConfirm !== undefined ? (
              <form
                className="flex flex-col gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  void confirm();
                }}
              >
                <label htmlFor={inputId} className="text-label text-fg-2">
                  {labels.typeToConfirm(<span className="font-medium text-fg">{typeToConfirm}</span>)}
                </label>
                <Input
                  id={inputId}
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  autoComplete="off"
                  autoFocus
                  spellCheck={false}
                  disabled={pending}
                />
              </form>
            ) : null}
            {error ? (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            ) : null}
          </DialogBody>
        ) : null}
        <DialogFooter>
          <Button variant="outline" size={buttonSize} onClick={() => handleOpenChange(false)} disabled={pending}>
            {cancelLabel ?? labels.cancel}
          </Button>
          <Button
            variant={confirmVariant[tone]}
            size={buttonSize}
            onClick={() => void confirm()}
            loading={pending}
            loadingText={pendingLabel}
            disabled={locked || pending}
          >
            {confirmLabel ?? labels.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
ConfirmDialog.displayName = "ConfirmDialog";

// ---------------------------------------------------------------------------
// useConfirm — imperative confirmation for flows that are not already modal.
// ---------------------------------------------------------------------------

export interface ConfirmOptions {
  title: React.ReactNode;
  body?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  typeToConfirm?: string;
  floor?: boolean;
}

interface ConfirmState {
  options: ConfirmOptions;
  open: boolean;
}

/**
 * `const [confirm, confirmDialog] = useConfirm();` — render `confirmDialog` once, then
 * `if (await confirm({ title: "Delete coil C-10422?" })) …`. Resolves `false` on Cancel, the X or Escape.
 */
function useConfirm(): [(options: ConfirmOptions) => Promise<boolean>, React.ReactElement] {
  const [state, setState] = React.useState<ConfirmState | null>(null);
  const resolver = React.useRef<((value: boolean) => void) | null>(null);

  const settle = React.useCallback((value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setState((s) => (s ? { ...s, open: false } : s));
  }, []);

  const confirm = React.useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        resolver.current?.(false);
        resolver.current = resolve;
        setState({ options, open: true });
      }),
    [],
  );

  const element = (
    <ConfirmDialog
      open={state?.open ?? false}
      onOpenChange={(next) => {
        if (!next) settle(false);
      }}
      title={state?.options.title ?? ""}
      body={state?.options.body}
      confirmLabel={state?.options.confirmLabel}
      cancelLabel={state?.options.cancelLabel}
      tone={state?.options.tone}
      typeToConfirm={state?.options.typeToConfirm}
      floor={state?.options.floor}
      onConfirm={() => settle(true)}
    />
  );

  return [confirm, element];
}

export { ConfirmDialog, useConfirm };
