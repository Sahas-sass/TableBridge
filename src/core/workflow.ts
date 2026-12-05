// The life of one donation, as a pure function: applyAction(world, action) -> new world.
// Every rule that must never be skipped (status order, vehicle capacity, food safety) is enforced here,
// not in the screens. An action that is not allowed returns the SAME world object.
// Because actions are plain data, they can be stored while offline and replayed later.

import { HOURS_PER_MISSION, missionXp } from './gamification/points';
import { distanceKm, etaMinutes } from './geo';
import { rankRecipients } from './matching/scoreRecipient';
import { teamCanCarry } from './matching/scoreVolunteer';
import { checkFoodSafety, checkHandover, type HandoverReading } from './safety/foodSafety';
import type { Donor, Listing, ListingInput, Recipient, Volunteer } from './types';

/** Demo assumption: the wedding-night scenario arrives around 10 PM, as in the R1 journey map. */
export const DEMO_ARRIVAL_HOUR = 22;

/** Demo assumption: minutes to find a rider and get them to the hotel. */
const FIND_RIDER_MIN = 25;
/** Demo assumption: minutes to check and load the trays. */
const LOADING_MIN = 5;

const minutesAfter = (at: string, min: number) => new Date(new Date(at).getTime() + min * 60_000).toISOString();

export interface World {
  listings: Listing[];
  volunteers: Volunteer[];
  recipients: Recipient[];
  donors: Donor[];
}

export type ActionBody =
  | { type: 'create'; id: string; input: ListingInput }
  | { type: 'recipientAccept'; id: string }
  | { type: 'recipientDecline'; id: string }
  | { type: 'inviteSquad'; id: string; memberId: string }
  | { type: 'volunteerAccept'; id: string; volunteerId: string }
  | { type: 'escalate'; id: string }
  | { type: 'closeUnmatched'; id: string }
  | { type: 'pickup'; id: string; reading?: HandoverReading }
  | { type: 'checkIn'; id: string }
  /** the recipient scans the volunteer's code and receives the food */
  | { type: 'dropoff'; id: string }
  /** the volunteer cannot continue; never affects their record */
  | { type: 'giveUp'; id: string }
  /** the volunteer stops because the food expired on the way */
  | { type: 'stopLate'; id: string }
  /** the recipient finds a problem at the door */
  | { type: 'refuse'; id: string }
  /** demo control: pretend time has passed */
  | { type: 'skipTime'; id: string; hours: number };

/** `at` is when the person tapped, which may be earlier than when the action is synced. */
export type Action = ActionBody & { at: string };

/** The volunteer plus any invited members of that volunteer's own squad. */
export function missionTeam(volunteers: Volunteer[], listing: Listing, volunteerId: string): Volunteer[] {
  const lead = volunteers.find((v) => v.id === volunteerId);
  if (!lead) return [];
  const squad = volunteers.filter(
    (v) => v.id !== lead.id && listing.squadMemberIds.includes(v.id) && !!lead.squadId && v.squadId === lead.squadId,
  );
  return [lead, ...squad];
}

/** Minutes from hotel to the confirmed recipient. */
export function dropoffMinutes(world: Pick<World, 'donors' | 'recipients'>, listing: Listing): number {
  const donor = world.donors.find((d) => d.id === listing.donorId);
  const recipient = world.recipients.find((r) => r.id === listing.recipientId);
  return donor && recipient ? etaMinutes(distanceKm(donor.location, recipient.location)) : 0;
}

function nextRecipientId(world: World, listing: Listing, exclude: string[]): string | undefined {
  const donor = world.donors.find((d) => d.id === listing.donorId);
  if (!donor) return undefined;
  return rankRecipients(world.recipients, listing, donor, DEMO_ARRIVAL_HOUR).find(
    (m) => m.eligible && !exclude.includes(m.recipient.id),
  )?.recipient.id;
}

function createListing(world: World, id: string, input: ListingInput, at: string): World {
  if (world.listings.some((l) => l.id === id)) return world;
  const safety = checkFoodSafety(input, new Date(at));
  const listing: Listing = {
    ...input,
    id,
    createdAt: at,
    status: safety.ok ? 'awaitingRecipient' : 'blocked',
    squadMemberIds: [],
    safetyIssues: safety.issues,
    timeline: [{ at, label: safety.ok ? 'Listed by donor' : 'Blocked by safety rules' }],
  };
  if (safety.ok) {
    listing.recipientId = nextRecipientId(world, listing, []);
    if (listing.recipientId) listing.arrivalAt = minutesAfter(at, FIND_RIDER_MIN + dropoffMinutes(world, listing));
    else listing.status = 'unmatched';
    listing.timeline.push({
      at,
      label: listing.recipientId ? 'Offered to best-fit recipient' : 'No recipient fits dietary needs / hours',
    });
  }
  return { ...world, listings: [listing, ...world.listings] };
}

