import type { KitEntry } from "./types";
import { passwordInputEntry } from "../primitives/password-input/password-input.entry";
import { dayStepperEntry } from "../primitives/day-stepper/day-stepper.entry";
import { recordChainEntry } from "../patterns/record-chain/record-chain.entry";
import { foldRowEntry } from "../patterns/fold-row/fold-row.entry";

/** Pieces the ERP page sweep built outside the kit (Dec 21): catalog entries, in manifest order. */
export const entries: KitEntry[] = [passwordInputEntry, dayStepperEntry, recordChainEntry, foldRowEntry];
