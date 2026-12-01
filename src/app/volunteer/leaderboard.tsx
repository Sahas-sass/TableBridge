import { Stack } from 'expo-router';

import { Body, Card, Label, Screen, Title } from '@/components/ui';
import { CURRENT_VOLUNTEER_ID } from '@/data/seed';
import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme';

export default function Leaderboard() {
  const volunteers = useAppStore((s) => s.volunteers);
  const ranked = [...volunteers].sort((a, b) => b.xp - a.xp);

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Leaderboard' }} />
      <Title sub="Ranked by verified missions (XP), never by speed or food volume.">This month</Title>
      <Card>
        <Label>Volunteers (synthetic)</Label>
        {ranked.map((v, i) => (
          <Body key={v.id} style={v.id === CURRENT_VOLUNTEER_ID ? { color: colors.accent, fontWeight: '800' } : undefined}>
            {i + 1}. {v.name} · {v.xp} XP · {v.verifiedHours} h
          </Body>
        ))}
      </Card>
    </Screen>
  );
}
