import { Stack, router } from 'expo-router';

import { Body, Button, Card, Label, Row, Screen, Title } from '@/components/ui';
import { scoreVolunteer } from '@/core';
import { CURRENT_VOLUNTEER_ID, DONORS } from '@/data/seed';
import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme';

export default function VolunteerFeed() {
  const me = useAppStore((s) => s.volunteers.find((v) => v.id === CURRENT_VOLUNTEER_ID)!);
  const listings = useAppStore((s) => s.listings);
  const open = listings.filter((l) => l.status === 'matching');
  const mine = listings.filter((l) => l.volunteerId === me.id && (l.status === 'matched' || l.status === 'collected'));

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Missions' }} />
      <Title sub={`${me.name} · ${me.vehicle} · ${me.xp} XP`}>Rescue missions</Title>
      <Row>
        <Button title="Impact Passport" variant="secondary" onPress={() => router.push('/volunteer/passport')} />
        <Button title="Leaderboard" variant="secondary" onPress={() => router.push('/volunteer/leaderboard')} />
      </Row>

      {mine.length ? <Label>Your active mission</Label> : null}
      {mine.map((l) => (
        <Card key={l.id} tone="accent">
          <Body style={{ fontWeight: '800' }}>{l.status === 'matched' ? 'Go to hotel for pickup' : 'Deliver to shelter'}</Body>
          <Button title="Continue mission" onPress={() => router.push(`/volunteer/mission/${l.id}`)} />
        </Card>
      ))}

      <Label>Near you now</Label>
      {open.length === 0 ? <Body muted>No open missions. You will get an alert when a nearby listing fits your vehicle.</Body> : null}
      {open.map((l) => {
        const donor = DONORS.find((d) => d.id === l.donorId)!;
        const m = scoreVolunteer(me, l, donor);
        return (
          <Card key={l.id}>
            <Body style={{ color: colors.accent, fontWeight: '900' }}>AI MATCH {m.score}% (simulated)</Body>
            <Body style={{ fontWeight: '800' }}>
              {l.containers} sealed trays ({l.weightKg} kg) · {m.fitsVehicle ? `fits 1 ${me.vehicle}` : 'needs a squad partner'}
            </Body>
            <Body muted>
              {donor.name} · {m.distanceKm.toFixed(1)} km · ~{m.etaMin} min
            </Body>
            <Button title="View mission" onPress={() => router.push(`/volunteer/mission/${l.id}`)} />
          </Card>
        );
      })}
    </Screen>
  );
}
