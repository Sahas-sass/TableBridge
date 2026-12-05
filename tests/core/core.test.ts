/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkFoodSafety } from '../../src/core/safety/foodSafety';
import { fitsVehicle, rankVolunteers, teamCanCarry } from '../../src/core/matching/scoreVolunteer';
import { scoreRecipient } from '../../src/core/matching/scoreRecipient';
import { BADGES, hasBadge } from '../../src/core/gamification/badges';
import { missionXp } from '../../src/core/gamification/points';
import type { Donor, Listing, Recipient, Volunteer } from '../../src/core/types';
import { applyAction, type Action, type ActionBody, type World } from '../../src/core/workflow';

const now = new Date('2026-12-05T22:30:00+05:30');
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString();

const donor: Donor = { id: 'd', name: 'Test Hotel', managerName: 'X', area: 'A', address: 'X', location: { lat: 6.84, lng: 79.865 } };

const listing = (over: Partial<Listing> = {}): Listing => ({
  id: 'L1', donorId: 'd', portions: 40, containers: 3, weightKg: 12, tags: ['halal'],
  cookedAt: hoursAgo(1), holdingTempC: 65, sealed: true, createdAt: now.toISOString(),
  status: 'matching', squadMemberIds: [], safetyIssues: [], timeline: [], ...over,
});

const vol = (over: Partial<Volunteer>): Volunteer => ({
  id: 'v', name: 'V', vehicle: 'motorbike', location: { lat: 6.83, lng: 79.87 }, reliability: 0.9,
  available: true, xp: 0, verifiedHours: 0, record: { missions: 0, squadNights: 1, invited: 0 }, ...over,
});

test('safe listing passes', () => {
  assert.equal(checkFoodSafety(listing(), now).ok, true);
});

test('food past 4h window is blocked', () => {
  const r = checkFoodSafety(listing({ cookedAt: hoursAgo(4.5) }), now);
  assert.equal(r.ok, false);
});

test('danger-zone temperature is blocked', () => {
  assert.equal(checkFoodSafety(listing({ holdingTempC: 30 }), now).ok, false);
});

test('unsealed trays are blocked', () => {
  assert.equal(checkFoodSafety(listing({ sealed: false }), now).ok, false);
});

test('motorbike cannot carry 40 kg alone', () => {
  assert.equal(fitsVehicle(vol({}), { weightKg: 40, containers: 3 }), false);
  assert.equal(fitsVehicle(vol({ vehicle: 'tuktuk' }), { weightKg: 40, containers: 3 }), true);
});

test('ranking excludes unavailable and far volunteers, prefers nearer', () => {
  const near = vol({ id: 'near', location: { lat: 6.841, lng: 79.866 } });
  const far = vol({ id: 'far', location: { lat: 7.3, lng: 80.6 } });
  const off = vol({ id: 'off', available: false });
  const mid = vol({ id: 'mid', location: { lat: 6.8, lng: 79.9 } });
  const ids = rankVolunteers([far, mid, off, near], listing(), donor).map((m) => m.volunteer.id);
  assert.deepEqual(ids, ['near', 'mid']);
});

test('recipient with unmet dietary requirement is ineligible', () => {
  const r: Recipient = {
    id: 'r', name: 'R', contactName: 'K', area: 'A', address: 'X', location: { lat: 6.85, lng: 79.87 }, residents: 40,
    requiredTags: ['vegetarian'], excludedTags: [], acceptFrom: 17, acceptUntil: 24, language: 'en', smsOnly: false,
  };
  assert.equal(scoreRecipient(r, listing(), donor, 22).eligible, false);
  assert.equal(scoreRecipient({ ...r, requiredTags: [] }, listing(), donor, 22).eligible, true);
  assert.equal(scoreRecipient({ ...r, requiredTags: [] }, listing(), donor, 9).eligible, false);
});

test('no XP without both verification scans; squad doubles', () => {
  assert.equal(missionXp({ pickupVerified: true, dropoffVerified: false, squad: false, safetyCheckIns: 3 }), 0);
  const solo = missionXp({ pickupVerified: true, dropoffVerified: true, squad: false, safetyCheckIns: 1 });
  const squad = missionXp({ pickupVerified: true, dropoffVerified: true, squad: true, safetyCheckIns: 1 });
  assert.equal(squad, solo * 2);
});

// --- Workflow rules ---

const home = (id: string, over: Partial<Recipient> = {}): Recipient => ({
  id, name: id, contactName: id, area: 'A', address: 'X', location: { lat: 6.85, lng: 79.87 }, residents: 40,
  requiredTags: [], excludedTags: [], acceptFrom: 17, acceptUntil: 24, language: 'en', smsOnly: false, ...over,
});
const world = (l: Partial<Listing> = {}): World => ({
  listings: [listing({ recipientId: 'r1', ...l })],
  volunteers: [vol({ id: 'a', squadId: 's' }), vol({ id: 'b', squadId: 's' }), vol({ id: 'c' })],
  recipients: [home('r1'), home('r2')],
  donors: [donor],
});
const run = (w: World, ...steps: ActionBody[]) =>
  steps.reduce((acc, s) => applyAction(acc, { ...s, at: now.toISOString() } as Action), w);

