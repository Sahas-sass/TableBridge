import { distanceKm, etaMinutes } from '../geo';
import type { Donor, Listing, MatchReason, Volunteer, VolunteerMatch } from '../types';
import { MAX_VOLUNTEER_RADIUS_KM, VEHICLE_CAPACITY, VOLUNTEER_WEIGHTS } from './rules';

export function fitsVehicle(v: Volunteer, l: Pick<Listing, 'weightKg' | 'containers'>, squadSize = 1): boolean {
  const cap = VEHICLE_CAPACITY[v.vehicle];
  return l.weightKg <= cap.maxKg * squadSize && l.containers <= cap.maxContainers * squadSize;
}

export function scoreVolunteer(v: Volunteer, listing: Listing, donor: Donor): VolunteerMatch {
  const km = distanceKm(v.location, donor.location);
  const eta = etaMinutes(km);
  const fits = fitsVehicle(v, listing);
  const cap = VEHICLE_CAPACITY[v.vehicle];
  const reasons: MatchReason[] = [];

  const proximity = Math.max(0, 1 - km / MAX_VOLUNTEER_RADIUS_KM);
  reasons.push({ label: `${km.toFixed(1)} km away · ~${eta} min`, positive: proximity > 0.5 });

  // Capacity: full marks if it fits; if it doesn't fit alone, a squad could still carry it.
  const capacityFit = fits ? 1 : fitsVehicle(v, listing, 2) ? 0.4 : 0;
  reasons.push({
    label: fits
      ? `${listing.containers} trays (${listing.weightKg} kg) fit a ${v.vehicle} (max ${cap.maxKg} kg)`
      : capacityFit > 0
        ? `Too heavy for one ${v.vehicle}: needs a squad partner`
        : `Too heavy for a ${v.vehicle}`,
    positive: fits,
  });

  reasons.push({ label: `${Math.round(v.reliability * 100)}% missions completed`, positive: v.reliability >= 0.8 });

  const squadBonus = v.squadId ? 1 : 0;
  if (v.squadId) reasons.push({ label: 'In an active squad (safer at night)', positive: true });

  const raw =
    VOLUNTEER_WEIGHTS.proximity * proximity +
    VOLUNTEER_WEIGHTS.capacityFit * capacityFit +
    VOLUNTEER_WEIGHTS.reliability * v.reliability +
    VOLUNTEER_WEIGHTS.squadBonus * squadBonus;

  return { volunteer: v, score: Math.round(raw * 100), distanceKm: km, etaMin: eta, fitsVehicle: fits, reasons };
}

/** Ranked eligible volunteers (available, within radius, can carry alone or with squad). */
export function rankVolunteers(volunteers: Volunteer[], listing: Listing, donor: Donor): VolunteerMatch[] {
  return volunteers
    .filter((v) => v.available)
    .map((v) => scoreVolunteer(v, listing, donor))
    .filter((m) => m.distanceKm <= MAX_VOLUNTEER_RADIUS_KM && m.score > 0 && fitsVehicle(m.volunteer, listing, 2))
    .sort((a, b) => b.score - a.score);
}
