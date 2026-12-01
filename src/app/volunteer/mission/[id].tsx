// Mission flow in one screen: details → accept (+ squad) → pickup scan → route → drop-off scan.

import { Stack, router, useLocalSearchParams } from 'expo-router';

import { MatchReasons } from '@/components/MatchCard';
import { QRHandover } from '@/components/QRHandover';
import { StatusSteps } from '@/components/StatusTimeline';
import { Body, Button, Card, Gap, Label, Screen, Title } from '@/components/ui';
import { checkFoodSafety, distanceKm, etaMinutes, missionXp, scoreVolunteer } from '@/core';
import { CURRENT_VOLUNTEER_ID, DONORS } from '@/data/seed';
import { useAppStore, useListing } from '@/store/useAppStore';

export default function Mission() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const listing = useListing(id);
  const volunteers = useAppStore((s) => s.volunteers);
  const recipients = useAppStore((s) => s.recipients);
  const { volunteerAccept, inviteSquad, confirmPickup, confirmDropoff, offline } = useAppStore();

  if (!listing) return <Screen><Body>Mission not found.</Body></Screen>;
  const me = volunteers.find((v) => v.id === CURRENT_VOLUNTEER_ID)!;
  const donor = DONORS.find((d) => d.id === listing.donorId)!;
  const recipient = recipients.find((r) => r.id === listing.recipientId);
  const match = scoreVolunteer(me, listing, donor);
  const safety = checkFoodSafety(listing);
  const squadmate = volunteers.find((v) => v.squadId === me.squadId && v.id !== me.id && v.available);
  const inSquad = listing.squadMemberIds.length > 0;
  const xpPreview = missionXp({ pickupVerified: true, dropoffVerified: true, squad: inSquad, safetyCheckIns: 1 });
  const legKm = recipient ? distanceKm(donor.location, recipient.location) : 0;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Mission' }} />
      <Title sub={`${listing.portions} portions · ${listing.containers} sealed trays · ${listing.weightKg} kg`}>
        {donor.name}
      </Title>
      <StatusSteps status={listing.status} />

      <Card>
        <Label>Route</Label>
        <Body>📍 Pickup: {donor.name}, {donor.area} (service entrance)</Body>
        <Body>🏠 Drop-off: {recipient ? `${recipient.name}, ${recipient.area}` : 'pre-confirmed shelter'}</Body>
        <Body muted>
          Drop-off leg {legKm.toFixed(1)} km · ~{etaMinutes(legKm)} min · food safe for {Math.floor(safety.minutesRemaining / 60)}h {safety.minutesRemaining % 60}m
        </Body>
        <Body muted>Exact addresses are shown only after you accept (privacy).</Body>
      </Card>

      {listing.status === 'matching' ? (
        <>
          <Card>
            <MatchReasons score={match.score} reasons={match.reasons} />
          </Card>
          {squadmate ? (
            <Card>
              <Label>Squad mission (safer at night)</Label>
              <Body>
                {inSquad ? `✓ ${squadmate.name} joined. Both earn 2x XP.` : `Invite ${squadmate.name} from your squad. Both earn 2x XP.`}
              </Body>
              {!inSquad ? <Button title={`+ Invite ${squadmate.name}`} variant="secondary" onPress={() => inviteSquad(listing.id, squadmate.id)} /> : null}
            </Card>
          ) : null}
          <Button title={`Accept rescue mission (+${xpPreview} XP on delivery)`} onPress={() => volunteerAccept(listing.id, me.id)} />
        </>
      ) : null}

      {listing.status === 'matched' ? (
        <Card tone="accent">
          <Label>Step 1 · Collect at hotel</Label>
          <Body>Ask the banquet manager to show the TableBridge QR. Check trays are sealed.</Body>
          <QRHandover listing={listing} stage="pickup" />
          <Button title="Scan hotel QR (simulated)" onPress={() => confirmPickup(listing.id)} />
          {offline ? <Body muted>Offline: scan is stored on your phone and synced later.</Body> : null}
        </Card>
      ) : null}

      {listing.status === 'collected' ? (
        <Card tone="accent">
          <Label>Step 2 · Deliver</Label>
          <Body>Ride safely. No points for speed. Mid-route safety check-in is shared with your squad.</Body>
          <Gap h={8} />
          <QRHandover listing={listing} stage="dropoff" />
          <Button title="Recipient scanned: complete (simulated)" onPress={() => confirmDropoff(listing.id)} />
        </Card>
      ) : null}

      {listing.status === 'delivered' ? (
        <Card tone="accent">
          <Label>Mission complete</Label>
          <Body>
            {listing.portions} meals delivered and verified by both scans. +{xpPreview} XP, +1 verified hour.
          </Body>
          <Button title="View Impact Passport" onPress={() => router.push('/volunteer/passport')} />
        </Card>
      ) : null}
    </Screen>
  );
}
