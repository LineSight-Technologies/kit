"use client";

import * as React from "react";
import { Check, Copy, Pencil } from "lucide-react";
import { cn } from "../../lib/cn";
import { formatDateTime, formatRelative, toDate, type DateInput } from "../../lib/date";
import { EMPTY } from "../../lib/format";
import { toneDot, type Tone } from "../../lib/tone";
import { Avatar } from "../../primitives/avatar/avatar";
import { Button } from "../../primitives/button/button";
import { EmptyValue } from "../../primitives/empty-value/empty-value";
import { StillNeeded } from "../../primitives/field/field";
import { IconButton } from "../../primitives/icon-button/icon-button";
import { Skeleton } from "../../primitives/skeleton/skeleton";
import { Tooltip } from "../../primitives/tooltip/tooltip";
import { EmptyState } from "../empty-state/empty-state";
import { useKitLabels } from "../../lib/labels";

/* ------------------------------------------------------------------------------------------------ */
/* DetailPanel                                                                                       */
/* ------------------------------------------------------------------------------------------------ */

export type DetailPanelProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * The record body: one column of cards. The first is `RecordFields` (the record's fields in named groups),
 * then the other cards, then History. One name for it everywhere.
 */
export const DetailPanel = React.forwardRef<HTMLDivElement, DetailPanelProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col gap-4", className)} {...props} />
));
DetailPanel.displayName = "DetailPanel";

/* ------------------------------------------------------------------------------------------------ */
/* PropertyList / Property                                                                           */
/* ------------------------------------------------------------------------------------------------ */

export interface PropertyItem {
  label: string;
  value: React.ReactNode;
  /** Columns of the row it takes: 2 for long text and addresses, 4 for a full row (notes). */
  span?: 1 | 2 | 4;
  /** Hover shows a copy control. Copies `copyValue` or the value when it is text. */
  copyable?: boolean;
  copyValue?: string;
}

export interface PropertyListProps extends React.HTMLAttributes<HTMLDListElement> {
  /** Facts in order. Alternatively pass `Property` children. */
  items?: PropertyItem[];
  /**
   * Pairs across at the widest breakpoint. 4 on a record page (the sales order layout), 2 in a pop-up or a
   * narrow card. Two across on a phone from 2 up.
   */
  columns?: 1 | 2 | 3 | 4;
  /** Tighter rows for pop-ups and narrow cards. */
  size?: "default" | "compact";
}

const columnClasses: Record<NonNullable<PropertyListProps["columns"]>, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
};

const PropertyColumnsContext = React.createContext<NonNullable<PropertyListProps["columns"]>>(2);

export const PropertyList = React.forwardRef<HTMLDListElement, PropertyListProps>(
  ({ className, items, columns = 2, size = "default", children, ...props }, ref) => (
    <PropertyColumnsContext.Provider value={columns}>
      <dl
        ref={ref}
        data-columns={columns}
        className={cn("grid", size === "compact" ? "gap-x-6 gap-y-4" : "gap-x-8 gap-y-5", columnClasses[columns], className)}
        {...props}
      >
        {items?.map((item, i) => (
          <Property key={`${item.label}-${i}`} {...item} />
        ))}
        {children}
      </dl>
    </PropertyColumnsContext.Provider>
  ),
);
PropertyList.displayName = "PropertyList";

export interface PropertyProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children">, PropertyItem {}

function isEmptyValue(value: React.ReactNode): boolean {
  return value === null || value === undefined || value === "" || value === false || value === EMPTY;
}

function spanClassName(span: 1 | 2 | 4, columns: NonNullable<PropertyListProps["columns"]>): string | undefined {
  if (span === 1 || columns === 1) return undefined;
  if (span === 2) return "col-span-2";
  return columns === 4 ? "col-span-2 lg:col-span-4" : columns === 3 ? "col-span-2 lg:col-span-3" : "col-span-2";
}

/** One fact: a 13px gray label over its 14px value. An empty value draws the gray dash. */
export const Property = React.forwardRef<HTMLDivElement, PropertyProps>(
  ({ className, label, value, span = 1, copyable = false, copyValue, ...props }, ref) => {
    const labels = useKitLabels();
    const columns = React.useContext(PropertyColumnsContext);
    const [copied, setCopied] = React.useState(false);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    React.useEffect(() => () => clearTimeout(timer.current), []);

    const text = copyValue ?? (typeof value === "string" || typeof value === "number" ? String(value) : undefined);
    const empty = isEmptyValue(value);
    const canCopy = copyable && !!text && !empty;

    const copy = async () => {
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1500);
      } catch {
        // Clipboard unavailable (insecure context): nothing to show, the value is still visible.
      }
    };

    return (
      <div ref={ref} className={cn("group/property min-w-0", spanClassName(span, columns), className)} {...props}>
        <dt className="text-label text-fg-3">{label}</dt>
        <dd className="mt-1 flex min-h-5 items-center gap-1 text-sm font-medium text-fg">
          {empty ? <EmptyValue /> : <span className="min-w-0 break-words">{value}</span>}
          {canCopy ? (
            <IconButton
              label={copied ? labels.copied : typeof label === "string" ? labels.copyNamed(label) : labels.copy}
              size="sm"
              className={cn(
                "size-6 shrink-0 text-fg-3 opacity-0 transition-opacity duration-150 group-hover/property:opacity-100 focus-visible:opacity-100",
                copied && "opacity-100 text-success",
              )}
              onClick={copy}
            >
              {copied ? <Check /> : <Copy />}
            </IconButton>
          ) : null}
        </dd>
      </div>
    );
  },
);
Property.displayName = "Property";

