import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import type { MatchReason } from '@/core';
import { colors, font, space } from '@/theme';

/** Explainable match: score + the rules that produced it ("Why this match"). */
export function MatchReasons({ score, reasons }: { score: number; reasons: MatchReason[] }) {
  return (
    <View>
      <Text style={s.score}>{score}% match</Text>
      <Text style={s.why}>Why this match (simulated AI)</Text>
      {reasons.map((r, i) => (
        <Text key={i} style={[s.reason, { color: r.positive ? colors.text : colors.warning }]}>
          {r.positive ? '✓' : '!'} {r.label}
        </Text>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  score: { color: colors.accent, fontSize: font.title, fontWeight: '700' },
  why: { color: colors.textMuted, fontSize: font.small, marginBottom: space.sm },
  reason: { fontSize: font.small, lineHeight: 24 },
});
