import { Stack, useLocalSearchParams } from 'expo-router';

import { MatchReasons } from '@/components/MatchCard';
import { QRHandover } from '@/components/QRHandover';
import { STATUS_TITLE, StatusSteps, Timeline } from '@/components/StatusTimeline';
import { Body, Button, Card, Gap, Label, Screen, Title } from '@/components/ui';
import { ESCALATED_RADIUS_KM, MAX_VOLUNTEER_RADIUS_KM, checkFoodSafety, escalationCandidates, rankVolunteers } from '@/core';
import { DONORS } from '@/data/seed';
import { useAppStore, useRoleView } from '@/store/useAppStore';

const clock = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function DonorListing() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { listings, volunteers, recipients, isPending } = useRoleView('donor');
  const simulate = useAppStore((s) => s.simulate);
  const listing = listings.find((l) => l.id === id);

  if (!listing) return <Screen><Body>Listing not found.</Body></Screen>;
  const donor = DONORS.find((d) => d.id === listing.donorId)!;
  const recipient = recipients.find((r) => r.id === listing.recipientId);
  const volunteer = volunteers.find((v) => v.id === listing.volunteerId);
  const top = rankVolunteers(volunteers, listing, donor).slice(0, 3);
  const backup = escalationCandidates(volunteers, listing, donor)[0];
  const safeUntil = new Date(checkFoodSafety(listing).safeUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Listed without a connection: nobody has been asked yet, so do not show any matching.
  if (isPending(listing.id) && listing.status !== 'blocked') {
    return (
      <Screen>
        <Stack.Screen options={{ title: `Listing ${listing.id}` }} />
        <Title sub={`${listing.portions} portions in ${listing.containers} trays, ${listing.weightKg} kg`}>Saved, not sent yet</Title>
        <Card>
          <Body>This listing is stored on your phone. It goes out as soon as you are back online.</Body>
          <Body muted>Keep the trays sealed and at temperature. Safe until {safeUntil}.</Body>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: `Listing ${listing.id}` }} />
      <Title sub={`${listing.portions} portions in ${listing.containers} trays, ${listing.weightKg} kg`}>
        {STATUS_TITLE[listing.status]}
      </Title>
      {listing.status !== 'blocked' ? <StatusSteps status={listing.status} /> : null}

      {listing.status === 'blocked' ? (
        <Card tone="danger">
          <Label>Blocked by safety rules</Label>
          {listing.safetyIssues.map((i) => <Body key={i}>✕ {i}</Body>)}
        </Card>
      ) : null}

      {listing.collectedAt ? (
        <Card tone="accent">
          <Label>Safe handover receipt</Label>
          <Body>
            {listing.holdingTempC}°C and sealed when {volunteer?.name.replace(/\.$/, '')} collected it at {clock(listing.collectedAt)}.
          </Body>
          <Body muted>Responsibility moved to the volunteer at the scan.</Body>
          {listing.status === 'expired' ? (
            <>
              <Gap h={8} />
              <Body>A problem came up after it left your kitchen, so it was not served. Nothing for you to do.</Body>
            </>
          ) : null}
        </Card>
      ) : null}

      {listing.status === 'expired' ? (
        <Card tone="danger">
          <Label>Stopped for safety</Label>
          {listing.safetyIssues.map((i) => <Body key={i}>✕ {i}</Body>)}
          {listing.collectedAt ? null : <Body muted>This food must not be served. Follow your kitchen’s disposal procedure.</Body>}
        </Card>
      ) : null}

      {listing.status === 'escalated' ? (
        <Card tone="accent">
          <Label>No one nearby accepted in 15 min</Label>
          <Body>✓ Search widened from {MAX_VOLUNTEER_RADIUS_KM} km to {ESCALATED_RADIUS_KM} km</Body>
          <Body>✓ {recipient?.name ?? 'The recipient'} told that we are still looking</Body>
          <Body muted>Nothing for you to do. Keep the trays sealed and at temperature. Safe until {safeUntil}.</Body>
          <Gap />
          {backup ? (
            <>
              <Body>Now asking: {backup.volunteer.name}, {backup.volunteer.vehicle}, about {backup.etaMin} min away</Body>
              <Gap h={8} />
              <Button
                title={`Simulate: ${backup.volunteer.name} accepts`}
                onPress={() => simulate({ type: 'volunteerAccept', id: listing.id, volunteerId: backup.volunteer.id })}
              />
            </>
          ) : (
            <Body>No one in the wider area has a vehicle big enough.</Body>
          )}
          <Button title="Simulate: still nobody" variant="secondary" onPress={() => simulate({ type: 'closeUnmatched', id: listing.id })} />
        </Card>
      ) : null}

      {listing.status === 'unmatched' ? (
        <Card>
          <Label>Closed for tonight</Label>
          <Body>
            {recipient
              ? 'We could not find a volunteer in time. The recipient has been told that nothing is coming.'
              : 'No recipient could accept this food tonight.'}
          </Body>
          <Body muted>Please follow your kitchen’s normal procedure for the trays.</Body>
        </Card>
      ) : null}

      {recipient && listing.status !== 'unmatched' && listing.status !== 'expired' ? (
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
              {m.volunteer.name}, {m.volunteer.vehicle}, {m.etaMin} min away ({m.score}%)
            </Body>
          ))}
        </Card>
      ) : null}

      {listing.status === 'matching' ? (
        <Button
          title="Simulate: nobody accepts in 15 min"
          variant="ghost"
          onPress={() => simulate({ type: 'escalate', id: listing.id })}
        />
      ) : null}

      {listing.status === 'matched' && volunteer ? (
        <Card tone="accent">
          <Label>Volunteer on the way: {volunteer.name}</Label>
          <QRHandover listing={listing} stage="pickup" />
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
    </Screen>
  );
}
