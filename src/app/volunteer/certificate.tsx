import { Stack, useLocalSearchParams } from 'expo-router';

import { Stats } from '@/components/DonationCard';
import { LogoMark } from '@/components/icons';
import { Body, Card, Gap, Screen, Title } from '@/components/ui';
import { CURRENT_VOLUNTEER_ID } from '@/data/seed';
import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme';

export default function Certificate() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const volunteers = useAppStore((s) => s.volunteers);
  const me = volunteers.find((v) => v.id === id) ?? volunteers.find((v) => v.id === CURRENT_VOLUNTEER_ID)!;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Certificate' }} />
      <Card tone="accent">
        <LogoMark color={colors.accent} width={56} />
        <Gap h={20} />
        <Title sub="has volunteered to bring surplus food safely to community homes.">{me.name}</Title>
        <Stats
          items={[
            { label: 'Verified hours', value: me.verifiedHours },
            { label: 'Missions', value: me.record.missions },
          ]}
        />
        <Body muted>Certificate number</Body>
        <Body style={{ fontWeight: '700' }}>{`TB-${me.id.toUpperCase()}-${String(me.record.missions).padStart(3, '0')}`}</Body>
      </Card>
      <Body muted>
        Demo certificate, not valid as proof. Each mission counts as 1 hour, and only when both the hotel and the home scans are done.
      </Body>
    </Screen>
  );
}
