// Stress / exception scenarios for usability test #2 (brief, section 06).

import { Stack, router } from 'expo-router';

import { Body, Button, Card, Label, Screen, Title } from '@/components/ui';
import { CURRENT_DONOR_ID } from '@/data/seed';
import { useAppStore } from '@/store/useAppStore';

export default function Exceptions() {
  const { createListing, markUnmatched, recipientAccept, setOffline, offline } = useAppStore();

  const unsafe = () => {
    const l = createListing({
      donorId: CURRENT_DONOR_ID,
      portions: 30,
      containers: 2,
      weightKg: 8,
      tags: ['halal'],
      cookedAt: new Date(Date.now() - 4.5 * 3600_000).toISOString(),
      holdingTempC: 35,
      sealed: false,
    });
    router.push(`/donor/listing/${l.id}`);
  };

  const noVolunteer = () => {
    const l = createListing({
      donorId: CURRENT_DONOR_ID,
      portions: 40,
      containers: 3,
      weightKg: 12,
      tags: ['halal', 'lowSpice'],
      cookedAt: new Date(Date.now() - 3600_000).toISOString(),
      holdingTempC: 65,
      sealed: true,
    });
    recipientAccept(l.id);
    markUnmatched(l.id);
    router.push(`/donor/listing/${l.id}`);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Exception scenarios' }} />
      <Title sub="Use these in the stress-test session and record what testers do.">What if…</Title>

      <Card>
        <Label>1 · Unsafe listing</Label>
        <Body>Food cooked 4.5 h ago, held at 35°C, unsealed. Rules block it before any volunteer is pinged.</Body>
        <Button title="Run scenario" onPress={unsafe} />
      </Card>

      <Card>
        <Label>2 · No volunteer accepts</Label>
        <Body>After 15 min with no acceptance the listing is escalated: wider radius, partner NGO alert, donor told honestly.</Body>
        <Button title="Run scenario" onPress={noVolunteer} />
      </Card>

      <Card>
        <Label>3 · Poor connectivity</Label>
        <Body>Actions are queued on the phone; recipient falls back to SMS.</Body>
        <Button title={offline ? 'Turn connectivity back on' : 'Simulate poor connectivity'} variant="secondary" onPress={() => setOffline(!offline)} />
        <Button title="See SMS fallback" variant="ghost" onPress={() => router.push('/recipient/sms-preview')} />
      </Card>
    </Screen>
  );
}
