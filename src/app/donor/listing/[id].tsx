import { Stack, useLocalSearchParams } from 'expo-router';

import { HandoverReceipt } from '@/components/HandoverReceipt';
import { MatchReasons } from '@/components/MatchCard';
import { QRHandover } from '@/components/QRHandover';
import { STATUS_TITLE, StatusSteps, Timeline } from '@/components/StatusTimeline';
import { Body, Button, Card, Gap, Label, Screen, Title } from '@/components/ui';
import { ESCALATED_RADIUS_KM, MAX_VOLUNTEER_RADIUS_KM, checkFoodSafety, distanceKm, escalationCandidates, etaMinutes, rankVolunteers } from '@/core';
import { DONORS } from '@/data/seed';
import { clock } from '@/format';
import { useAppStore, useRoleView } from '@/store/useAppStore';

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
  const safeUntil = clock(checkFoodSafety(listing).safeUntil);

  // One line on what is happening, one on what the hotel has to do.
  const rider = volunteer && `${volunteer.name} (${volunteer.vehicle})`;
  const now = {
    awaitingRecipient: { what: `Asking ${recipient?.name} if it suits them.`, todo: `Keep the trays sealed and at temperature. Safe until ${safeUntil}.` },
    matching: { what: `${recipient?.name} said yes.`, todo: `We are finding a volunteer. Keep the trays sealed. Safe until ${safeUntil}.` },
    matched: {
      what: `${rider} is about ${volunteer ? etaMinutes(distanceKm(volunteer.location, donor.location)) : 0} min away.`,
      todo: `Have ${listing.containers} trays at the service entrance and show this code.`,
    },
    collected: { what: `${rider} has your trays.`, todo: 'Nothing more for you to do.' },
    delivered: { what: `${recipient?.name} received ${listing.portions} meals.`, todo: 'Thank you. Nothing more for you to do.' },
  }[listing.status as string];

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
        {listing.status === 'unmatched' && listing.collectedAt ? 'Not delivered' : STATUS_TITLE[listing.status]}
      </Title>
      {listing.status !== 'blocked' ? <StatusSteps status={listing.status} /> : null}

      {listing.status === 'blocked' ? (
        <Card tone="danger">
          <Label>Blocked by safety rules</Label>
          {listing.safetyIssues.map((i) => <Body key={i}>✕ {i}</Body>)}
        </Card>
      ) : null}

      {now ? (
        <Card>
          <Body style={{ fontWeight: '700' }}>{now.what}</Body>
          <Body>{now.todo}</Body>
        </Card>
      ) : null}

      {listing.status === 'matched' ? (
        <Card tone="accent">
          <QRHandover listing={listing} stage="pickup" />
        </Card>
      ) : null}

      {listing.collectedAt ? (
        <HandoverReceipt listing={listing} donor={donor} volunteer={volunteer} recipient={recipient} />
      ) : null}

      {listing.status === 'expired' ? (
        <Card tone="danger">
          <Label>{listing.collectedAt ? 'Stopped after it left your kitchen' : 'Stopped for safety'}</Label>
          {listing.safetyIssues.map((i) => <Body key={i}>✕ {i}</Body>)}
          <Body muted>
            {listing.collectedAt
              ? 'It was not served. Nothing for you to do.'
              : 'This food must not be served. Follow your kitchen’s disposal procedure.'}
          </Body>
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
            {listing.collectedAt
              ? 'The volunteer could not continue safely, so the food was not delivered. Your handover was safe.'
              : recipient
                ? 'We could not find a volunteer in time. The recipient has been told that nothing is coming.'
                : 'No recipient could accept this food tonight.'}
          </Body>
          {listing.collectedAt ? null : <Body muted>Please follow your kitchen’s normal procedure for the trays.</Body>}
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
