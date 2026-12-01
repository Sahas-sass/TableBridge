import { Stack, router } from 'expo-router';

import { Body, Button, Card, Label, Screen, Title } from '@/components/ui';
import { CURRENT_DONOR_ID, DONORS } from '@/data/seed';
import { useShallow } from 'zustand/react/shallow';

import { useAppStore } from '@/store/useAppStore';

export default function DonorHome() {
  const donor = DONORS.find((d) => d.id === CURRENT_DONOR_ID)!;
  const listings = useAppStore(useShallow((s) => s.listings.filter((l) => l.donorId === donor.id)));

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Donor' }} />
      <Title sub={`${donor.managerName} · ${donor.name}, ${donor.area}`}>Surplus tonight?</Title>
      <Button title="+ List surplus food" onPress={() => router.push('/donor/new-listing')} accessibilityHint="Takes under a minute" />

      <Label>Your listings</Label>
      {listings.length === 0 ? <Body muted>No listings yet.</Body> : null}
      {listings.map((l) => (
        <Card key={l.id}>
          <Body style={{ fontWeight: '800' }}>
            {l.portions} portions · {l.containers} trays · {l.weightKg} kg
          </Body>
          <Body muted>
            {l.id} · {l.status}
          </Body>
          <Button title="Open" variant="secondary" onPress={() => router.push(`/donor/listing/${l.id}`)} />
        </Card>
      ))}
    </Screen>
  );
}
