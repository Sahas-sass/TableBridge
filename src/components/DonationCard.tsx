// One donation at a glance: who, the numbers that matter, and how far it has got.
// Used by donors (their listings) and volunteers (missions).

import { StyleSheet, View } from 'react-native';

import type { ListingStatus } from '@/core';
import { colors, font, radius, space } from '@/theme';

import { StatusSteps } from './StatusTimeline';
import { Text } from './Text';
import { Button, Card } from './ui';

export function Stats({ items }: { items: { label: string; value: string | number }[] }) {
  return (
    <View style={s.stats}>
      {items.map((i) => (
        <View key={i.label} style={{ flex: 1 }}>
          <Text style={s.statLabel}>{i.label}</Text>
          <Text style={s.statValue}>{i.value}</Text>
        </View>
      ))}
    </View>
  );
}

export function DonationCard({ title, detail, tag, stats, status, action, onPress }: {
  title: string;
  detail: string;
  tag?: string;
  stats: { label: string; value: string | number }[];
  status?: ListingStatus;
  action: string;
  onPress: () => void;
}) {
  return (
    <Card>
      <Text style={s.title}>{title}</Text>
      <Text style={s.detail}>{detail}</Text>
      <Stats items={stats} />
      {status ? <StatusSteps status={status} compact /> : null}
      {tag ? <Text style={s.tag}>{tag}</Text> : null}
      <Button title={action} variant="secondary" onPress={onPress} />
    </Card>
  );
}

const s = StyleSheet.create({
  title: { color: colors.text, fontSize: font.heading, fontWeight: '700' },
  detail: { color: colors.textMuted, fontSize: font.small, marginTop: 2 },
  stats: { flexDirection: 'row', gap: space.md, marginVertical: space.lg },
  statLabel: { color: colors.textMuted, fontSize: font.small },
  statValue: { color: colors.text, fontSize: font.body, fontWeight: '700', marginTop: 2 },
  tag: { alignSelf: 'flex-start', color: colors.onAccent, backgroundColor: colors.text, fontSize: font.small, fontWeight: '600', paddingHorizontal: space.md, paddingVertical: 6, borderRadius: radius.pill, overflow: 'hidden', marginBottom: space.lg },
});
