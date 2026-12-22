import type { KitEntry } from "./types";
import { recordListEntry } from "../layouts/record-list/record-list.entry";
import { recordDetailEntry } from "../layouts/record-detail/record-detail.entry";
import { recordFormEntry } from "../layouts/record-form/record-form.entry";
import { optionReviewEntry } from "../layouts/option-review/option-review.entry";
import { documentReviewEntry } from "../layouts/document-review/document-review.entry";
import { planReviewEntry } from "../layouts/plan-review/plan-review.entry";
import { relatedDecisionsEntry } from "../layouts/related-decisions/related-decisions.entry";

export const entries: KitEntry[] = [optionReviewEntry, documentReviewEntry, planReviewEntry, relatedDecisionsEntry, recordListEntry, recordDetailEntry, recordFormEntry];
