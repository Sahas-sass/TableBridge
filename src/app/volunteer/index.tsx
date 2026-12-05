import { Stack, router } from 'expo-router';

import { DonationCard } from '@/components/DonationCard';
import { Hero } from '@/components/Hero';
import { Body, Card, Label, Screen } from '@/components/ui';
import { checkFoodSafety, scoreVolunteer, teamCanCarry, type Listing } from '@/core';
import { CURRENT_VOLUNTEER_ID, DONORS } from '@/data/seed';
import { useRoleView } from '@/store/useAppStore';

export default function VolunteerFeed() {
  const { listings, volunteers, recipients } = useRoleView('volunteer');
  const me = volunteers.find((v) => v.id === CURRENT_VOLUNTEER_ID)!;
  const squad = volunteers.filter((v) => v.id === me.id || (v.available && !!me.squadId && v.squadId === me.squadId));
  const open = listings.filter((l) => l.status === 'matching');
  // Includes missions taken by other riders, so the demo can follow them from this phone.
  const active = listings.filter((l) => l.volunteerId && (l.status === 'matched' || l.status === 'collected'));

  const load = (l: Listing) => [
    { label: 'Trays', value: l.containers },
    { label: 'Weight', value: `${l.weightKg} kg` },
  ];
  const openMission = (l: Listing) => router.push(`/volunteer/mission/${l.id}`);

  return (
    <Screen
      hero={
        <Hero
          icon="mission"
          name={me.name}
          place={`${me.vehicle[0].toUpperCase()}${me.vehicle.slice(1)} rider, ${me.xp} points`}
          headline={active.length ? 'Mission in progress' : open.length ? 'Food to rescue nearby' : 'Ready when you are'}
        />
      }
    >
      <Stack.Screen options={{ headerShown: false }} />

      {active.map((l) => {
        const rider = volunteers.find((v) => v.id === l.volunteerId)!;
        const mine = rider.id === me.id;
        const late = l.status === 'collected' && checkFoodSafety(l).minutesRemaining <= 0;
        const next = l.status === 'matched' ? DONORS.find((d) => d.id === l.donorId) : recipients.find((r) => r.id === l.recipientId);
        return (
          <DonationCard
            key={l.id}
            title={late ? 'Stop: food expired' : l.status === 'matched' ? 'Go to the hotel for pickup' : 'Deliver the meals'}
            detail={mine ? `${next?.name}, ${next?.area}` : `Demo: ${rider.name} took this mission`}
            stats={[{ label: 'Portions', value: l.portions }, ...load(l)]}
            status={l.status}
            action={mine ? 'Continue mission' : `Follow ${rider.name}`}
            onPress={() => openMission(l)}
          />
        );
      })}

      {open.map((l) => {
        const donor = DONORS.find((d) => d.id === l.donorId)!;
        const m = scoreVolunteer(me, l, donor);
        const home = recipients.find((r) => r.id === l.recipientId);
        const fit = m.fitsVehicle ? `Fits your ${me.vehicle}` : teamCanCarry(squad, l) ? 'Needs a squad partner' : 'Needs a bigger vehicle';
        return (
          <DonationCard
            key={l.id}
            title={donor.name}
            detail={`${donor.area} to ${home?.area}. ${fit}`}
            tag={`AI match ${m.score}% (simulated)`}
            stats={[{ label: 'Distance', value: `${m.distanceKm.toFixed(1)} km` }, ...load(l)]}
            action="View mission"
            onPress={() => openMission(l)}
          />
        );
      })}

      {active.length + open.length === 0 ? (
        <Card>
          <Label>No open missions</Label>
          <Body muted>You will get an alert when a nearby listing fits your vehicle.</Body>
        </Card>
      ) : null}
    </Screen>
  );
}
