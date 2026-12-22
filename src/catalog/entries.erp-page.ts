import type { KitEntry } from "./types";
import { headingEntry } from "../patterns/heading/heading.entry";
import { foldSectionEntry } from "../patterns/fold-section/fold-section.entry";
import { showMoreEntry } from "../patterns/show-more/show-more.entry";
import { splitPaneEntry } from "../patterns/split-pane/split-pane.entry";

/** ERP picks (Dec 20): catalog entries for new page pieces, in manifest order. */
export const entries: KitEntry[] = [headingEntry, foldSectionEntry, showMoreEntry, splitPaneEntry];
