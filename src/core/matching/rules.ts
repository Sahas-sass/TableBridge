// SIMULATED "AI" matching: a transparent weighted-rules scorer.
// Documented here so the report can state exactly how it works.

import type { VehicleType } from '../types';

/** Capacity assumptions per vehicle (prototype values, not measured). */
export const VEHICLE_CAPACITY: Record<VehicleType, { maxKg: number; maxContainers: number }> = {
  motorbike: { maxKg: 15, maxContainers: 4 },
  tuktuk: { maxKg: 60, maxContainers: 12 },
  car: { maxKg: 80, maxContainers: 16 },
  van: { maxKg: 300, maxContainers: 60 },
};

/** Volunteer score weights (sum = 1). */
export const VOLUNTEER_WEIGHTS = {
  proximity: 0.45,
  capacityFit: 0.25,
  reliability: 0.2,
  squadBonus: 0.1,
} as const;

/** Volunteers further than this are not pinged. */
export const MAX_VOLUNTEER_RADIUS_KM = 8;

/** Wider search used when nobody nearby accepts in time. */
export const ESCALATED_RADIUS_KM = 15;

/** Recipient score weights (sum = 1). */
export const RECIPIENT_WEIGHTS = {
  proximity: 0.4,
  portionFit: 0.4,
  dietaryFit: 0.2,
} as const;

export const MAX_RECIPIENT_RADIUS_KM = 12;
