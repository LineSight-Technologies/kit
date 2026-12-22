"use client";

import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";
import {
  Children,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

/** Label size: `sm` 12px over the boxes of an order line row, `md` 14px above desk boxes, `floor` 16px. */
export type FieldSize = "sm" | "md" | "floor";

export interface FieldContextValue {
  /** id the control must use so the label's `htmlFor` resolves. */
  id: string;
  /** id of the Field's label, when it has one — for controls `<label for>` cannot name (div-based). */
  labelId?: string;
  /** id of the error element, present only while `error` is set. */
  errorId?: string;
  /** id of the hint element, present only while `hint` is shown. */
  hintId?: string;
  invalid: boolean;
  required: boolean;
  /** A required field that is still empty: red outline on the box, red label. */
  missing?: boolean;
  size?: FieldSize;
}

const FieldContext = createContext<FieldContextValue | null>(null);

/** The nearest `Field`, or `null` when the control is used on its own. */
export function useFieldContext() {
  return useContext(FieldContext);
}

export interface FieldControlAria {
  id?: string;
  "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling";
  "aria-describedby"?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  required?: boolean;
}

/**
 * Resolve `id`, `aria-invalid`, `aria-describedby`, `required` and the missing flag for a control:
 * explicit props win, then the nearest Field, then a generated id. Every kit control calls this so
 * wiring is automatic. Spread the result onto the control; `data-missing` drives the red outline.
 */
export function useFieldControl<T extends FieldControlAria>(props: T) {
  const field = useFieldContext();
  const generated = useId();
  const id = props.id ?? field?.id ?? generated;
  const invalid = props["aria-invalid"] ?? (field?.invalid ? true : undefined);
  const describedBy =
    [props["aria-describedby"], field?.hintId, field?.errorId].filter(Boolean).join(" ") || undefined;
  const required = props.required ?? (field?.required || undefined);
  const labelledBy =
    props["aria-labelledby"] ?? (props["aria-label"] == null && field?.labelId ? field.labelId : undefined);
  return {
    id,
    "aria-invalid": invalid,
    "aria-describedby": describedBy,
    "aria-labelledby": labelledBy,
    required,
    "data-missing": field?.missing ? (true as const) : undefined,
  } as const;
}

/* ------------------------------------------------------------------ */
/* Label                                                               */
/* ------------------------------------------------------------------ */

export const labelVariants = cva("inline-flex items-center gap-1 font-medium leading-none text-fg", {
  variants: {
    size: {
      sm: "text-xs",
      md: "text-sm",
      floor: "text-base",
    },
  },
  defaultVariants: { size: "md" },
});

export interface LabelProps
  extends ComponentPropsWithoutRef<typeof LabelPrimitive.Root>,
    VariantProps<typeof labelVariants> {
  /** Renders a red star after the text. */
  required?: boolean;
  /** The field is required and still empty: the label turns red with its box. */
  missing?: boolean;
  /** Accepted for symmetry; renders nothing extra by design. */
  optional?: boolean;
}

export const Label = forwardRef<ElementRef<typeof LabelPrimitive.Root>, LabelProps>(
  ({ className, size, required, missing, optional: _optional, children, ...props }, ref) => (
    <LabelPrimitive.Root
      ref={ref}
      data-missing={missing || undefined}
      className={cn(labelVariants({ size }), missing && "text-danger", className)}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden="true" className="font-semibold text-danger">
          *
        </span>
      )}
    </LabelPrimitive.Root>
  ),
);
Label.displayName = "Label";

/* ------------------------------------------------------------------ */
/* FieldError, FieldHint, FieldNote                                    */
/* ------------------------------------------------------------------ */

export interface FieldErrorProps extends HTMLAttributes<HTMLParagraphElement> {
  children?: ReactNode;
}

/** A value that must be fixed before saving: a 12px red sentence under the box. Renders nothing when empty. */
export const FieldError = forwardRef<HTMLParagraphElement, FieldErrorProps>(
  ({ className, children, ...props }, ref) => {
    const field = useFieldContext();
    if (!children) return null;
    return (
      <p
        ref={ref}
        id={props.id ?? field?.errorId}
        role="alert"
        className={cn("text-xs leading-4 text-danger", className)}
        {...props}
      >
        {children}
      </p>
    );
  },
);
FieldError.displayName = "FieldError";

