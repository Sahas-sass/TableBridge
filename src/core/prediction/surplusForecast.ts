// SIMULATED surplus forecast. Rule-based placeholder for "Banquet Surplus Prediction".
// A real version would need hotel booking data shared under agreement.

export interface EventBooking {
  donorId: string;
  date: string; // ISO date
  type: 'wedding' | 'corporate' | 'other';
  guests: number;
}

/** Assumed surplus portions as a share of guests, by event type (prototype assumption). */
const SURPLUS_RATE = { wedding: 0.15, corporate: 0.1, other: 0.08 } as const;

export function forecastPortions(b: EventBooking): number {
  return Math.round(b.guests * SURPLUS_RATE[b.type]);
}

export function forecastLevel(portions: number): 'low' | 'medium' | 'high' {
  if (portions >= 60) return 'high';
  if (portions >= 25) return 'medium';
  return 'low';
}
