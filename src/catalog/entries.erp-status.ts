import type { KitEntry } from "./types";
import { statusWordsEntry } from "../primitives/status-words/status-words.entry";
import { tagEntry } from "../primitives/tag/tag.entry";
import { countEntry } from "../primitives/count/count.entry";
import { stepNumberEntry } from "../primitives/step-number/step-number.entry";
import { lockedEntry } from "../primitives/locked/locked.entry";
import { suggestedValueEntry } from "../primitives/suggested-value/suggested-value.entry";

/** ERP picks (Dec 20): catalog entries for new status pieces, in manifest order. */
export const entries: KitEntry[] = [statusWordsEntry, tagEntry, countEntry, stepNumberEntry, lockedEntry, suggestedValueEntry];