export type FieldHintProps = HTMLAttributes<HTMLParagraphElement>;

/**
 * A 12px gray sentence that explains a field. Use it only when the field needs it: small second lines
 * crowd a form. Renders nothing when empty.
 */
export const FieldHint = forwardRef<HTMLParagraphElement, FieldHintProps>(({ className, children, ...props }, ref) => {
  const field = useFieldContext();
  if (!children) return null;
  return (
    <p ref={ref} id={props.id ?? field?.hintId} className={cn("text-xs leading-4 text-fg-3", className)} {...props}>
      {children}
    </p>
  );
});
FieldHint.displayName = "FieldHint";

export interface FieldNoteProps extends HTMLAttributes<HTMLDivElement> {
  /** The one button that puts the value right ("Yes, per cwt"). A small secondary `Button`. */
  action?: ReactNode;
}

/**
 * A pale amber note under a box whose value looks wrong but may stand (amber = you may go past):
 * a number typed in the wrong unit, a weight that looks low. Nothing is blocked.
 */
export const FieldNote = forwardRef<HTMLDivElement, FieldNoteProps>(({ className, action, children, ...props }, ref) => (
  <div
    ref={ref}
    role="status"
    className={cn(
      "flex flex-wrap items-center gap-2 rounded-lg border border-warn-line bg-warn-soft px-3 py-2 text-sm text-fg",
      className,
    )}
    {...props}
  >
    <span className="min-w-0">{children}</span>
    {action}
  </div>
));
FieldNote.displayName = "FieldNote";

/* ------------------------------------------------------------------ */
/* StillNeeded                                                         */
/* ------------------------------------------------------------------ */

export interface StillNeededProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Labels of the required fields that are still empty, in form order. Nothing renders when empty. */
  items: ReactNode[];
  /** Lead-in words. */
  label?: ReactNode;
}

/**
 * "Still needed: Customer · Ship by" — beside Save, so a disabled Save says why. The third of the three
 * required-field marks (red star, red outline on the empty box, this line).
 */
export const StillNeeded = forwardRef<HTMLSpanElement, StillNeededProps>(
  ({ items, label, className, ...props }, ref) => {
    const labels = useKitLabels();
    if (items.length === 0) return null;
    return (
      <span
        ref={ref}
        data-still-needed=""
        aria-live="polite"
        className={cn("text-xs font-medium text-danger", className)}
        {...props}
      >
        {label ?? labels.stillNeeded}{" "}
        {items.map((item, i) => (
          <span key={i}>
            {i > 0 && " · "}
            {item}
          </span>
        ))}
      </span>
    );
  },
);
StillNeeded.displayName = "StillNeeded";

export interface SaveTry {
  /** Save was pressed while something required was empty: mark the empty boxes and show StillNeeded. */
  tried: boolean;
  /** Press Save: runs `save` when nothing is missing, otherwise marks the try. */
  attempt: (missing: readonly unknown[], save: () => void) => void;
  /** Whether Save waits: only after a try, while something is still missing. */
  blocked: (missing: readonly unknown[]) => boolean;
  /** Back to a fresh form, no red: call it when the form opens again. */
  reset: () => void;
}

/**
 * The required-field rule (Dec 20) as state: the red star shows from the start; the red outline and "Still
 * needed: …" only after someone presses Save with a required box still empty. Save can be pressed until then;
 * once tried, it waits until nothing is missing.
 *
 *   const save = useSaveTry();
 *   <Field label="Name" required missing={save.tried && !name}>…</Field>
 *   {save.tried && <StillNeeded items={missing} />}
 *   <Button onClick={() => save.attempt(missing, submit)} disabled={save.blocked(missing)}>Save</Button>
 *
 * Pass `initiallyTried` when the form is opened because something is missing (a step that needs it sent the
 * person here): the empty required boxes are red from the start.
 */
export function useSaveTry(initiallyTried = false): SaveTry {
  const [tried, setTried] = useState(initiallyTried);
  const attempt = useCallback((missing: readonly unknown[], save: () => void) => {
    if (missing.length > 0) {
      setTried(true);
      return;
    }
    save();
  }, []);
  const blocked = useCallback((missing: readonly unknown[]) => tried && missing.length > 0, [tried]);
  const reset = useCallback(() => setTried(false), []);
  return { tried, attempt, blocked, reset };
}

