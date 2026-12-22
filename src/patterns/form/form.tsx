"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { Button } from "../../primitives/button/button";
import { StillNeeded } from "../../primitives/field/field";
import { useKitLabels } from "../../lib/labels";

/* ------------------------------------------------------------------------------------------------ */
/* Form + busy context                                                                               */
/* ------------------------------------------------------------------------------------------------ */

const FormBusyContext = React.createContext(false);

/** True while the enclosing `Form` is submitting. `FormActions` reads it; custom controls can too. */
export function useFormBusy(): boolean {
  return React.useContext(FormBusyContext);
}

export interface FormProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** Called with default prevented. Return a promise and the form is busy until it settles. */
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void | Promise<unknown>;
  /** Force the busy state (e.g. a mutation tracked outside the form). */
  busy?: boolean;
}

/** `<form noValidate>` that prevents default, runs `onSubmit`, and shares a busy flag with `FormActions`. */
export const Form = React.forwardRef<HTMLFormElement, FormProps>(
  ({ className, onSubmit, busy: busyProp, children, ...props }, ref) => {
    const [pending, setPending] = React.useState(false);
    const busy = busyProp ?? pending;
    const alive = React.useRef(true);
    React.useEffect(() => {
      alive.current = true;
      return () => {
        alive.current = false;
      };
    }, []);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (busy) return;
      const result = onSubmit?.(event);
      if (result && typeof (result as Promise<unknown>).then === "function") {
        setPending(true);
        (result as Promise<unknown>).finally(() => {
          if (alive.current) setPending(false);
        });
      }
    };

    return (
      <FormBusyContext.Provider value={busy}>
        <form
          ref={ref}
          noValidate
          aria-busy={busy || undefined}
          onSubmit={handleSubmit}
          className={cn("flex flex-col gap-6", className)}
          {...props}
        >
          {children}
        </form>
      </FormBusyContext.Provider>
    );
  },
);
Form.displayName = "Form";

/* ------------------------------------------------------------------------------------------------ */
/* FormSection                                                                                       */
/* ------------------------------------------------------------------------------------------------ */

export interface FormSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The group's name, at the left in 13px gray: "Customer", "Shipping", "Lines". */
  title?: React.ReactNode;
}

/**
 * A named group of fields, as on a record page: the name in a 136px column at the left, the fields at the
 * right (four across with `FormRow columns={4}`). Groups are separated by the beige hairline; the first has
 * none. Without a title the fields take the whole width.
 */
export const FormSection = React.forwardRef<HTMLElement, FormSectionProps>(({ className, title, children, ...props }, ref) => {
  const id = React.useId();
  const named = title != null;
  return (
    <section
      ref={ref}
      aria-labelledby={named ? `${id}-title` : undefined}
      className={cn(
        "grid grid-cols-1 gap-x-6 gap-y-3 border-t border-line pt-5 first:border-t-0 first:pt-0",
        named && "sm:grid-cols-[8.5rem_minmax(0,1fr)]",
        className,
      )}
      {...props}
    >
      {named ? (
        <h2 id={`${id}-title`} className="pt-px text-label font-semibold text-fg-3">
          {title}
        </h2>
      ) : null}
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  );
});
FormSection.displayName = "FormSection";

/* ------------------------------------------------------------------------------------------------ */
/* FormRow                                                                                           */
/* ------------------------------------------------------------------------------------------------ */

export interface FormRowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Fields per row at the widest; one column on a phone. 4 is the record layout (two across from `sm`). */
  columns?: 1 | 2 | 3 | 4;
}

const rowColumns: Record<NonNullable<FormRowProps["columns"]>, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

export const FormRow = React.forwardRef<HTMLDivElement, FormRowProps>(({ className, columns = 1, ...props }, ref) => (
  <div ref={ref} data-columns={columns} className={cn("grid gap-4", rowColumns[columns], className)} {...props} />
));
FormRow.displayName = "FormRow";

/* ------------------------------------------------------------------------------------------------ */
/* FormActions                                                                                       */
/* ------------------------------------------------------------------------------------------------ */

export interface FormActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The primary button's text. Names the action: "Create order", not "OK". */
  submitLabel: React.ReactNode;
  /** Renders a Cancel button (white, outlined) before the primary. */
  onCancel?: () => void;
  cancelLabel?: React.ReactNode;
  /** Red primary for a submit that cannot be undone. */
  destructive?: boolean;
  /** At the left: the order total, a note. */
  extra?: React.ReactNode;
  /**
   * The required fields still empty, listed beside the primary as "Still needed: Customer · Ship by". The
   * primary waits until the list is empty.
   */
  stillNeeded?: React.ReactNode[];
  /** The white card floating at the bottom of the page (or pop-up) while it scrolls: where Save sits on a long form. */
  sticky?: boolean;
  /** Floor screens: 56px buttons, 16px words. */
  size?: "default" | "floor";
  /** Overrides the Form's busy state. */
  loading?: boolean;
  /** Disables the primary (e.g. form invalid). */
  disabled?: boolean;
  /** Set when the primary is not a submit button. */
  onSubmit?: () => void;
}

/**
 * Cancel then one primary, at the right, with "Still needed: …" beside them. `sticky` floats them in a white
 * card at the bottom. Reads the enclosing `Form`'s busy flag.
 */
export const FormActions = React.forwardRef<HTMLDivElement, FormActionsProps>(
  (
    {
      className,
      submitLabel,
      onCancel,
      cancelLabel,
      destructive = false,
      extra,
      stillNeeded,
      sticky = false,
      size = "default",
      loading,
      disabled,
      onSubmit,
      children,
      ...props
    },
    ref,
  ) => {
    const labels = useKitLabels();
    const busy = useFormBusy();
    const isBusy = loading ?? busy;
    const missing = stillNeeded?.length ?? 0;
    const buttonSize = size === "floor" ? "floor" : "md";
    return (
      <div
        ref={ref}
        data-sticky={sticky || undefined}
        className={cn(
          "flex flex-wrap items-center justify-end gap-x-3 gap-y-2",
          sticky && "sticky bottom-4 z-sticky justify-between rounded-lg border border-line bg-surface-card px-4 py-3 shadow-ls-2",
          className,
        )}
        {...props}
      >
        {extra != null ? <div className="mr-auto flex min-w-0 items-center gap-2">{extra}</div> : null}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          {missing > 0 ? <StillNeeded items={stillNeeded!} className="max-w-xl text-right" /> : null}
          {children}
          {onCancel ? (
            <Button type="button" variant="outline" size={buttonSize} onClick={onCancel} disabled={isBusy}>
              {cancelLabel ?? labels.cancel}
            </Button>
          ) : null}
          <Button
            type={onSubmit ? "button" : "submit"}
            variant={destructive ? "danger" : "primary"}
            size={buttonSize}
            loading={isBusy}
            disabled={disabled || missing > 0}
            onClick={onSubmit}
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    );
  },
);
FormActions.displayName = "FormActions";
