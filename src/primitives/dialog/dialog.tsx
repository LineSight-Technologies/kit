"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { useKitLabels } from "../../lib/labels";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;

/**
 * Backdrop shared by Dialog and Sheet (Dec 20 pick): the page dimmed in dark ember and blurred, so every
 * pop-up, confirm box included, reads the same. Skip exit animations entirely when motion is
 * reduced. Radix must be able to unmount without an animationend event from a sub-frame fade.
 */
export const overlayClass =
  "fixed inset-0 bg-ember/40 backdrop-blur-[4px] data-[state=open]:animate-ls-fade-in motion-safe:data-[state=closed]:animate-ls-fade-out";

/**
 * True when Escape was typed in a box that handles Escape itself (`InlineEdit` cancels its edit). Radix hears
 * Escape on the whole document before the box does, so the pop-up or side panel around it must step aside.
 */
export function escapeHandledInside(e: KeyboardEvent): boolean {
  return e.target instanceof Element && e.target.closest("[data-ls-own-escape]") != null;
}

export type DialogOverlayProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>;

const DialogOverlay = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Overlay>, DialogOverlayProps>(
  ({ className, ...props }, ref) => (
    <DialogPrimitive.Overlay ref={ref} className={cn(overlayClass, "z-dialog", className)} {...props} />
  ),
);
DialogOverlay.displayName = "DialogOverlay";

// ---------------------------------------------------------------------------
// Context: floor size and the unsaved-changes guard, read by the parts below.
// ---------------------------------------------------------------------------

interface DialogContextValue {
  floor: boolean;
  /** Returns true when the close was held back to ask "Save your changes?". */
  holdClose: (via?: HTMLElement | null) => boolean;
}

const DialogContext = React.createContext<DialogContextValue>({ floor: false, holdClose: () => false });

/** `true` inside a floor pop-up: footer buttons should take `size="floor"` (56px). */
export function useDialogFloor() {
  return React.useContext(DialogContext).floor;
}

/**
 * Four widths, one per job (Dec 20 pick): 448px a short question, 512px an ordinary form, 768px a wide form
 * or the record pop-up, 1024px a table inside.
 */
