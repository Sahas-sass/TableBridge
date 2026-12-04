// Food safety is DETERMINISTIC. No AI / scoring is ever used here.
// Thresholds are prototype assumptions and must be reviewed against
// local food-safety guidance before any real rollout.

import type { ListingInput } from '../types';

export const SAFETY_RULES = {
  /** Max hours from cooking until it must be delivered (R1: 2-4h window). */
  maxHoursFromCooking: 4,
  /** Minimum hours left at listing time for a pickup to be realistic. */
  minHoursRemainingToList: 1,
  /** Hot-holding threshold, °C (assumption: common hot-holding guidance of 60°C+). */
  minHotHoldingTempC: 60,
  /** Chilled threshold, °C (assumption: common chilled guidance of 5°C or below). */
  maxChilledTempC: 5,
} as const;

export interface SafetyResult {
  ok: boolean;
  issues: string[];
  /** ISO timestamp after which the food must not be delivered */
  safeUntil: string;
  minutesRemaining: number;
}

/** What the person at the handover sees on the trays right now. */
export interface HandoverReading {
  tempC: number;
  sealed: boolean;
}

const tempIsSafe = (t: number) => t >= SAFETY_RULES.minHotHoldingTempC || t <= SAFETY_RULES.maxChilledTempC;

/** Re-check at pickup and delivery. `travelMin` = time still needed to reach the recipient. Empty = safe. */
export function checkHandover(
  food: Pick<ListingInput, 'cookedAt'>,
  reading: HandoverReading,
  now: Date = new Date(),
  travelMin = 0,
): string[] {
  const issues: string[] = [];
  const minutesLeft = SAFETY_RULES.maxHoursFromCooking * 60 - (now.getTime() - new Date(food.cookedAt).getTime()) / 60_000;
  if (minutesLeft <= 0) {
    issues.push(`Food is past the ${SAFETY_RULES.maxHoursFromCooking}-hour safety window.`);
  } else if (minutesLeft < travelMin) {
    issues.push('Not enough safe time left to reach the recipient.');
  }
  if (!tempIsSafe(reading.tempC)) {
    issues.push(
      `Temperature ${reading.tempC}°C is in the unsafe zone (${SAFETY_RULES.maxChilledTempC}–${SAFETY_RULES.minHotHoldingTempC}°C).`,
    );
  }
  if (!reading.sealed) issues.push('Trays are not sealed.');
  return issues;
}

export function checkFoodSafety(input: ListingInput, now: Date = new Date()): SafetyResult {
  const issues: string[] = [];
  const cooked = new Date(input.cookedAt);
  const safeUntil = new Date(cooked.getTime() + SAFETY_RULES.maxHoursFromCooking * 3600_000);
  const minutesRemaining = Math.floor((safeUntil.getTime() - now.getTime()) / 60_000);

  if (cooked.getTime() > now.getTime()) {
    issues.push('Cooked time is in the future.');
  }
  if (minutesRemaining <= 0) {
    issues.push(`Food is past the ${SAFETY_RULES.maxHoursFromCooking}-hour safety window.`);
  } else if (minutesRemaining < SAFETY_RULES.minHoursRemainingToList * 60) {
    issues.push('Less than 1 hour of safe time left: not enough for pickup and delivery.');
  }

  const t = input.holdingTempC;
  if (!tempIsSafe(t)) {
    issues.push(
      `Holding temperature ${t}°C is in the unsafe zone (${SAFETY_RULES.maxChilledTempC}–${SAFETY_RULES.minHotHoldingTempC}°C).`,
    );
  }
  if (!input.sealed) {
    issues.push('Trays must be sealed/covered before handover.');
  }
  if (input.portions <= 0 || input.containers <= 0 || input.weightKg <= 0) {
    issues.push('Portions, containers and weight must all be above zero.');
  }

  return { ok: issues.length === 0, issues, safeUntil: safeUntil.toISOString(), minutesRemaining };
}
