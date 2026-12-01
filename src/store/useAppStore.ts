// Single shared store so ONE donation flows across donor → volunteer → recipient views.
// Persisted locally (localStorage on web, AsyncStorage on native). No server, no real data.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  BADGES,
  HOURS_PER_MISSION,
  checkFoodSafety,
  missionXp,
  rankRecipients,
  type Language,
  type Listing,
  type ListingInput,
  type Recipient,
  type Volunteer,
} from '@/core';
import { DONORS, RECIPIENTS, VOLUNTEERS } from '@/data/seed';

/** Demo assumption: the wedding-night scenario arrives around 10 PM, as in the R1 journey map. */
export const DEMO_ARRIVAL_HOUR = 22;

interface AppState {
  listings: Listing[];
  volunteers: Volunteer[];
  recipients: Recipient[];
  language: Language;
  offline: boolean;
  /** actions taken while offline, replayed when back online */
  queued: string[];

  setLanguage: (l: Language) => void;
  setOffline: (o: boolean) => void;

  createListing: (input: ListingInput) => Listing;
  recipientAccept: (listingId: string) => void;
  recipientDecline: (listingId: string) => void;
  volunteerAccept: (listingId: string, volunteerId: string) => void;
  inviteSquad: (listingId: string, memberId: string) => void;
  confirmPickup: (listingId: string) => void;
  confirmDropoff: (listingId: string) => void;
  markUnmatched: (listingId: string) => void;
  resetDemo: () => void;
}

const nowIso = () => new Date().toISOString();
const newId = () => 'L' + Math.random().toString(36).slice(2, 7).toUpperCase();

function nextEligibleRecipient(listing: Listing, recipients: Recipient[], exclude: string[]): string | undefined {
  const donor = DONORS.find((d) => d.id === listing.donorId)!;
  return rankRecipients(recipients, listing, donor, DEMO_ARRIVAL_HOUR).find(
    (m) => m.eligible && !exclude.includes(m.recipient.id),
  )?.recipient.id;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const patch = (id: string, fn: (l: Listing) => Partial<Listing>, label?: string) =>
        set((s) => ({
          listings: s.listings.map((l) =>
            l.id === id
              ? { ...l, ...fn(l), timeline: label ? [...l.timeline, { at: nowIso(), label }] : l.timeline }
              : l,
          ),
          queued: s.offline && label ? [...s.queued, label] : s.queued,
        }));

      return {
        listings: [],
        volunteers: VOLUNTEERS,
        recipients: RECIPIENTS,
        language: 'en',
        offline: false,
        queued: [],

        setLanguage: (language) => set({ language }),
        setOffline: (offline) => set((s) => ({ offline, queued: offline ? s.queued : [] })),

        createListing: (input) => {
          const safety = checkFoodSafety(input);
          const base: Listing = {
            ...input,
            id: newId(),
            createdAt: nowIso(),
            status: safety.ok ? 'awaitingRecipient' : 'blocked',
            squadMemberIds: [],
            safetyIssues: safety.issues,
            timeline: [{ at: nowIso(), label: safety.ok ? 'Listed by donor' : 'Blocked by safety rules' }],
          };
          if (safety.ok) {
            const rid = nextEligibleRecipient(base, get().recipients, []);
            if (rid) {
              base.recipientId = rid;
              base.timeline.push({ at: nowIso(), label: 'Offered to best-fit recipient' });
            } else {
              base.status = 'unmatched';
              base.timeline.push({ at: nowIso(), label: 'No recipient fits dietary needs / hours' });
            }
          }
          set((s) => ({ listings: [base, ...s.listings] }));
          return base;
        },

        recipientAccept: (id) => patch(id, () => ({ status: 'matching' }), 'Recipient pre-confirmed meals'),

        recipientDecline: (id) => {
          const l = get().listings.find((x) => x.id === id);
          if (!l) return;
          const tried = [...(l.declinedRecipientIds ?? []), ...(l.recipientId ? [l.recipientId] : [])];
          const next = nextEligibleRecipient(l, get().recipients, tried);
          patch(
            id,
            () =>
              next
                ? { recipientId: next, status: 'awaitingRecipient', declinedRecipientIds: tried }
                : { recipientId: undefined, status: 'unmatched', declinedRecipientIds: tried },
            next ? 'Declined, offered to next recipient' : 'Declined, no other recipient available',
          );
        },

        volunteerAccept: (id, vid) => patch(id, () => ({ status: 'matched', volunteerId: vid }), 'Volunteer accepted mission'),

        inviteSquad: (id, mid) =>
          patch(id, (l) => ({ squadMemberIds: Array.from(new Set([...l.squadMemberIds, mid])) }), 'Squad member joined'),

        confirmPickup: (id) => patch(id, () => ({ status: 'collected', collectedAt: nowIso() }), 'QR handover at hotel: liability transferred'),

        confirmDropoff: (id) => {
          const l = get().listings.find((x) => x.id === id);
          if (!l || !l.volunteerId) return;
          const squad = l.squadMemberIds.length > 0;
          const xp = missionXp({ pickupVerified: true, dropoffVerified: true, squad, safetyCheckIns: 1 });
          const team = [l.volunteerId, ...l.squadMemberIds];
          const nightOwl = squad && new Date().getHours() >= 21;
          set((s) => ({
            volunteers: s.volunteers.map((v) =>
              team.includes(v.id)
                ? {
                    ...v,
                    xp: v.xp + xp,
                    verifiedHours: v.verifiedHours + HOURS_PER_MISSION,
                    badges: Array.from(
                      new Set([...v.badges, 'firstRescue', ...(nightOwl ? ['nightOwl'] : [])]),
                    ).filter((b) => BADGES.some((d) => d.id === b)),
                  }
                : v,
            ),
          }));
          patch(id, () => ({ status: 'delivered', deliveredAt: nowIso() }), `Delivered & dual-scan verified (+${xp} XP)`);
        },

        markUnmatched: (id) => patch(id, () => ({ status: 'unmatched' }), 'No volunteer accepted in 15 min: escalated'),

        resetDemo: () => set({ listings: [], volunteers: VOLUNTEERS, recipients: RECIPIENTS, offline: false, queued: [] }),
      };
    },
    {
      name: 'tablebridge-demo',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ listings: s.listings, volunteers: s.volunteers, language: s.language }),
    },
  ),
);

export const useListing = (id?: string) => useAppStore((s) => s.listings.find((l) => l.id === id));
