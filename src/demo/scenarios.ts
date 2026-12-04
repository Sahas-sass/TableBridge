// Stress / exception set-ups, shared by the presenter bar and the Exception scenarios screen.

import type { ActionBody, ListingInput } from '@/core';
import { CURRENT_DONOR_ID, CURRENT_VOLUNTEER_ID } from '@/data/seed';
import { newListingId, useAppStore } from '@/store/useAppStore';

const food = (over: Partial<ListingInput> = {}, cookedHoursAgo = 1): ListingInput => ({
  donorId: CURRENT_DONOR_ID,
  portions: 40,
  containers: 3,
  weightKg: 12,
  tags: ['halal', 'lowSpice'],
  cookedAt: new Date(Date.now() - cookedHoursAgo * 3600_000).toISOString(),
  holdingTempC: 65,
  sealed: true,
  ...over,
});

interface Scenario {
  title: string;
  body: string;
  /** screen that shows the result */
  open: '/donor/listing' | '/volunteer/mission';
  input: () => ListingInput;
  steps: (id: string) => ActionBody[];
}

export const SCENARIOS: Scenario[] = [
  {
    title: 'Unsafe food',
    body: 'Food cooked 4.5 h ago, held at 35°C, unsealed. Rules block it before any volunteer is pinged.',
    open: '/donor/listing',
    input: () => food({ portions: 30, containers: 2, weightKg: 8, holdingTempC: 35, sealed: false }, 4.5),
    steps: () => [],
  },
  {
    title: 'No volunteer',
    body: 'After 15 min the search is widened, and the hotel and recipient are both told honestly.',
    open: '/donor/listing',
    input: () => food(),
    steps: (id) => [{ type: 'recipientAccept', id }, { type: 'escalate', id }],
  },
  {
    title: 'Late delivery',
    body: 'The rider is delayed and the food passes its 4-hour limit on the way. The handover is stopped.',
    open: '/volunteer/mission',
    input: () => food(),
    steps: (id) => [
      { type: 'recipientAccept', id },
      { type: 'volunteerAccept', id, volunteerId: CURRENT_VOLUNTEER_ID },
      { type: 'pickup', id },
      { type: 'skipTime', id, hours: 3.5 },
    ],
  },
];

/** Creates the donation, fast-forwards it, and returns the path of the screen to look at. */
export function runScenario(s: Scenario) {
  const id = newListingId();
  useAppStore.getState().simulate({ type: 'create', id, input: s.input() }, ...s.steps(id));
  return `${s.open}/${id}` as const;
}