test('overweight load cannot be accepted alone, but a squad can share it', () => {
  const w = world({ weightKg: 25, containers: 4 });
  const accept: ActionBody = { type: 'volunteerAccept', id: 'L1', volunteerId: 'a' };
  assert.equal(run(w, accept), w);
  assert.equal(run(w, { type: 'inviteSquad', id: 'L1', memberId: 'b' }, accept).listings[0].status, 'matched');
  // someone outside the squad does not add capacity
  assert.equal(run(w, { type: 'inviteSquad', id: 'L1', memberId: 'c' }, accept).listings[0].status, 'matching');
});

test('decline moves to the next recipient, then closes', () => {
  const decline: ActionBody = { type: 'recipientDecline', id: 'L1' };
  const once = run(world({ status: 'awaitingRecipient' }), decline);
  assert.equal(once.listings[0].recipientId, 'r2');
  assert.equal(run(once, decline).listings[0].status, 'unmatched');
});

test('escalated listing can still be rescued or closed', () => {
  const esc = run(world(), { type: 'escalate', id: 'L1' });
  assert.equal(esc.listings[0].status, 'escalated');
  assert.equal(run(esc, { type: 'volunteerAccept', id: 'L1', volunteerId: 'a' }).listings[0].status, 'matched');
  assert.equal(run(esc, { type: 'closeUnmatched', id: 'L1' }).listings[0].status, 'unmatched');
});

test('food is re-checked at pickup and at delivery', () => {
  const matched = world({ status: 'matched', volunteerId: 'a' });
  assert.equal(run(matched, { type: 'pickup', id: 'L1', reading: { tempC: 40, sealed: true } }).listings[0].status, 'expired');
  const late = run(matched, { type: 'pickup', id: 'L1' }, { type: 'skipTime', id: 'L1', hours: 3.5 }, { type: 'dropoff', id: 'L1' });
  assert.equal(late.listings[0].status, 'expired');
  const l = late.listings[0];
  assert.ok(Date.parse(l.collectedAt!) - Date.parse(l.cookedAt) < 4 * 3600_000); // it was still safe when collected
  assert.equal(late.volunteers[0].xp, 0);
});

test('replaying an action twice changes nothing the second time', () => {
  const once = run(world({ status: 'collected', volunteerId: 'a' }), { type: 'dropoff', id: 'L1' });
  assert.equal(once.listings[0].status, 'delivered');
  assert.equal(run(once, { type: 'dropoff', id: 'L1' }), once);
});

test('a squad mission pays out the badges it promises', () => {
  const w = run(world({ status: 'collected', volunteerId: 'a', squadMemberIds: ['b'] }), { type: 'dropoff', id: 'L1' });
  const badges = (i: number) => BADGES.filter((b) => hasBadge(b, w.volunteers[i].record)).map((b) => b.id);
  assert.deepEqual(badges(0), ['firstRescue', 'nightOwl', 'squadLeader']);
  assert.deepEqual(badges(1), ['firstRescue', 'nightOwl']); // invited, so not the leader
  assert.deepEqual(badges(2), []);
});

test('check-in points need a real check-in, counted once', () => {
  const start = world({ status: 'collected', volunteerId: 'c' });
  const drop: ActionBody = { type: 'dropoff', id: 'L1' };
  const check: ActionBody = { type: 'checkIn', id: 'L1' };
  assert.equal(run(start, drop).volunteers[2].xp, 50);
  assert.equal(run(start, check, check, drop).volunteers[2].xp, 55);
});

test('recipient can refuse food at the door and nobody earns points', () => {
  const w = run(world({ status: 'collected', volunteerId: 'a' }), { type: 'refuse', id: 'L1' }, { type: 'dropoff', id: 'L1' });
  assert.equal(w.listings[0].status, 'expired');
  assert.equal(w.volunteers[0].xp, 0);
});

test('volunteer can stop expired food on the way, but not safe food', () => {
  const start = world({ status: 'collected', volunteerId: 'a' });
  const stop: ActionBody = { type: 'stopLate', id: 'L1' };
  assert.equal(run(start, stop).listings[0].status, 'collected');
  assert.equal(run(start, { type: 'skipTime', id: 'L1', hours: 4 }, stop).listings[0].status, 'expired');
});

test('trays cannot be split: nobody in a squad goes over their own limit', () => {
  const pair = [vol({}), vol({})]; // motorbikes, 15 kg each
  assert.equal(teamCanCarry(pair, { weightKg: 25, containers: 3 }), false); // one rider would carry 16.7 kg
  assert.equal(teamCanCarry(pair, { weightKg: 24, containers: 4 }), true); // 12 kg each
  assert.equal(teamCanCarry([], { weightKg: 1, containers: 1 }), false);
});

test('volunteer can give up without losing anything', () => {
  const give: ActionBody = { type: 'giveUp', id: 'L1' };
  const before = run(world({ status: 'matched', volunteerId: 'a', squadMemberIds: ['b'] }), give);
  assert.equal(before.listings[0].status, 'matching');
  assert.equal(before.listings[0].volunteerId, undefined);
  const after = run(world({ status: 'collected', volunteerId: 'a' }), give);
  assert.equal(after.listings[0].status, 'unmatched');
  assert.equal(after.volunteers[0].reliability, 0.9);
});

test('arrival time is set once when a rider accepts, then stays put', () => {
  const w = run(world({ status: 'matching' }), { type: 'volunteerAccept', id: 'L1', volunteerId: 'a' });
  const promised = w.listings[0].arrivalAt;
  assert.ok(promised);
  assert.equal(run(w, { type: 'pickup', id: 'L1' }).listings[0].arrivalAt, promised);
});