export const dialogContentVariants = cva(
  "relative flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-y-auto overscroll-contain rounded-lg border border-line bg-surface text-fg shadow-ls-3 outline-none " +
    "data-[state=open]:animate-ls-scale-in motion-safe:data-[state=closed]:animate-ls-scale-out",
  {
    variants: {
      size: {
        /** 448px: a short question or one field (Cancel a PO, every confirm box). */
        sm: "max-w-md",
        /** 512px: an ordinary form (the default). */
        md: "max-w-lg",
        /** 768px: a wide form, and the record pop-up. */
        lg: "max-w-3xl",
        /** 1024px: a table inside. */
        xl: "max-w-5xl",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface DialogContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
    VariantProps<typeof dialogContentVariants> {
  /** Drop the corner X. Rare: every pop-up keeps its X, confirm boxes included. */
  hideClose?: boolean;
  /** Floor screens: same widths, 24px title, 44px X; put `size="floor"` (56px) on the footer buttons. */
  floor?: boolean;
  /**
   * Something in the pop-up changed and is not saved. The X, Escape and any `DialogClose` (Cancel) then ask
   * "Save your changes?" before closing. Leave it false for viewers with nothing to lose.
   */
  dirty?: boolean;
  /** Offered as the black button in "Save your changes?". Without it, the question offers only Discard and Keep editing. */
  onSave?: () => void;
  /** The words on that button: the pop-up's own Save ("Save bill", "Record payment"). */
  saveLabel?: string;
  /** Clicking the dimmed page never closes a pop-up (a stray click must not lose work). Opt in only for a viewer. */
  closeOnOutsideClick?: boolean;
}

/**
 * Centered panel. Positioned by a flex wrapper rather than translate utilities so the scale-in
 * keyframes do not fight `transform` under Tailwind v3.
 */
const DialogContent = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Content>, DialogContentProps>(
  (
    {
      className,
      size,
      hideClose = false,
      floor = false,
      dirty = false,
      onSave,
      saveLabel,
      closeOnOutsideClick = false,
      onPointerDownOutside,
      onInteractOutside,
      onEscapeKeyDown,
      children,
      ...props
    },
    ref,
  ) => {
    const [asking, setAsking] = React.useState(false);
    const closeRef = React.useRef<HTMLButtonElement | null>(null);
    // A Cancel / Close held back for the question, and the flag that lets its click through after Discard.
    const held = React.useRef<HTMLElement | null>(null);
    const letThrough = React.useRef(false);

    const holdClose = React.useCallback(
      (via: HTMLElement | null = null) => {
        if (!dirty || letThrough.current) return false;
        held.current = via;
        setAsking(true);
        return true;
      },
      [dirty],
    );

    const discard = () => {
      setAsking(false);
      const via = held.current;
      held.current = null;
      letThrough.current = true;
      // Run the held button's own handler (it may reset a draft as it closes); else close directly.
      if (via && via.isConnected) via.click();
      else closeRef.current?.click();
      letThrough.current = false;
    };

    const context = React.useMemo(() => ({ floor, holdClose }), [floor, holdClose]);

    return (
      <DialogPortal>
        <DialogOverlay />
        <div className="fixed inset-0 z-dialog flex items-center justify-center p-4">
          <DialogPrimitive.Content
            ref={ref}
            aria-describedby={undefined}
            data-floor={floor ? "" : undefined}
            className={cn(dialogContentVariants({ size }), className)}
            onPointerDownOutside={(e) => {
              onPointerDownOutside?.(e);
              if (!closeOnOutsideClick) e.preventDefault();
            }}
            onInteractOutside={(e) => {
              onInteractOutside?.(e);
              if (!closeOnOutsideClick) e.preventDefault();
            }}
            onEscapeKeyDown={(e) => {
              onEscapeKeyDown?.(e);
              if (!e.defaultPrevented && escapeHandledInside(e)) e.preventDefault();
              if (!e.defaultPrevented && holdClose()) e.preventDefault();
            }}
            {...props}
          >
            <DialogContext.Provider value={context}>
              {children}
              {hideClose ? null : <DialogCornerClose floor={floor} onClick={() => holdClose() || closeRef.current?.click()} />}
            </DialogContext.Provider>
            <DialogPrimitive.Close ref={closeRef} className="hidden" tabIndex={-1} aria-hidden="true" />
            <UnsavedChangesDialog
              open={asking}
              onOpenChange={setAsking}
              onDiscard={discard}
              onSave={
                onSave
                  ? () => {
                      setAsking(false);
                      onSave();
                    }
                  : undefined
              }
              saveLabel={saveLabel}
            />
          </DialogPrimitive.Content>
        </div>
      </DialogPortal>
    );
  },
);
DialogContent.displayName = "DialogContent";

/** The X in the corner: 16px at 70% that darkens when pointed at; on floor screens a 44px white square. */
function DialogCornerClose({ floor, onClick }: { floor: boolean; onClick: () => void }) {
  const labels = useKitLabels();
  return (
    <button
      type="button"
      aria-label={labels.close}
      onClick={onClick}
      className={cn(
        "absolute inline-flex items-center justify-center outline-none transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
        floor
          ? "right-3 top-3 size-11 rounded-lg border border-line-strong bg-surface-card text-fg shadow-ls-1 [&_svg]:size-5"
          : "right-3 top-3 size-6 rounded-sm text-fg opacity-70 hover:opacity-100 [&_svg]:size-4",
      )}
    >
      <X aria-hidden="true" />
    </button>
  );
}

export type DialogHeaderProps = React.HTMLAttributes<HTMLDivElement>;

/** Title (and its one gray line) at the top. Stays in view while the body scrolls. */
const DialogHeader = React.forwardRef<HTMLDivElement, DialogHeaderProps>(({ className, ...props }, ref) => {
  const { floor } = React.useContext(DialogContext);
  return (
    <div
      ref={ref}
      className={cn("flex shrink-0 flex-col gap-1 px-4 pb-3 pt-4 text-left sm:px-6 sm:pt-6", floor ? "pr-16" : "pr-12", className)}
      {...props}
    />
  );
});
DialogHeader.displayName = "DialogHeader";

export type DialogTitleProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>;

/** Dec 20 pick: the heading font at 18px semibold, as on page titles; one size up (24px) on floor screens. */
const DialogTitle = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Title>, DialogTitleProps>(
  ({ className, ...props }, ref) => {
    const { floor } = React.useContext(DialogContext);
    return (
      <DialogPrimitive.Title
        ref={ref}
        className={cn(
          "font-display font-semibold leading-tight tracking-ls-tight text-fg",
          floor ? "text-2xl" : "text-lg",
          className,
        )}
        {...props}
      />
    );
  },
);
DialogTitle.displayName = "DialogTitle";

export type DialogDescriptionProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>;

/** The one gray line under a title ("SO 10234 · Apex Fabrication"). Use sparingly. */
const DialogDescription = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Description>, DialogDescriptionProps>(
  ({ className, ...props }, ref) => (
    <DialogPrimitive.Description ref={ref} className={cn("text-sm text-fg-2", className)} {...props} />
  ),
);
DialogDescription.displayName = "DialogDescription";

export type DialogBodyProps = React.HTMLAttributes<HTMLDivElement>;

/** useLayoutEffect without the server-render warning (Next.js app router). */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/**
 * The middle. Dec 20 pick: when the pop-up is taller than the screen only this part scrolls; the title and
 * the buttons stay, each set off by a thin line that shows only while there is something to scroll.
 */
const DialogBody = React.forwardRef<HTMLDivElement, DialogBodyProps>(({ className, ...props }, ref) => {
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const [overflowing, setOverflowing] = React.useState(false);

  const setRefs = (el: HTMLDivElement | null) => {
    innerRef.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = el;
  };

  useIsomorphicLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => setOverflowing(el.scrollHeight > el.clientHeight + 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const child of Array.from(el.children)) observer.observe(child);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={setRefs}
      data-overflow={overflowing ? "" : undefined}
      className={cn(
        "min-h-0 flex-1 overflow-y-auto border-y border-transparent px-4 py-1 text-sm text-fg-2 sm:px-6",
        overflowing && "border-line py-3",
        className,
      )}
      {...props}
    />
  );
});
DialogBody.displayName = "DialogBody";

export interface DialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Far left of the same row: "Still needed: …" next to a waiting Save, or a Delete / Back. Cancel and the
   * main button stay bottom right.
   */
  start?: React.ReactNode;
}

/**
 * Dec 20 pick: Cancel then the main button, bottom right, with nothing between them and the fields. On a
 * phone they stack, main button on top.
 */
const DialogFooter = React.forwardRef<HTMLDivElement, DialogFooterProps>(({ className, start, children, ...props }, ref) => (
  <div
    ref={ref}
    data-dialog-footer=""
    className={cn(
      "flex shrink-0 flex-col-reverse gap-2 px-4 pb-4 pt-3 sm:flex-row sm:items-center sm:justify-end sm:px-6 sm:pb-6",
      className,
    )}
    {...props}
  >
    {start != null ? <div className="flex items-center gap-2 text-xs sm:mr-auto">{start}</div> : null}
    {children}
  </div>
));
DialogFooter.displayName = "DialogFooter";

export type DialogCloseProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Close>;

/** Closes the pop-up (Cancel, Close). When the pop-up is `dirty`, it asks "Save your changes?" first. */
const DialogClose = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Close>, DialogCloseProps>(
  ({ onClick, ...props }, ref) => {
    const { holdClose } = React.useContext(DialogContext);
    return (
      <DialogPrimitive.Close
        ref={ref}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented && holdClose(e.currentTarget)) e.preventDefault();
        }}
        {...props}
      />
    );
  },
);
DialogClose.displayName = "DialogClose";

