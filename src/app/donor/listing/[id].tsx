import { Stack, router, useLocalSearchParams } from 'expo-router';

import { MatchReasons } from '@/components/MatchCard';
import { QRHandover } from '@/components/QRHandover';
import { StatusSteps, Timeline } from '@/components/StatusTimeline';
import { Body, Button, Card, Label, Screen, Title } from '@/components/ui';
import { rankVolunteers } from '@/core';
import { DONORS } from '@/data/seed';
import { useAppStore, useListing } from '@/store/useAppStore';

export default function DonorListing() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const listing = useListing(id);
  const volunteers = useAppStore((s) => s.volunteers);
  const recipients = useAppStore((s) => s.recipients);

  if (!listing) return <Screen><Body>Listing not found.</Body></Screen>;
  const donor = DONORS.find((d) => d.id === listing.donorId)!;
  const recipient = recipients.find((r) => r.id === listing.recipientId);
  const volunteer = volunteers.find((v) => v.id === listing.volunteerId);
  const top = rankVolunteers(volunteers, listing, donor).slice(0, 3);

  return (
    <Screen>
      <Stack.Screen options={{ title: `Listing ${listing.id}` }} />
      <Title sub={`${listing.portions} portions · ${listing.containers} trays · ${listing.weightKg} kg`}>
        {statusTitle(listing.status)}
      </Title>
      {listing.status !== 'blocked' ? <StatusSteps status={listing.status} /> : null}

      {listing.status === 'blocked' ? (
        <Card tone="danger">
          <Label>Blocked by safety rules</Label>
          {listing.safetyIssues.map((i) => <Body key={i}>✕ {i}</Body>)}
        </Card>
      ) : null}

      {recipient ? (
        <Card>
          <Label>Recipient</Label>
          <Body>{recipient.name} ({recipient.area})</Body>
          <Body muted>{listing.status === 'awaitingRecipient' ? 'Waiting for pre-confirmation…' : 'Confirmed meal count & dietary fit'}</Body>
        </Card>
      ) : null}

      {listing.status === 'matching' && top.length ? (
        <Card>
          <Label>Notifying best-fit volunteers (simulated)</Label>
          {top.map((m) => (
            <Body key={m.volunteer.id}>
              {m.score}% · {m.volunteer.name} · {m.volunteer.vehicle} · {m.etaMin} min
            </Body>
          ))}
        </Card>
      ) : null}

      {listing.status === 'matched' && volunteer ? (
        <Card tone="accent">
          <Label>Volunteer on the way: {volunteer.name}</Label>
          <QRHandover listing={listing} stage="pickup" />
        </Card>
      ) : null}

      {listing.status === 'collected' || listing.status === 'delivered' ? (
        <Card tone="accent">
          <Label>Handover receipt</Label>
          <Body>Collected at {new Date(listing.collectedAt!).toLocaleTimeString()} by {volunteer?.name}.</Body>
          <Body muted>Food left your kitchen sealed and within its safe window. Responsibility moved to the volunteer at scan time. (Legal wording to be reviewed.)</Body>
        </Card>
      ) : null}

      {listing.status === 'matching' && top[0] ? (
        <Card>
          <MatchReasons score={top[0].score} reasons={top[0].reasons} />
        </Card>
      ) : null}

      <Card>
        <Label>History</Label>
        <Timeline listing={listing} />
      </Card>
      <Button title="Back to guided demo" variant="secondary" onPress={() => router.push('/demo')} />
    </Screen>
  );
}

function statusTitle(s: string) {
  return (
    {
      blocked: 'Not broadcast',
      awaitingRecipient: 'Finding a recipient',
      matching: 'Finding a volunteer',
      matched: 'Volunteer assigned',
      collected: 'Collected',
      delivered: 'Delivered 🎉',
      unmatched: 'No match: escalated',
      expired: 'Expired',
    } as Record<string, string>
  )[s] ?? s;
}
