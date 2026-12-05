// Domain types shared by web prototype and future native app.
// Pure TypeScript: no React / React Native imports allowed in src/core.

export type DietaryTag =
  | 'vegetarian'
  | 'halal'
  | 'lowSpice'
  | 'containsDairy'
  | 'diabeticFriendly'
  | 'containsNuts';

export type VehicleType = 'motorbike' | 'tuktuk' | 'car' | 'van';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Donor {
  id: string;
  name: string; // hotel / caterer (fictional)
  managerName: string;
  location: GeoPoint;
  area: string;
  /** shown to the volunteer only after accepting */
  address: string;
}

export interface VolunteerRecord {
  /** missions with both scans */
  missions: number;
  /** squad missions after 9 PM */
  squadNights: number;
  /** completed missions where this volunteer invited a squad member */
  invited: number;
}

export interface Volunteer {
  id: string;
  name: string; // fictional
  vehicle: VehicleType;
  location: GeoPoint;
  /** 0..1 share of accepted missions completed (synthetic) */
  reliability: number;
  available: boolean;
  squadId?: string;
  xp: number;
  verifiedHours: number;
  /** verified history; badges are worked out from this */
  record: VolunteerRecord;
}

export interface Recipient {
  id: string;
  name: string; // fictional elders' home / shelter
  contactName: string;
  location: GeoPoint;
  area: string;
  /** shown to the volunteer only after accepting */
  address: string;
  residents: number;
  /** tags the recipient REQUIRES every item to satisfy, e.g. vegetarian */
  requiredTags: DietaryTag[];
  /** tags the recipient cannot accept, e.g. containsNuts */
  excludedTags: DietaryTag[];
  /** hour-of-day window they can receive, 24h clock */
  acceptFrom: number;
  acceptUntil: number;
  language: Language;
  smsOnly: boolean;
}

export type Language = 'en' | 'si' | 'ta';

export interface ListingInput {
  donorId: string;
  portions: number;
  containers: number;
  weightKg: number;
  tags: DietaryTag[];
  /** ISO timestamp food finished cooking */
  cookedAt: string;
  /** holding temperature °C measured at listing */
  holdingTempC: number;
  sealed: boolean;
}

export type ListingStatus =
  | 'blocked' // failed safety rules, never broadcast
  | 'awaitingRecipient'
  | 'matching'
  | 'escalated' // nobody nearby accepted, search widened
  | 'matched'
  | 'collected'
  | 'delivered'
  | 'expired' // became unsafe after listing, stopped
  | 'unmatched'; // closed: no recipient or volunteer found

export interface Listing extends ListingInput {
  id: string;
  createdAt: string;
  status: ListingStatus;
  recipientId?: string;
  volunteerId?: string;
  squadMemberIds: string[];
  declinedRecipientIds?: string[];
  safetyIssues: string[];
  /** promised arrival time: set with the offer, updated once when a rider accepts */
  arrivalAt?: string;
  collectedAt?: string;
  deliveredAt?: string;
  /** volunteer's safety check-in between hotel and recipient */
  checkedInAt?: string;
  timeline: { at: string; label: string }[];
}

export interface MatchReason {
  label: string;
  positive: boolean;
}

export interface VolunteerMatch {
  volunteer: Volunteer;
  score: number; // 0..100
  distanceKm: number;
  etaMin: number;
  fitsVehicle: boolean;
  reasons: MatchReason[];
}

export interface RecipientMatch {
  recipient: Recipient;
  score: number; // 0..100
  distanceKm: number;
  eligible: boolean;
  reasons: MatchReason[];
}
