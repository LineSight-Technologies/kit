"use client";

import { Upload } from "lucide-react";
import { forwardRef, useImperativeHandle, useRef, type ChangeEvent, type ReactNode } from "react";
import { Button, type ButtonProps } from "../button/button";
import { useKitLabels } from "../../lib/labels";

export interface FileButtonProps extends Omit<ButtonProps, "onClick" | "type" | "asChild" | "onChange"> {
  /** Called with the picked files (never empty). The same file can be picked again right after. */
  onFiles: (files: File[]) => void;
  /** File types the picker offers, e.g. "application/pdf,image/*". */
  accept?: string;
  multiple?: boolean;
  /** On a phone or tablet, open the camera straight away ("environment" = the back camera). */
  capture?: "user" | "environment";
  /** Submits with a plain form. */
  name?: string;
  children?: ReactNode;
}

/**
 * "Upload a file" (ERP picks, Dec 20): the white button that opens the computer's file picker, beside
 * the black "Scan paperwork" button on Receiving, new PO, toll receive and shipments. The scan button
 * itself drives the desk scanner, so it lives in the ERP; this is the part every app shares.
 */
export const FileButton = forwardRef<HTMLButtonElement, FileButtonProps>(
  (
    {
      onFiles,
      accept,
      multiple = false,
      capture,
      name,
      variant = "outline",
      size = "sm",
      leadingIcon = <Upload />,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const labels = useKitLabels();
    const input = useRef<HTMLInputElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    useImperativeHandle(ref, () => button.current as HTMLButtonElement);

    const onChange = (e: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (files.length) onFiles(files);
      e.target.value = ""; // the same file can be picked again
    };

    return (
      <>
        <Button
          ref={button}
          type="button"
          variant={variant}
          size={size}
          leadingIcon={leadingIcon}
          disabled={disabled}
          onClick={() => input.current?.click()}
          {...props}
        >
          {children ?? labels.uploadFile}
        </Button>
        <input
          ref={input}
          type="file"
          tabIndex={-1}
          aria-hidden="true"
          hidden
          accept={accept}
          multiple={multiple}
          capture={capture}
          name={name}
          disabled={disabled}
          onChange={onChange}
        />
      </>
    );
  },
);
FileButton.displayName = "FileButton";
