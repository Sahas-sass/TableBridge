import { Stack, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Stats } from '@/components/DonationCard';
import { Hero } from '@/components/Hero';
import { Icon } from '@/components/icons';
import { Body, Button, Card, Label, Screen } from '@/components/ui';
import { BADGES, IMPACT_FACTORS, co2Avoided, hasBadge } from '@/core';
import { CURRENT_VOLUNTEER_ID } from '@/data/seed';
import { useRoleView } from '@/store/useAppStore';
import { colors, radius, space } from '@/theme';

export default function Passport() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { listings, volunteers } = useRoleView('volunteer');
  const me = volunteers.find((v) => v.id === id) ?? volunteers.find((v) => v.id === CURRENT_VOLUNTEER_ID)!;
  const delivered = listings.filter(
    (l) => l.status === 'delivered' && (l.volunteerId === me.id || l.squadMemberIds.includes(me.id)),
  );
  const meals = delivered.reduce((a, l) => a + l.portions, 0);
  const kg = delivered.reduce((a, l) => a + l.weightKg, 0);

  return (
    <Screen hero={<Hero icon="impact" name={me.name} place={`Impact Passport, ${me.xp} points`} headline={`${meals} meals saved`} />}>
      <Stack.Screen options={{ headerShown: false }} />

      <Card>
        <Label>In this demo</Label>
        <Stats
          items={[
            { label: 'Food', value: `${kg} kg` },
            { label: 'CO₂e avoided*', value: `${co2Avoided(kg)} kg` },
            { label: 'Verified', value: `${me.verifiedHours} h` },
          ]}
        />
        <Body muted>*Assumes {IMPACT_FACTORS.co2ePerKgFood} kg CO₂e per kg of food, from global averages (FAO, 2013).</Body>
      </Card>

      <Card>
        <Label>Badges</Label>
        {BADGES.map((b) => {
          const has = hasBadge(b, me.record);
          const progress = `${Math.min(b.count(me.record), b.goal)} of ${b.goal}`;
          return (
            <View key={b.id} style={s.badge} accessible accessibilityLabel={`${b.name}, ${has ? 'earned' : progress}. ${b.description}`}>
              <View style={[s.icon, has && { backgroundColor: colors.accent }]}>
                <Icon name={has ? 'badge' : 'lock'} color={has ? colors.lime : colors.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Body style={{ fontWeight: '700' }}>{b.name}</Body>
                <Body muted>{b.description} {b.behaviour}</Body>
              </View>
              {has ? null : <Body muted>{progress}</Body>}
            </View>
          );
        })}
      </Card>

      <Button
        title="View volunteer certificate"
        variant="secondary"
        onPress={() => router.push(`/volunteer/certificate?id=${me.id}`)}
        disabled={me.verifiedHours === 0}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  icon: { width: 48, height: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceRaised },
});