/* ------------------------------------------------------------------ */
/* Field                                                               */
/* ------------------------------------------------------------------ */

export interface FieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label?: ReactNode;
  /** Control id. Generated with `useId` when absent. */
  htmlFor?: string;
  /** Validation message: red outline and a 12px red sentence. Sets `aria-invalid` and `aria-describedby`. */
  error?: string;
  /** A 12px gray sentence that explains the field. Hidden while `error` shows. Use sparingly. */
  hint?: ReactNode;
  /** Red star after the label; the control gets `required`. */
  required?: boolean;
  /**
   * The field is required and still empty: red outline and pale red fill on the box, red label. The app
   * decides (it knows the value); pass the same labels to `StillNeeded` beside Save.
   */
  missing?: boolean;
  /** Label size: `sm` 12px (order line rows), `md` 14px (desk), `floor` 16px — also makes kit controls floor-sized. */
  size?: FieldSize;
  /** `horizontal` puts the label in a fixed 10rem column — dense settings forms. */
  orientation?: "vertical" | "horizontal";
  children: ReactNode;
}

const INTRINSIC_CONTROLS = new Set(["input", "select", "textarea", "button"]);
const LABELABLE = /^(INPUT|SELECT|TEXTAREA|BUTTON|METER|OUTPUT)$/;

/** `<label for>` only focuses labelable elements; a div-based control (Combobox) needs a hand. */
function focusNonLabelable(e: MouseEvent<HTMLLabelElement>) {
  const target = e.currentTarget.htmlFor ? document.getElementById(e.currentTarget.htmlFor) : null;
  if (target && !LABELABLE.test(target.tagName)) target.focus();
}

export const Field = forwardRef<HTMLDivElement, FieldProps>(
  (
    {
      label,
      htmlFor,
      error,
      hint,
      required = false,
      missing = false,
      size = "md",
      orientation = "vertical",
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const generated = useId();
    const id = htmlFor ?? generated;
    const errorId = error ? `${id}-error` : undefined;
    const hintId = hint && !error ? `${id}-hint` : undefined;
    const labelId = label != null ? `${id}-label` : undefined;
    const invalid = Boolean(error);
    const horizontal = orientation === "horizontal";

    // Kit controls read the context. A bare DOM control (non-kit child) gets the same wiring cloned on.
    let content = children;
    const only = Children.count(children) === 1 ? Children.toArray(children)[0] : null;
    if (isValidElement(only) && typeof only.type === "string" && INTRINSIC_CONTROLS.has(only.type)) {
      const el = only as ReactElement<FieldControlAria & { "data-missing"?: boolean }>;
      content = cloneElement(el, {
        id: el.props.id ?? id,
        "aria-invalid": el.props["aria-invalid"] ?? (invalid || undefined),
        "aria-describedby": [el.props["aria-describedby"], hintId, errorId].filter(Boolean).join(" ") || undefined,
        required: el.props.required ?? (required || undefined),
        "data-missing": el.props["data-missing"] ?? (missing || undefined),
      });
    }

    return (
      <FieldContext.Provider value={{ id, labelId, errorId, hintId, invalid, required, missing, size }}>
        <div
          ref={ref}
          data-orientation={orientation}
          data-invalid={invalid || undefined}
          data-missing={missing || undefined}
          className={cn(
            horizontal ? "grid grid-cols-[10rem_minmax(0,1fr)] items-start gap-x-4 gap-y-1" : "flex flex-col gap-1.5",
            className,
          )}
          {...props}
        >
          {label != null && (
            <Label
              id={labelId}
              htmlFor={id}
              size={size}
              required={required}
              missing={missing}
              onClick={focusNonLabelable}
              className={cn(horizontal && (size === "floor" ? "min-h-control-floor" : "min-h-control"))}
            >
              {label}
            </Label>
          )}
          <div className={cn("flex min-w-0 flex-col gap-1.5", horizontal && label == null && "col-start-2")}>
            {content}
            {error ? <FieldError>{error}</FieldError> : <FieldHint>{hint}</FieldHint>}
          </div>
        </div>
      </FieldContext.Provider>
    );
  },
);
Field.displayName = "Field";
