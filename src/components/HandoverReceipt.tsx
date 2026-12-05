// The donor's proof of a safe handover. It stays visible whatever happens to the food afterwards.

import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';

import type { Donor, Listing, Recipient, Volunteer } from '@/core';
import { clock } from '@/format';
import { colors, font, space } from '@/theme';

import { Text } from './Text';
import { Body, Button, Card, Gap, Label } from './ui';

export function HandoverReceipt({ listing: l, donor, volunteer, recipient }: {
  listing: Listing;
  donor: Donor;
  volunteer?: Volunteer;
  recipient?: Recipient;
}) {
  const [note, setNote] = useState('');
  const rows = [
    ['Food', `${l.portions} portions, ${l.containers} trays, ${l.weightKg} kg`],
    ['Cooked', clock(l.cookedAt)],
    ['Collected', clock(l.collectedAt!)],
    ['At pickup', `${l.holdingTempC}°C, sealed`],
    ['Volunteer', volunteer?.name ?? ''],
    ['For', recipient?.name ?? ''],
    ...(l.deliveredAt ? [['Received', clock(l.deliveredAt)]] : []),
    ['Reference', l.id],
  ];

  const share = async () => {
    const message = [`Safe handover receipt (demo), ${donor.name}`, ...rows.map(([k, v]) => `${k}: ${v}`)].join('\n');
    try {
      await Share.share({ message });
    } catch (e) {
      if ((e as Error).name === 'AbortError') return; // closed the share sheet
      // This browser cannot share, so copy the text instead.
      const copied = await Clipboard.setStringAsync(message).catch(() => false);
      setNote(copied ? 'Receipt copied. Paste it into a message.' : 'This browser cannot share. Take a screenshot instead.');
    }
  };

  return (
    <Card tone="accent">
      <Label>Safe handover receipt</Label>
      {rows.map(([k, v]) => (
        <View key={k} style={s.row}>
          <Text style={s.key}>{k}</Text>
          <Text style={s.value}>{v}</Text>
        </View>
      ))}
      <Gap h={8} />
      <Body muted>Responsibility moved to the volunteer at the scan.</Body>
      <Gap />
      <Button title="Share receipt" variant="secondary" onPress={share} />
      {note ? <Body>{note}</Body> : null}
    </Card>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md, paddingVertical: 3 },
  key: { color: colors.textMuted, fontSize: font.small, lineHeight: 24, width: 84 },
  value: { color: colors.text, fontSize: font.body, lineHeight: 24, fontWeight: '600', flex: 1 },
});
