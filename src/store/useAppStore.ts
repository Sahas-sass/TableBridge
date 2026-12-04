// Single shared store so ONE donation flows across donor → volunteer → recipient views.
// Persisted locally (localStorage on web, AsyncStorage on native). No server, no real data.
// Donation data is shared by every open phone; language, connection and unsent taps belong to one phone.
//
// `listings` / `volunteers` stand in for the server. While offline, a person's taps wait in `queue`:
// only that role's own screens show them (useRoleView) until the connection returns and they are replayed.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMemo } from 'react';
import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';

import {
  applyAction,
  type Action,
  type ActionBody,
  type Language,
  type Listing,
  type ListingInput,
  type Recipient,
  type Volunteer,
  type World,
} from '@/core';
import { CURRENT_RECIPIENT_ID, DONORS, RECIPIENTS, VOLUNTEERS } from '@/data/seed';

export type Role = 'donor' | 'recipient' | 'volunteer';

interface QueuedAction {
  role: Role;
  action: Action;
}

interface AppState {
  listings: Listing[];
  volunteers: Volunteer[];
  recipients: Recipient[];
  language: Language;
  /** which recipient this phone is logged in as */
  recipientId: string;
  offline: boolean;
  /** actions taken while offline, replayed in order when back online */
  queue: QueuedAction[];
  /** result of the last sync, shown once */
  lastSync?: { sent: number; rejected: number };

  setLanguage: (l: Language) => void;
  setRecipient: (id: string) => void;
  setOffline: (o: boolean) => void;
  clearSyncNote: () => void;
  /** Something a person taps on their phone: waits in the queue when offline. */
  act: (role: Role, body: ActionBody) => void;
  /** Something that happens elsewhere (other people, timers, demo set-up): always applied. */
  simulate: (...bodies: ActionBody[]) => void;
  createListing: (input: ListingInput) => string;
  resetDemo: () => Promise<void>;
}

export const newListingId = () => 'L' + Math.random().toString(36).slice(2, 7).toUpperCase();
const stamp = (body: ActionBody): Action => ({ ...body, at: new Date().toISOString() });
const worldOf = (s: Pick<AppState, 'listings' | 'volunteers' | 'recipients'>): World => ({
  listings: s.listings,
  volunteers: s.volunteers,
  recipients: s.recipients,
  donors: DONORS,
});
const changed = (w: World) => ({ listings: w.listings, volunteers: w.volunteers });

type Phone = Pick<AppState, 'language' | 'recipientId' | 'offline' | 'queue'>;
type Saved = Pick<AppState, 'listings' | 'volunteers'> & Phone;

const FRESH_PHONE: Phone = { language: 'en', recipientId: CURRENT_RECIPIENT_ID, offline: false, queue: [] };

const SHARED_KEY = 'tablebridge-demo';
const PHONE_KEY = 'tablebridge-phone:';
// Each phone on the demo page is a named frame; anywhere else there is just one phone.
const phoneKey = PHONE_KEY + ((typeof window !== 'undefined' && window.name) || 'main');

/** Saves donation data under a shared key and this phone's own settings under its own key. */
const storage: PersistStorage<Saved> = {
  getItem: async (name) => {
    const [shared, phone] = await Promise.all([AsyncStorage.getItem(name), AsyncStorage.getItem(phoneKey)]);
    if (!shared) return null;
    const { state, version } = JSON.parse(shared);
    return { state: { ...state, ...(phone ? JSON.parse(phone) : FRESH_PHONE) }, version };
  },
  setItem: async (name, { state, version }) => {
    const { listings, volunteers, ...phone } = state;
    await Promise.all([
      AsyncStorage.setItem(name, JSON.stringify({ state: { listings, volunteers }, version })),
      AsyncStorage.setItem(phoneKey, JSON.stringify(phone)),
    ]);
  },
  removeItem: (name) => AsyncStorage.removeItem(name),
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      listings: [],
      volunteers: VOLUNTEERS,
      recipients: RECIPIENTS,
      ...FRESH_PHONE,

      setLanguage: (language) => set({ language }),
      setRecipient: (recipientId) => set({ recipientId }),

      setOffline: (offline) =>
        set((s) => {
          if (offline) return { offline, lastSync: undefined };
          let world = worldOf(s);
          let rejected = 0;
          for (const q of s.queue) {
            const next = applyAction(world, q.action);
            if (next === world) rejected++;
            world = next;
          }
          const sent = s.queue.length - rejected;
          return { ...changed(world), offline, queue: [], lastSync: s.queue.length ? { sent, rejected } : undefined };
        }),

      clearSyncNote: () => set({ lastSync: undefined }),

      act: (role, body) =>
        set((s) => {
          const action = stamp(body);
          return s.offline
            ? { queue: [...s.queue, { role, action }] }
            : { ...changed(applyAction(worldOf(s), action)), lastSync: undefined };
        }),

      simulate: (...bodies) => set((s) => changed(bodies.map(stamp).reduce(applyAction, worldOf(s)))),

      createListing: (input) => {
        const id = newListingId();
        get().act('donor', { type: 'create', id, input });
        return id;
      },

      resetDemo: async () => {
        set({ listings: [], volunteers: VOLUNTEERS, ...FRESH_PHONE, lastSync: undefined });
        // Also clear what each demo phone had saved for itself.
        const keys = await AsyncStorage.getAllKeys();
        await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith(PHONE_KEY)));
      },
    }),
    {
      name: SHARED_KEY,
      version: 2,
      // Demo data only: start fresh when the stored shape is from an older build.
      migrate: () => ({}) as Saved,
      storage,
      partialize: (s) => ({
        listings: s.listings,
        volunteers: s.volunteers,
        language: s.language,
        recipientId: s.recipientId,
        offline: s.offline,
        queue: s.queue,
      }),
    },
  ),
);

// Web: when another phone changes the donation data, pick it up straight away.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (e) => {
    if (e.key === SHARED_KEY) void useAppStore.persist.rehydrate();
  });
}

/** What one role's phone shows: shared data plus that role's own unsent actions. */
export function useRoleView(role: Role) {
  const listings = useAppStore((s) => s.listings);
  const volunteers = useAppStore((s) => s.volunteers);
  const recipients = useAppStore((s) => s.recipients);
  const queue = useAppStore((s) => s.queue);
  return useMemo(() => {
    const own = queue.filter((q) => q.role === role).map((q) => q.action);
    const world = own.reduce(applyAction, worldOf({ listings, volunteers, recipients }));
    return { ...world, isPending: (id: string) => own.some((a) => a.id === id) };
  }, [listings, volunteers, recipients, queue, role]);
}
