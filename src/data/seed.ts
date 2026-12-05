// SYNTHETIC DATA. All names, places and numbers are fictional and for demo only.
// Coordinates are approximate area centroids around Colombo south, not real addresses.

import type { Donor, Recipient, Volunteer } from '@/core';

export const DONORS: Donor[] = [
  { id: 'd1', name: 'Seabreeze Grand Hotel', managerName: 'Rohan P.', area: 'Dehiwala', address: 'Service entrance, 1 Demo Beach Road', location: { lat: 6.84, lng: 79.865 } },
  { id: 'd2', name: 'Lotus Banquet Hall', managerName: 'Nadeesha F.', area: 'Nugegoda', address: 'Kitchen gate, 2 Demo High Street', location: { lat: 6.872, lng: 79.889 } },
];

export const VOLUNTEERS: Volunteer[] = [
  { id: 'v1', name: 'Kavindu S.', vehicle: 'motorbike', location: { lat: 6.795, lng: 79.9 }, reliability: 0.92, available: true, squadId: 'sq1', xp: 385, verifiedHours: 6, record: { missions: 6, squadNights: 1, invited: 0 } },
  { id: 'v2', name: 'Tharushi M.', vehicle: 'motorbike', location: { lat: 6.8, lng: 79.895 }, reliability: 0.88, available: true, squadId: 'sq1', xp: 330, verifiedHours: 5, record: { missions: 5, squadNights: 1, invited: 1 } },
  { id: 'v3', name: 'Imran H.', vehicle: 'tuktuk', location: { lat: 6.83, lng: 79.87 }, reliability: 0.75, available: true, xp: 165, verifiedHours: 3, record: { missions: 3, squadNights: 0, invited: 0 } },
  { id: 'v4', name: 'Dilan K.', vehicle: 'car', location: { lat: 6.9, lng: 79.86 }, reliability: 0.95, available: true, xp: 660, verifiedHours: 12, record: { missions: 12, squadNights: 0, invited: 0 } },
  { id: 'v5', name: 'Sanduni W.', vehicle: 'motorbike', location: { lat: 6.78, lng: 79.88 }, reliability: 0.6, available: false, xp: 55, verifiedHours: 1, record: { missions: 1, squadNights: 0, invited: 0 } },
  // Outside the normal 8 km radius: only reached when a listing is escalated.
  { id: 'v6', name: 'Ruwan T.', vehicle: 'car', location: { lat: 6.91, lng: 79.93 }, reliability: 0.85, available: true, xp: 110, verifiedHours: 2, record: { missions: 2, squadNights: 0, invited: 0 } },
];

export const RECIPIENTS: Recipient[] = [
  { id: 'r1', name: 'Sahana Elders’ Home', contactName: 'Kamala J.', area: 'Ratmalana', address: '3 Demo Temple Lane', location: { lat: 6.82, lng: 79.88 }, residents: 35, requiredTags: ['lowSpice'], excludedTags: ['containsNuts'], acceptFrom: 17, acceptUntil: 24, language: 'si', smsOnly: false },
  { id: 'r2', name: 'Arunodaya Children’s Shelter', contactName: 'Selvi R.', area: 'Wellawatte', address: '4 Demo Station Road', location: { lat: 6.874, lng: 79.86 }, residents: 50, requiredTags: ['vegetarian'], excludedTags: [], acceptFrom: 11, acceptUntil: 21, language: 'ta', smsOnly: true },
  { id: 'r3', name: 'Mercy Community Kitchen', contactName: 'Fathima N.', area: 'Dehiwala', address: '5 Demo Church Street', location: { lat: 6.85, lng: 79.87 }, residents: 80, requiredTags: ['halal'], excludedTags: [], acceptFrom: 6, acceptUntil: 23, language: 'en', smsOnly: false },
];

export const CURRENT_DONOR_ID = 'd1';
export const CURRENT_VOLUNTEER_ID = 'v1';
export const CURRENT_RECIPIENT_ID = 'r1';
