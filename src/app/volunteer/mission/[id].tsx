// Mission flow in one screen: details → accept (+ squad) → pickup scan → route → drop-off scan.

import { Stack, router, useLocalSearchParams } from 'expo-router';

import { HandoverCheck } from '@/components/HandoverCheck';
import { MatchReasons } from '@/components/MatchCard';
import { QRHandover } from '@/components/QRHandover';
import { StatusSteps } from '@/components/StatusTimeline';
import { Body, Button, Card, Gap, Label, Screen, Title } from '@/components/ui';
import { checkFoodSafety, distanceKm, etaMinutes, missionTeam, missionXp, rankVolunteers, scoreVolunteer, teamCanCarry } from '@/core';
import { CURRENT_VOLUNTEER_ID, DONORS } from '@/data/seed';
import { useAppStore, useRoleView } from '@/store/useAppStore';

export default function Mission() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { listings, volunteers, recipients, isPending } = useRoleView('volunteer');
  const act = useAppStore((s) => s.act);
  const simulate = useAppStore((s) => s.simulate);
  const listing = listings.find((l) => l.id === id);

  if (!listing) return <Screen><Body>Mission not found.</Body></Screen>;
  const me = volunteers.find((v) => v.id === CURRENT_VOLUNTEER_ID)!;
  const donor = DONORS.find((d) => d.id === listing.donorId)!;
  const recipient = recipients.find((r) => r.id === listing.recipientId);
  const match = scoreVolunteer(me, listing, donor);
  const safety = checkFoodSafety(listing);
  const squadmate = volunteers.find((v) => v.squadId === me.squadId && v.id !== me.id && v.available);
  const inSquad = listing.squadMemberIds.length > 0;
  const rider = volunteers.find((v) => v.id === listing.volunteerId) ?? me;
  const minutesLeft = Math.max(0, safety.minutesRemaining);
  // Capacity is checked for everyone riding, so a too-heavy load can never be accepted.
  const canCarry = teamCanCarry(missionTeam(volunteers, listing, me.id), listing);
  const squadWouldFit = !!squadmate && teamCanCarry([me, squadmate], listing);
  const bigger = rankVolunteers(volunteers, listing, donor).find((m) => m.fitsVehicle && m.volunteer.id !== me.id);
  const xpPreview = missionXp({ pickupVerified: true, dropoffVerified: true, squad: inSquad, safetyCheckIns: 1 });
  const legKm = recipient ? distanceKm(donor.location, recipient.location) : 0;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Mission' }} />
      <Title sub={`${listing.portions} portions in ${listing.containers} sealed trays, ${listing.weightKg} kg`}>
        {donor.name}
      </Title>
      <StatusSteps status={listing.status} />
      {rider.id !== me.id ? <Body muted>Demo: you are now following {rider.name} ({rider.vehicle}).</Body> : null}
      {isPending(listing.id) ? (
        <Card>
          <Body>✓ Saved on this phone. You can keep going: it will be sent when you are back online.</Body>
        </Card>
      ) : null}

      <Card>
        <Label>Route</Label>
        <Body muted>Pick up from the service entrance</Body>
        <Body>{donor.name}, {donor.area}</Body>
        <Gap h={8} />
        <Body muted>Deliver to</Body>
        <Body>{recipient ? `${recipient.name}, ${recipient.area}` : 'Pre-confirmed shelter'}</Body>
        <Gap h={8} />
        <Body muted>
          {legKm.toFixed(1)} km between them, about {etaMinutes(legKm)} min. Food is safe for {Math.floor(minutesLeft / 60)}h {minutesLeft % 60}m.
        </Body>
        <Body muted>Exact addresses are shown only after you accept (privacy).</Body>
      </Card>

      {listing.status === 'matching' ? (
        <>
          <Card>
            <MatchReasons score={match.score} reasons={match.reasons} />
          </Card>
          {squadmate && (canCarry || squadWouldFit) ? (
            <Card>
              <Label>Squad mission (safer at night)</Label>
              <Body>
                {inSquad ? `✓ ${squadmate.name} joined. Both earn double points.` : `Invite ${squadmate.name} from your squad. Both earn double points.`}
              </Body>
              <Gap />
              {!inSquad ? <Button title={`Invite ${squadmate.name}`} variant="secondary" onPress={() => act('volunteer', { type: 'inviteSquad', id: listing.id, memberId: squadmate.id })} /> : null}
            </Card>
          ) : null}
          {canCarry ? (
            <Button
              title={`Accept mission (+${xpPreview} points)`}
              onPress={() => act('volunteer', { type: 'volunteerAccept', id: listing.id, volunteerId: me.id })}
            />
          ) : squadWouldFit ? (
            <Button title="Invite a squad partner to carry this load" disabled onPress={() => {}} />
          ) : (
            <Card tone="danger">
              <Label>Too heavy for you to carry safely</Label>
              <Body>
                {bigger
                  ? `${bigger.volunteer.name} has a ${bigger.volunteer.vehicle} that fits and has been asked instead.`
                  : 'No one nearby has a vehicle that fits. The search is being widened.'}
              </Body>
              <Gap h={8} />
              {bigger ? (
                <Button
                  title={`Simulate: ${bigger.volunteer.name} accepts`}
                  variant="secondary"
                  onPress={() => simulate({ type: 'volunteerAccept', id: listing.id, volunteerId: bigger.volunteer.id })}
                />
              ) : (
                <Button title="Widen the search" variant="secondary" onPress={() => simulate({ type: 'escalate', id: listing.id })} />
              )}
            </Card>
          )}
        </>
      ) : null}

      {listing.status === 'escalated' ? (
        <Card>
          <Label>Search widened</Label>
          <Body>Volunteers further away are being asked. Nothing for you to do.</Body>
        </Card>
      ) : null}

      {listing.status === 'matched' ? (
        <Card tone="accent">
          <Label>Step 1: collect at the hotel</Label>
          <Body>Ask the banquet manager to show the TableBridge QR.</Body>
          <QRHandover listing={listing} stage="pickup" />
          <HandoverCheck
            key="pickup"
            listing={listing}
            travelMin={etaMinutes(legKm)}
            confirmLabel="Scan hotel QR (simulated)"
            onConfirm={(reading) => act('volunteer', { type: 'pickup', id: listing.id, reading })}
          />
        </Card>
      ) : null}

      {listing.status === 'collected' ? (
        <Card tone="accent">
          <Label>Step 2: deliver</Label>
          <Body>Ride safely. No points for speed. Mid-route safety check-in is shared with your squad.</Body>
          <Gap h={8} />
          <QRHandover listing={listing} stage="dropoff" />
          <HandoverCheck
            key="dropoff"
            listing={listing}
            confirmLabel="Recipient scanned: complete (simulated)"
            onConfirm={(reading) => act('volunteer', { type: 'dropoff', id: listing.id, reading })}
          />
        </Card>
      ) : null}

      {listing.status === 'expired' ? (
        <Card tone="danger">
          <Label>Mission stopped for safety</Label>
          {listing.safetyIssues.map((i) => <Body key={i}>✕ {i}</Body>)}
          <Body muted>Do not serve this food. Stopping was the right call: it does not affect your record.</Body>
        </Card>
      ) : null}

      {listing.status === 'delivered' ? (
        <Card tone="accent">
          <Label>Mission complete</Label>
          <Body>
            {listing.portions} meals delivered and verified by both scans. +{xpPreview} points and 1 verified hour.
          </Body>
          <Button title="View Impact Passport" onPress={() => router.dismissTo(`/volunteer/passport?id=${rider.id}`)} />
        </Card>
      ) : null}
    </Screen>
  );
}
