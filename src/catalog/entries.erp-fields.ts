import type { KitEntry } from "./types";
import { segmentedEntry } from "../primitives/segmented/segmented.entry";
import { stepperEntry } from "../primitives/stepper/stepper.entry";
import { sliderEntry } from "../primitives/slider/slider.entry";
import { inlineEditEntry } from "../primitives/inline-edit/inline-edit.entry";
import { fileButtonEntry } from "../primitives/file-button/file-button.entry";
import { dictationButtonEntry } from "../primitives/dictation-button/dictation-button.entry";

/** ERP picks (Dec 20): catalog entries for new fields pieces, in manifest order. */
export const entries: KitEntry[] = [
  segmentedEntry,
  stepperEntry,
  sliderEntry,
  inlineEditEntry,
  fileButtonEntry,
  dictationButtonEntry,
];
