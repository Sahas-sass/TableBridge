import { distanceKm, etaMinutes } from '../geo';
import type { Donor, Listing, MatchReason, Volunteer, VolunteerMatch } from '../types';
import { ESCALATED_RADIUS_KM, MAX_VOLUNTEER_RADIUS_KM, VEHICLE_CAPACITY, VOLUNTEER_WEIGHTS } from './rules';

type Load = Pick<Listing, 'weightKg' | 'containers'>;

export function fitsVehicle(v: Pick<Volunteer, 'vehicle'>, l: Load, squadSize = 1): boolean {
  return teamCanCarry(Array(squadSize).fill(v), l);
}

/** Trays cannot be split, so each rider takes whole trays within their own limit. An empty team carries nothing. */
export function teamCanCarry(team: Pick<Volunteer, 'vehicle'>[], l: Load): boolean {
  const kgPerTray = l.weightKg / l.containers;
  const trays = team.reduce((sum, v) => {
    const cap = VEHICLE_CAPACITY[v.vehicle];
    return sum + Math.min(cap.maxContainers, Math.floor(cap.maxKg / kgPerTray + 1e-9));
  }, 0);
  return trays >= l.containers;
}

export function scoreVolunteer(v: Volunteer, listing: Listing, donor: Donor): VolunteerMatch {
  const km = distanceKm(v.location, donor.location);
  const eta = etaMinutes(km);
  const fits = fitsVehicle(v, listing);
  const cap = VEHICLE_CAPACITY[v.vehicle];
  const reasons: MatchReason[] = [];

  const proximity = Math.max(0, 1 - km / MAX_VOLUNTEER_RADIUS_KM);
  reasons.push({ label: `${km.toFixed(1)} km away, about ${eta} min`, positive: proximity > 0.5 });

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
export function rankVolunteers(
  volunteers: Volunteer[],
  listing: Listing,
  donor: Donor,
  radiusKm: number = MAX_VOLUNTEER_RADIUS_KM,
): VolunteerMatch[] {
  return volunteers
    .filter((v) => v.available)
    .map((v) => scoreVolunteer(v, listing, donor))
    .filter((m) => m.distanceKm <= radiusKm && m.score > 0 && fitsVehicle(m.volunteer, listing, 2))
    .sort((a, b) => b.score - a.score);
}

/** New people reached by the wider search, who can carry the load alone. */
export function escalationCandidates(volunteers: Volunteer[], listing: Listing, donor: Donor): VolunteerMatch[] {
  return rankVolunteers(volunteers, listing, donor, ESCALATED_RADIUS_KM).filter(
    (m) => m.distanceKm > MAX_VOLUNTEER_RADIUS_KM && m.fitsVehicle,
  );
}
