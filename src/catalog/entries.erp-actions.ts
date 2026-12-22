import type { KitEntry } from "./types";
import { linkEntry } from "../primitives/link/link.entry";
import { copyButtonEntry } from "../primitives/copy-button/copy-button.entry";
import { noticeEntry } from "../primitives/notice/notice.entry";
import { recordDialogEntry } from "../patterns/record-dialog/record-dialog.entry";

/** ERP picks (Dec 20): catalog entries for new actions pieces, in manifest order. */
export const entries: KitEntry[] = [linkEntry, copyButtonEntry, noticeEntry, recordDialogEntry];
