import { StyleSheet, Text, View } from 'react-native';

import type { Listing, ListingStatus } from '@/core';
import { colors, font, space } from '@/theme';

const STEPS: { key: ListingStatus[]; label: string }[] = [
  { key: ['awaitingRecipient'], label: 'Listed' },
  { key: ['matching'], label: 'Recipient confirmed' },
  { key: ['matched'], label: 'Volunteer matched' },
  { key: ['collected'], label: 'Collected' },
  { key: ['delivered'], label: 'Delivered' },
];

const ORDER: ListingStatus[] = ['awaitingRecipient', 'matching', 'matched', 'collected', 'delivered'];

export function StatusSteps({ status }: { status: ListingStatus }) {
  const idx = ORDER.indexOf(status);
  return (
    <View style={s.steps} accessibilityLabel={`Progress: step ${idx + 1} of ${STEPS.length}`}>
      {STEPS.map((st, i) => (
        <View key={st.label} style={s.step}>
          <View style={[s.dot, i <= idx && { backgroundColor: colors.accent, borderColor: colors.accent }]} />
          <Text style={[s.stepText, i <= idx && { color: colors.text }]} numberOfLines={2}>
            {st.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function Timeline({ listing }: { listing: Listing }) {
  return (
    <View>
      {listing.timeline.map((t, i) => (
        <View key={i} style={s.tlRow}>
          <Text style={s.tlTime}>{new Date(t.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
          <Text style={s.tlLabel}>{t.label}</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  steps: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: space.md },
  step: { flex: 1, alignItems: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.border, marginBottom: space.xs },
  stepText: { color: colors.textMuted, fontSize: 11, textAlign: 'center' },
  tlRow: { flexDirection: 'row', gap: space.md, paddingVertical: 4 },
  tlTime: { color: colors.textMuted, fontSize: font.small, width: 56 },
  tlLabel: { color: colors.text, fontSize: font.small, flex: 1 },
});
