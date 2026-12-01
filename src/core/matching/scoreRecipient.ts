import { distanceKm } from '../geo';
import type { Donor, Listing, MatchReason, Recipient, RecipientMatch } from '../types';
import { MAX_RECIPIENT_RADIUS_KM, RECIPIENT_WEIGHTS } from './rules';

export function scoreRecipient(r: Recipient, listing: Listing, donor: Donor, arrivalHour: number): RecipientMatch {
  const km = distanceKm(r.location, donor.location);
  const reasons: MatchReason[] = [];

  // Hard constraints: dietary needs and receiving hours are never traded off.
  const missing = r.requiredTags.filter((t) => !listing.tags.includes(t));
  const conflicts = r.excludedTags.filter((t) => listing.tags.includes(t));
  const inWindow = arrivalHour >= r.acceptFrom && arrivalHour < r.acceptUntil;
  const inRadius = km <= MAX_RECIPIENT_RADIUS_KM;

  if (missing.length) reasons.push({ label: `Needs: ${missing.join(', ')}`, positive: false });
  if (conflicts.length) reasons.push({ label: `Cannot accept: ${conflicts.join(', ')}`, positive: false });
  if (!missing.length && !conflicts.length) reasons.push({ label: 'Dietary needs met', positive: true });
  reasons.push({
    label: inWindow ? 'Inside receiving hours' : `Receives ${r.acceptFrom}:00–${r.acceptUntil}:00 only`,
    positive: inWindow,
  });

  const eligible = !missing.length && !conflicts.length && inWindow && inRadius;

  const proximity = Math.max(0, 1 - km / MAX_RECIPIENT_RADIUS_KM);
  // Portion fit: best when portions are close to residents (avoid over-supply waste).
  const ratio = listing.portions / r.residents;
  const portionFit = ratio >= 1 ? Math.max(0, 1 - (ratio - 1) * 0.5) : ratio;
  reasons.push({ label: `${km.toFixed(1)} km · ${r.residents} residents for ${listing.portions} portions`, positive: portionFit > 0.6 });

  const dietaryFit = eligible ? 1 : 0;
  const raw =
    RECIPIENT_WEIGHTS.proximity * proximity +
    RECIPIENT_WEIGHTS.portionFit * portionFit +
    RECIPIENT_WEIGHTS.dietaryFit * dietaryFit;

  return { recipient: r, score: eligible ? Math.round(raw * 100) : 0, distanceKm: km, eligible, reasons };
}

export function rankRecipients(recipients: Recipient[], listing: Listing, donor: Donor, arrivalHour: number): RecipientMatch[] {
  return recipients
    .map((r) => scoreRecipient(r, listing, donor, arrivalHour))
    .sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score);
}
