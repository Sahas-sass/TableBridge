import { Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Body, Screen, Title } from '@/components/ui';
import { CURRENT_VOLUNTEER_ID } from '@/data/seed';
import { useAppStore } from '@/store/useAppStore';
import { colors, radius, space } from '@/theme';

export default function Leaderboard() {
  const volunteers = useAppStore((s) => s.volunteers);
  // Not by points: squads earn double, which would push solo riders down.
  const ranked = [...volunteers].sort((a, b) => b.record.missions - a.record.missions);

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Ranks' }} />
      <Title sub="Ranked by verified missions, never by speed or amount of food. Fictional volunteers.">This month</Title>
      {ranked.map((v, i) => (
        <View key={v.id} style={[s.row, v.id === CURRENT_VOLUNTEER_ID && { backgroundColor: colors.accentSoft }]}>
          <Body style={s.rank}>{i + 1}</Body>
          <View style={{ flex: 1 }}>
            <Body style={{ fontWeight: '700' }}>{v.id === CURRENT_VOLUNTEER_ID ? `${v.name} (you)` : v.name}</Body>
            <Body muted>{v.xp} points</Body>
          </View>
          <Body style={{ fontWeight: '700' }}>{v.record.missions} {v.record.missions === 1 ? 'mission' : 'missions'}</Body>
        </View>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, paddingHorizontal: space.lg, borderRadius: radius.md },
  rank: { width: 24, color: colors.accent, fontWeight: '700' },
});