export function applyAction(world: World, action: Action): World {
  const { at } = action;
  if (action.type === 'create') return createListing(world, action.id, action.input, at);

  const l = world.listings.find((x) => x.id === action.id);
  if (!l) return world;

  const patch = (changes: Partial<Listing>, label: string): World => ({
    ...world,
    listings: world.listings.map((x) =>
      x.id === l.id ? { ...x, ...changes, timeline: [...x.timeline, { at, label }] } : x,
    ),
  });
  const stop = (issues: string[], where: string) =>
    patch({ status: 'expired', safetyIssues: issues }, `Stopped ${where}: food no longer safe`);

  // Time keeps running while people decide, so every step re-checks the safe window.
  const now = new Date(at);
  const current: HandoverReading = { tempC: l.holdingTempC, sealed: l.sealed };
  const lateIssues = checkHandover(l, current, now);

  switch (action.type) {
    case 'recipientAccept':
      if (l.status !== 'awaitingRecipient') return world;
      if (lateIssues.length) return stop(lateIssues, 'before dispatch');
      return patch({ status: 'matching' }, 'Recipient pre-confirmed meals');

    case 'recipientDecline': {
      if (l.status !== 'awaitingRecipient') return world;
      const tried = [...(l.declinedRecipientIds ?? []), ...(l.recipientId ? [l.recipientId] : [])];
      const next = nextRecipientId(world, l, tried);
      return next
        ? patch(
            {
              recipientId: next,
              declinedRecipientIds: tried,
              arrivalAt: minutesAfter(at, FIND_RIDER_MIN + dropoffMinutes(world, { ...l, recipientId: next })),
            },
            'Declined, offered to next recipient',
          )
        : patch(
            { recipientId: undefined, status: 'unmatched', declinedRecipientIds: tried },
            'Declined, no other recipient available',
          );
    }

    case 'inviteSquad':
      if (l.status !== 'matching' || l.squadMemberIds.includes(action.memberId)) return world;
      return patch({ squadMemberIds: [...l.squadMemberIds, action.memberId] }, 'Squad member joined');

    case 'volunteerAccept': {
      if (l.status !== 'matching' && l.status !== 'escalated') return world;
      const team = missionTeam(world.volunteers, l, action.volunteerId);
      if (!teamCanCarry(team, l)) return world;
      if (lateIssues.length) return stop(lateIssues, 'before pickup');
      const donor = world.donors.find((d) => d.id === l.donorId);
      const toHotel = donor ? etaMinutes(distanceKm(team[0].location, donor.location)) : 0;
      return patch(
        {
          status: 'matched',
          volunteerId: action.volunteerId,
          squadMemberIds: team.slice(1).map((v) => v.id),
          arrivalAt: minutesAfter(at, toHotel + LOADING_MIN + dropoffMinutes(world, l)),
        },
        `${team[0].name} accepted the mission`,
      );
    }

    case 'escalate':
      if (l.status !== 'matching') return world;
      return patch({ status: 'escalated' }, 'No volunteer accepted in 15 min: search widened');

    case 'closeUnmatched':
      if (l.status !== 'escalated') return world;
      return patch({ status: 'unmatched' }, 'Closed: no volunteer found. Hotel and recipient told.');

    case 'pickup': {
      if (l.status !== 'matched') return world;
      const reading = action.reading ?? current;
      const issues = checkHandover(l, reading, now, dropoffMinutes(world, l));
      if (issues.length) return stop(issues, 'at pickup');
      return patch(
        { status: 'collected', collectedAt: at, holdingTempC: reading.tempC, sealed: reading.sealed },
        `Pickup scan: ${reading.tempC}°C, sealed. Responsibility moved to volunteer`,
      );
    }

    case 'checkIn':
      if (l.status !== 'collected' || l.checkedInAt) return world;
      return patch({ checkedInAt: at }, 'Volunteer stopped safely and checked in');

    case 'giveUp':
      if (l.status === 'matched') {
        return patch(
          { status: 'matching', volunteerId: undefined, squadMemberIds: [] },
          'Volunteer could not continue: asking others',
        );
      }
      if (l.status === 'collected') return patch({ status: 'unmatched' }, 'Volunteer could not continue: delivery stopped');
      return world;

    case 'stopLate':
      if (l.status !== 'collected' || !lateIssues.length) return world;
      return stop(lateIssues, 'on the way');

    case 'refuse':
      if (l.status !== 'collected') return world;
      return patch(
        { status: 'expired', safetyIssues: ['The recipient found a problem with the food on arrival.'] },
        'Refused by recipient at the door',
      );

    case 'dropoff': {
      if (l.status !== 'collected' || !l.volunteerId) return world;
      if (lateIssues.length) return stop(lateIssues, 'at delivery');
      const team = missionTeam(world.volunteers, l, l.volunteerId).map((v) => v.id);
      const squad = team.length > 1;
      const xp = missionXp({ pickupVerified: true, dropoffVerified: true, squad, safetyCheckIns: l.checkedInAt ? 1 : 0 });
      const night = squad && DEMO_ARRIVAL_HOUR >= 21;
      const next = patch({ status: 'delivered', deliveredAt: at }, `Delivered & dual-scan verified (+${xp} points)`);
      return {
        ...next,
        volunteers: world.volunteers.map((v) =>
          team.includes(v.id)
            ? {
                ...v,
                xp: v.xp + xp,
                verifiedHours: v.verifiedHours + HOURS_PER_MISSION,
                record: {
                  missions: v.record.missions + 1,
                  squadNights: v.record.squadNights + (night ? 1 : 0),
                  invited: v.record.invited + (squad && v.id === l.volunteerId ? 1 : 0),
                },
              }
            : v,
        ),
      };
    }

    case 'skipTime': {
      // Moves the whole donation into the past, so its times still agree with each other.
      const back = (t: string) => new Date(new Date(t).getTime() - action.hours * 3600_000).toISOString();
      const next = patch(
        {
          cookedAt: back(l.cookedAt),
          createdAt: back(l.createdAt),
          ...(l.arrivalAt && { arrivalAt: back(l.arrivalAt) }),
          ...(l.collectedAt && { collectedAt: back(l.collectedAt) }),
          ...(l.checkedInAt && { checkedInAt: back(l.checkedInAt) }),
        },
        `Demo: skipped ahead ${action.hours} h`,
      );
      const past = l.timeline.length;
      return {
        ...next,
        listings: next.listings.map((x) =>
          x.id === l.id ? { ...x, timeline: x.timeline.map((e, i) => (i < past ? { ...e, at: back(e.at) } : e)) } : x,
        ),
      };
    }
  }
}
