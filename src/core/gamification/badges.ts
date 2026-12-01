export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  /** behaviour it reinforces, for the report */
  behaviour: string;
}

export const BADGES: BadgeDef[] = [
  {
    id: 'firstRescue',
    name: 'First Rescue',
    description: 'Complete your first verified mission.',
    behaviour: 'Gets new volunteers past the first-pickup drop-off.',
  },
  {
    id: 'nightOwl',
    name: 'Night Owl',
    description: 'Complete 2 squad missions after 9 PM.',
    behaviour: 'Encourages pairing up for late-night pickups instead of riding solo.',
  },
  {
    id: 'squadLeader',
    name: 'Squad Leader',
    description: 'Invite a friend who completes a mission with you.',
    behaviour: 'Grows the volunteer pool through trusted peers.',
  },
  {
    id: 'safeHands',
    name: 'Safe Hands',
    description: '10 missions with both QR scans and no safety flags.',
    behaviour: 'Rewards following the handover procedure, not speed.',
  },
];

export function badgeById(id: string): BadgeDef | undefined {
  return BADGES.find((b) => b.id === id);
}