/* ------------------------------------------------------------------------------------------------ */
/* PropertyGroup: a named group of a record's fields (the sales order layout)                        */
/* ------------------------------------------------------------------------------------------------ */

const RecordEditingContext = React.createContext(false);

/** True inside a `RecordFields` that is being edited. Groups lay their fields out as a form then. */
export function useRecordEditing(): boolean {
  return React.useContext(RecordEditingContext);
}

export interface PropertyGroupProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The group's name, at the left: "Customer", "Shipping", "Terms". */
  title: React.ReactNode;
  /** Facts in order. Alternatively pass `Property` children (or, while editing, `Field`s). */
  items?: PropertyItem[];
  /** Pairs across at the widest breakpoint. Defaults to 4. */
  columns?: 2 | 3 | 4;
  /** Lay the children out as boxes to type in (four across), where the facts were. Defaults to the surrounding `RecordFields`. */
  editing?: boolean;
}

const editColumnClasses: Record<NonNullable<PropertyGroupProps["columns"]>, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

/**
 * One row of a record page: the group's name in a 136px column at the left (13px gray semibold), its fields
 * four across at the right. Groups are separated by the beige hairline; the first has none.
 */
export const PropertyGroup = React.forwardRef<HTMLElement, PropertyGroupProps>(
  ({ title, items, columns = 4, editing: editingProp, className, children, ...props }, ref) => {
    const inherited = useRecordEditing();
    const editing = editingProp ?? inherited;
    const id = React.useId();
    return (
      <section
        ref={ref}
        aria-labelledby={`${id}-title`}
        data-editing={editing || undefined}
        className={cn(
          "grid grid-cols-1 gap-x-6 gap-y-2 border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[8.5rem_minmax(0,1fr)]",
          className,
        )}
        {...props}
      >
        <h3 id={`${id}-title`} className="pt-px text-label font-semibold text-fg-3">
          {title}
        </h3>
        {editing ? (
          <div className={cn("grid grid-cols-1 gap-4", editColumnClasses[columns])}>{children}</div>
        ) : (
          <PropertyList columns={columns} items={items}>
            {children}
          </PropertyList>
        )}
      </section>
    );
  },
);
PropertyGroup.displayName = "PropertyGroup";

/* ------------------------------------------------------------------------------------------------ */
/* RecordFields: the first white card of a record page, edited in place                             */
/* ------------------------------------------------------------------------------------------------ */

export interface RecordFieldsProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The card's heading: "Order details". */
  title: React.ReactNode;
  /** The groups turn into boxes to type in, where they are. */
  editing?: boolean;
  /** Shows the Edit button (when not editing). Leave out when the person cannot edit. */
  onEdit?: () => void;
  /** Names the edit: "Edit order". */
  editLabel?: React.ReactNode;
  onCancel?: () => void;
  onSave?: () => void;
  saveLabel?: React.ReactNode;
  /** Saving: the buttons are disabled and Save says `savingLabel`. */
  saving?: boolean;
  savingLabel?: React.ReactNode;
  /** The required fields still empty. Listed beside Save as "Still needed: …"; Save waits until it is empty. */
  stillNeeded?: React.ReactNode[];
  /** Other buttons at the heading while not editing. */
  actions?: React.ReactNode;
  /** `PropertyGroup`s. */
  children: React.ReactNode;
}

/**
 * The sales order layout: one white card holding the record's fields in named groups. Edit turns the groups
 * into boxes where they are; "Still needed", Cancel and Save sit at the card's heading.
 */
