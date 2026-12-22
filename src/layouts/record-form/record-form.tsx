"use client";

import type { ReactNode } from "react";
import { Form, type FormProps } from "../../patterns/form/form";
import { RecordPage, type RecordPageProps } from "../record-page";

export interface RecordFormProps extends RecordPageProps {
  /** Supply a submit handler for a kit Form. Omit when the caller owns submission or several forms. */
  form?: Omit<FormProps, "children">;
  /** Optional line editor. Its keys, totals and validation stay with the caller. */
  lines?: ReactNode;
  /** Place failed-save feedback beside the action, outside any tab that can be hidden. */
  feedback?: ReactNode;
  /** FormActions or the existing editor footer. */
  actions?: ReactNode;
}

/** One submission boundary. Overlays stay outside the form so their own buttons cannot submit it. */
export function RecordForm({ children, form, lines, feedback, actions, ...page }: RecordFormProps) {
  const fields = (
    <>
      {children}
      {lines}
      {feedback}
      {actions}
    </>
  );
  return (
    <RecordPage data-record-form="" width="record" {...page}>
      {form ? <Form {...form}>{fields}</Form> : fields}
    </RecordPage>
  );
}
