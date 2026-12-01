/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkFoodSafety } from '../../src/core/safety/foodSafety';
import { fitsVehicle, rankVolunteers } from '../../src/core/matching/scoreVolunteer';
import { scoreRecipient } from '../../src/core/matching/scoreRecipient';
import { missionXp } from '../../src/core/gamification/points';
import type { Donor, Listing, Recipient, Volunteer } from '../../src/core/types';

const now = new Date('2026-12-05T22:30:00+05:30');
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString();

const donor: Donor = { id: 'd', name: 'Test Hotel', managerName: 'X', area: 'A', location: { lat: 6.84, lng: 79.865 } };

const listing = (over: Partial<Listing> = {}): Listing => ({
  id: 'L1', donorId: 'd', portions: 40, containers: 3, weightKg: 12, tags: ['halal'],
  cookedAt: hoursAgo(1), holdingTempC: 65, sealed: true, createdAt: now.toISOString(),
  status: 'matching', squadMemberIds: [], safetyIssues: [], timeline: [], ...over,
});

const vol = (over: Partial<Volunteer>): Volunteer => ({
  id: 'v', name: 'V', vehicle: 'motorbike', location: { lat: 6.83, lng: 79.87 }, reliability: 0.9,
  available: true, xp: 0, verifiedHours: 0, badges: [], ...over,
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
    id: 'r', name: 'R', contactName: 'K', area: 'A', location: { lat: 6.85, lng: 79.87 }, residents: 40,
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