export const RecordFields = React.forwardRef<HTMLElement, RecordFieldsProps>(
  (
    {
      title,
      editing = false,
      onEdit,
      editLabel: editLabelProp,
      onCancel,
      onSave,
      saveLabel: saveLabelProp,
      saving = false,
      savingLabel: savingLabelProp,
      stillNeeded,
      actions,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const labels = useKitLabels();
    const editLabel = editLabelProp ?? labels.edit;
    const saveLabel = saveLabelProp ?? labels.saveChanges;
    const savingLabel = savingLabelProp ?? labels.saving;
    const id = React.useId();
    const missing = stillNeeded?.length ?? 0;
    return (
      <section
        ref={ref}
        aria-labelledby={`${id}-title`}
        data-editing={editing || undefined}
        className={cn("flex flex-col gap-3 rounded-lg border border-line bg-surface-card px-6 pb-6 pt-5 shadow-ls-1", className)}
        {...props}
      >
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 id={`${id}-title`} className="font-display text-lg font-semibold text-fg">
            {title}
          </h2>
          {editing ? (
            <div className="flex flex-wrap items-center gap-2">
              {missing > 0 ? <StillNeeded items={stillNeeded!} className="max-w-xl text-right" /> : null}
              {onCancel ? (
                <Button variant="outline" size="sm" onClick={onCancel} disabled={saving}>
                  {labels.cancel}
                </Button>
              ) : null}
              {onSave ? (
                <Button size="sm" onClick={onSave} disabled={saving || missing > 0} aria-busy={saving || undefined}>
                  {saving ? savingLabel : saveLabel}
                </Button>
              ) : null}
            </div>
          ) : actions || onEdit ? (
            <div className="flex flex-wrap items-center gap-2">
              {actions}
              {onEdit ? (
                <Button variant="outline" size="sm" leadingIcon={<Pencil />} onClick={onEdit} data-action="edit-record">
                  {editLabel}
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
        <RecordEditingContext.Provider value={editing}>
          <div>{children}</div>
        </RecordEditingContext.Provider>
      </section>
    );
  },
);
RecordFields.displayName = "RecordFields";

/* ------------------------------------------------------------------------------------------------ */
/* Timeline / TimelineItem                                                                           */
/* ------------------------------------------------------------------------------------------------ */

export interface TimelineActor {
  name: string;
  src?: string;
}

export interface TimelineEntry {
  id: string;
  at: DateInput;
  title: React.ReactNode;
  body?: React.ReactNode;
  tone?: Tone;
  /** A lucide icon in place of the tone dot. */
  icon?: React.ReactNode;
  /** Shows an Avatar in place of the dot. */
  actor?: TimelineActor;
}

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  items?: TimelineEntry[];
  /** Newest first by default. */
  order?: "desc" | "asc";
  /** Shows three placeholder entries. */
  loading?: boolean;
  /** Shown when there are no items. Defaults to a small EmptyState. */
  empty?: React.ReactNode;
  /** Reference time for the relative labels; defaults to now. */
  now?: DateInput;
}

const TimelineContext = React.createContext<{ now?: DateInput }>({});

/** What happened to a record, newest first. A hairline joins tone dots or actor avatars. */
export const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(
  ({ className, items, order = "desc", loading = false, empty, now, children, ...props }, ref) => {
    const labels = useKitLabels();
    const sorted = React.useMemo(() => {
      if (!items) return [];
      const dir = order === "desc" ? -1 : 1;
      return [...items].sort((a, b) => dir * (toDate(a.at).getTime() - toDate(b.at).getTime()));
    }, [items, order]);
    const ctx = React.useMemo(() => ({ now }), [now]);

    const hasChildren = React.Children.count(children) > 0;
    const isEmpty = !loading && !hasChildren && sorted.length === 0;

    if (isEmpty) {
      return <div className={className}>{empty ?? <EmptyState title={labels.noActivity} size="inline" />}</div>;
    }

    return (
      <TimelineContext.Provider value={ctx}>
        <ol
          ref={ref}
          aria-busy={loading || undefined}
          data-order={order}
          className={cn("relative flex flex-col gap-5", className)}
          {...props}
        >
          <span aria-hidden="true" className="absolute bottom-3 left-[11.5px] top-3 w-px bg-line" />
          {loading
            ? Array.from({ length: 3 }, (_, i) => (
                <li key={i} aria-hidden="true" className="relative flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center bg-surface-card">
                    <Skeleton className="size-2.5 rounded-full" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-1">
                    <Skeleton className="h-3.5 w-2/3" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                </li>
              ))
            : sorted.map((item) => <TimelineItem key={item.id} {...item} />)}
          {children}
        </ol>
      </TimelineContext.Provider>
    );
  },
);
Timeline.displayName = "Timeline";

export interface TimelineItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "title" | "id">, TimelineEntry {}

export const TimelineItem = React.forwardRef<HTMLLIElement, TimelineItemProps>(
  ({ className, id, at, title, body, tone = "neutral", icon, actor, ...props }, ref) => {
    const { now } = React.useContext(TimelineContext);
    const date = toDate(at);
    const absolute = formatDateTime(date);
    const relative = formatRelative(date, now);

    return (
      <li ref={ref} data-id={id} data-tone={tone} className={cn("relative flex gap-3", className)} {...props}>
        <span className="flex size-6 shrink-0 items-center justify-center bg-surface-card">
          {actor ? (
            <Avatar name={actor.name} src={actor.src} size="sm" />
          ) : icon ? (
            <span className="flex size-6 items-center justify-center rounded-full bg-surface-3 text-fg-2 [&_svg]:size-3.5">{icon}</span>
          ) : (
            <span aria-hidden="true" className={cn("size-2.5 rounded-full", toneDot[tone])} />
          )}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 text-sm leading-5 text-fg">{title}</span>
            {absolute ? (
              <Tooltip content={absolute}>
                <time dateTime={date.toISOString()} className="shrink-0 text-xs leading-5 text-fg-3 tabular-nums">
                  {relative}
                </time>
              </Tooltip>
            ) : null}
          </div>
          {body ? <div className="text-sm leading-5 text-fg-2">{body}</div> : null}
        </div>
      </li>
    );
  },
);
TimelineItem.displayName = "TimelineItem";