// ---------------------------------------------------------------------------
// "Save your changes?" — asked before unsaved work is thrown away.
// ---------------------------------------------------------------------------

export interface UnsavedChangesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Throw the changes away and go on (close the pop-up, leave the page). */
  onDiscard: () => void;
  /** Save right there. Omit on a page with no single Save; the button is left out. */
  onSave?: () => void;
  /** Named like the pop-up's own Save ("Save bill"); "Save draft" on a new record. */
  saveLabel?: string;
}

/**
 * Dec 20 pick: a small box over the pop-up with "Discard changes" in red words, "Keep editing", and a black
 * Save named like the pop-up's own. DialogContent shows it by itself when `dirty`; use it directly for
 * leaving a page.
 */
function UnsavedChangesDialog({ open, onOpenChange, onDiscard, onSave, saveLabel }: UnsavedChangesDialogProps) {
  const labels = useKitLabels();
  // Focus lands on Keep editing: a stray Enter after Escape must neither throw the work away nor save it.
  const keepRef = React.useRef<HTMLButtonElement>(null);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-dialog bg-ember/30 data-[state=open]:animate-ls-fade-in motion-safe:data-[state=closed]:animate-ls-fade-out" />
        <div className="fixed inset-0 z-dialog flex items-center justify-center p-4">
          <DialogPrimitive.Content
            role="alertdialog"
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              keepRef.current?.focus();
            }}
            onPointerDownOutside={(e) => e.preventDefault()}
            onInteractOutside={(e) => e.preventDefault()}
            className="flex w-full max-w-sm flex-col gap-4 rounded-lg border border-line bg-surface p-5 text-fg shadow-ls-3 outline-none data-[state=open]:animate-ls-scale-in motion-safe:data-[state=closed]:animate-ls-scale-out"
          >
            <div className="flex flex-col gap-1.5">
              <DialogPrimitive.Title className="font-display text-base font-semibold text-fg">{labels.unsavedTitle}</DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-sm text-fg-2">{labels.unsavedBody}</DialogPrimitive.Description>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" size="sm" className="text-danger hover:text-danger" onClick={onDiscard}>
                {labels.discardChanges}
              </Button>
              <DialogPrimitive.Close asChild>
                <Button ref={keepRef} variant="outline" size="sm">
                  {labels.keepEditing}
                </Button>
              </DialogPrimitive.Close>
              {onSave ? (
                <Button size="sm" onClick={onSave}>
                  {saveLabel ?? labels.save}
                </Button>
              ) : null}
            </div>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
UnsavedChangesDialog.displayName = "UnsavedChangesDialog";

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogClose,
  UnsavedChangesDialog,
};
