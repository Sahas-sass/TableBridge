import { Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, Label, Screen, Title } from '@/components/ui';
import { BADGES, IMPACT_FACTORS, co2Avoided } from '@/core';
import { CURRENT_VOLUNTEER_ID } from '@/data/seed';
import { useShallow } from 'zustand/react/shallow';

import { useAppStore } from '@/store/useAppStore';
import { colors, font, space } from '@/theme';

export default function Passport() {
  const me = useAppStore((s) => s.volunteers.find((v) => v.id === CURRENT_VOLUNTEER_ID)!);
  const delivered = useAppStore(useShallow((s) =>
    s.listings.filter((l) => l.status === 'delivered' && (l.volunteerId === me.id || l.squadMemberIds.includes(me.id)))),
  );
  const meals = delivered.reduce((a, l) => a + l.portions, 0);
  const kg = delivered.reduce((a, l) => a + l.weightKg, 0);

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Impact Passport' }} />
      <Title sub={`${me.name} · ${me.xp} XP`}>Your impact</Title>

      <Card>
        <Label>This prototype session</Label>
        <View style={s.stats}>
          <Stat n={meals} label="Meals saved" />
          <Stat n={kg} label="kg food" />
          <Stat n={co2Avoided(kg)} label="kg CO₂e*" />
          <Stat n={me.verifiedHours} label="Verified hrs" />
        </View>
        <Body muted>*Assumed {IMPACT_FACTORS.co2ePerKgFood} kg CO₂e per kg food. Placeholder factor, source to be cited.</Body>
      </Card>

      <Card>
        <Label>Badges</Label>
        {BADGES.map((b) => {
          const has = me.badges.includes(b.id);
          return (
            <View key={b.id} style={{ paddingVertical: 6, opacity: has ? 1 : 0.45 }}>
              <Body style={{ fontWeight: '800' }}>{has ? '🏅' : '🔒'} {b.name}</Body>
              <Body muted>{b.description}</Body>
            </View>
          );
        })}
      </Card>

      <Button title="Download verified volunteer certificate (demo)" variant="secondary" onPress={() => {}} disabled={me.verifiedHours === 0} />
    </Screen>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <View style={s.stat}>
      <Text style={s.n}>{n}</Text>
      <Text style={s.l}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: space.md },
  stat: { alignItems: 'center', flex: 1 },
  n: { color: colors.accent, fontSize: 28, fontWeight: '900' },
  l: { color: colors.textMuted, fontSize: font.tiny, textAlign: 'center' },
});
