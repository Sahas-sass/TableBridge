import { StyleSheet, View } from 'react-native';

import type { Listing, ListingStatus } from '@/core';
import { colors, font, radius, space } from '@/theme';

import { Text } from './Text';

const STEPS: { status: ListingStatus; label: string }[] = [
  { status: 'awaitingRecipient', label: 'Listed' },
  { status: 'matching', label: 'Recipient confirmed' },
  { status: 'matched', label: 'Volunteer matched' },
  { status: 'collected', label: 'Collected' },
  { status: 'delivered', label: 'Delivered' },
];

/** Plain-language status, as the hotel reads it. */
export const STATUS_TITLE: Record<ListingStatus, string> = {
  blocked: 'Not sent: unsafe food',
  awaitingRecipient: 'Finding a recipient',
  matching: 'Finding a volunteer',
  escalated: 'Widening the search',
  matched: 'Volunteer assigned',
  collected: 'Collected',
  delivered: 'Delivered',
  unmatched: 'No match tonight',
  expired: 'Stopped: no longer safe',
};

/** `compact` hides the caption where the status is already written nearby. */
export function StatusSteps({ status, compact }: { status: ListingStatus; compact?: boolean }) {
  const idx = STEPS.findIndex((x) => x.status === (status === 'escalated' ? 'matching' : status));
  if (idx < 0) return null; // stopped or closed: no progress to show
  return (
    <View style={{ marginBottom: space.lg }} accessible accessibilityLabel={`${STEPS[idx].label}, step ${idx + 1} of ${STEPS.length}`}>
      <View style={s.bar}>
        {STEPS.map((x, i) => (
          <View key={x.status} style={[s.part, i < idx && { backgroundColor: colors.accent }, i === idx && s.now]} />
        ))}
      </View>
      {compact ? null : (
        <View style={s.caption}>
          <Text style={s.label}>{STEPS[idx].label}</Text>
          <Text style={s.count}>{idx + 1} of {STEPS.length}</Text>
        </View>
      )}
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
  bar: { flexDirection: 'row', gap: 4 },
  part: { flex: 1, height: 10, borderRadius: radius.pill, backgroundColor: colors.border },
  now: { backgroundColor: colors.lime, borderWidth: 2, borderColor: colors.accent },
  caption: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.sm },
  label: { color: colors.text, fontSize: font.small, fontWeight: '600' },
  count: { color: colors.textMuted, fontSize: font.small },
  tlRow: { flexDirection: 'row', gap: space.md, paddingVertical: 4 },
  tlTime: { color: colors.textMuted, fontSize: font.small, width: 56 },
  tlLabel: { color: colors.text, fontSize: font.small, flex: 1 },
});
