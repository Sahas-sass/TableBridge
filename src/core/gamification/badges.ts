import type { VolunteerRecord } from '../types';

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  /** the behaviour it encourages, shown to volunteers */
  behaviour: string;
  goal: number;
  count: (r: VolunteerRecord) => number;
}

// None of these reward speed or amount of food.
export const BADGES: BadgeDef[] = [
  {
    id: 'firstRescue',
    name: 'First Rescue',
    description: 'Complete your first verified mission.',
    behaviour: 'The first one is the hardest.',
    goal: 1,
    count: (r) => r.missions,
  },
  {
    id: 'nightOwl',
    name: 'Night Owl',
    description: 'Complete 2 squad missions after 9 PM.',
    behaviour: 'Riding together is safer at night.',
    goal: 2,
    count: (r) => r.squadNights,
  },
  {
    id: 'squadLeader',
    name: 'Squad Leader',
    description: 'Invite a friend who completes a mission with you.',
    behaviour: 'Friends keep each other going.',
    goal: 1,
    count: (r) => r.invited,
  },
  {
    id: 'safeHands',
    name: 'Safe Hands',
    description: 'Complete 10 missions with both scans.',
    behaviour: 'Careful handovers keep food safe.',
    goal: 10,
    count: (r) => r.missions,
  },
];

export const hasBadge = (b: BadgeDef, r: VolunteerRecord) => b.count(r) >= b.goal;
