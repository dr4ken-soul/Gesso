import type { Verdict } from "./types.js";

export const EXIT_USAGE = 64;

const VERDICT_EXIT: Record<Verdict, number> = {
  READY: 0,
  "READY WITH WARNINGS": 0,
  "ALREADY READY": 0,
  "NOT READY": 1,
  "UNSUPPORTED HOST": 1,
  INCOMPLETE: 2,
  PARTIAL: 3,
};

export function exitCodeFor(verdict: Verdict): number {
  return VERDICT_EXIT[verdict];
}
