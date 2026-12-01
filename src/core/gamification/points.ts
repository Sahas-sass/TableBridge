// Points reward VERIFIED, SAFE behaviour only.
// Never reward speed (risk of unsafe riding) or volume of food (risk of unsafe sharing).

export const POINTS = {
  verifiedPickupScan: 20, // QR scan at hotel
  verifiedDropoffScan: 30, // QR scan at shelter (dual-scan = mission counts)
  squadMultiplier: 2, // both squad members get 2x on a completed squad mission
  safetyCheckIn: 5, // mid-route check-in at night
} as const;

export interface MissionOutcome {
  pickupVerified: boolean;
  dropoffVerified: boolean;
  squad: boolean;
  safetyCheckIns: number;
}

export function missionXp(o: MissionOutcome): number {
  // No drop-off scan = mission not complete = no XP (prevents farming check-ins).
  if (!o.pickupVerified || !o.dropoffVerified) return 0;
  const base = POINTS.verifiedPickupScan + POINTS.verifiedDropoffScan + o.safetyCheckIns * POINTS.safetyCheckIn;
  return o.squad ? base * POINTS.squadMultiplier : base;
}

/** Verified volunteer hours: assumption of fixed 1.0h per completed mission (avoids rewarding slowness). */
export const HOURS_PER_MISSION = 1;
