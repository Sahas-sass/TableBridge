import { Stack, router } from 'expo-router';

import { DonationCard } from '@/components/DonationCard';
import { Hero } from '@/components/Hero';
import { STATUS_TITLE } from '@/components/StatusTimeline';
import { Body, Button, Card, Label, Screen } from '@/components/ui';
import type { ListingStatus } from '@/core';
import { CURRENT_DONOR_ID, DONORS } from '@/data/seed';
import { useRoleView } from '@/store/useAppStore';

/** The home is named only once it has said yes. */
const CONFIRMED: ListingStatus[] = ['matching', 'escalated', 'matched', 'collected', 'delivered'];

export default function DonorHome() {
  const donor = DONORS.find((d) => d.id === CURRENT_DONOR_ID)!;
  const { listings, recipients, isPending } = useRoleView('donor');
  const mine = listings.filter((l) => l.donorId === donor.id);

  return (
    <Screen
      hero={
        <Hero icon="account" name={donor.managerName} place={`${donor.name}, ${donor.area}`} headline="Surplus tonight?">
          <Button title="List surplus food" variant="lime" onPress={() => router.dismissTo('/donor/new-listing')} accessibilityHint="Takes under a minute" />
        </Hero>
      }
    >
      <Stack.Screen options={{ headerShown: false }} />
      {mine.length === 0 ? (
        <Card>
          <Label>Nothing listed yet</Label>
          <Body muted>List your untouched trays and follow them here until they are delivered.</Body>
        </Card>
      ) : null}
      {mine.map((l) => (
        <DonationCard
          key={l.id}
          title={isPending(l.id) ? 'Saved, not sent yet' : STATUS_TITLE[l.status]}
          detail={(CONFIRMED.includes(l.status) && recipients.find((r) => r.id === l.recipientId)?.name) || `Listing ${l.id}`}
          stats={[
            { label: 'Portions', value: l.portions },
            { label: 'Trays', value: l.containers },
            { label: 'Weight', value: `${l.weightKg} kg` },
          ]}
          status={l.status}
          action="Open"
          onPress={() => router.push(`/donor/listing/${l.id}`)}
        />
      ))}
    </Screen>
  );
}
