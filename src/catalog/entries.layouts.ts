import type { KitEntry } from "./types";
import { optionReviewEntry } from "../layouts/option-review/option-review.entry";
import { documentReviewEntry } from "../layouts/document-review/document-review.entry";
import { planReviewEntry } from "../layouts/plan-review/plan-review.entry";
import { relatedDecisionsEntry } from "../layouts/related-decisions/related-decisions.entry";

export const entries: KitEntry[] = [optionReviewEntry, documentReviewEntry, planReviewEntry, relatedDecisionsEntry];
