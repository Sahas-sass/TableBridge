import { StyleSheet, Text, View } from 'react-native';

import type { MatchReason } from '@/core';
import { colors, font, radius, space } from '@/theme';

/** Explainable match: score + the rules that produced it ("Why this match"). */
export function MatchReasons({ score, reasons }: { score: number; reasons: MatchReason[] }) {
  return (
    <View>
      <View style={s.badge}>
        <Text style={s.badgeText}>MATCH SCORE {score}%</Text>
      </View>
      <Text style={s.why}>Why this match</Text>
      {reasons.map((r, i) => (
        <Text key={i} style={[s.reason, { color: r.positive ? colors.text : colors.warning }]}>
          {r.positive ? '✓' : '!'} {r.label}
        </Text>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  badge: { backgroundColor: colors.accent, borderRadius: radius.sm, paddingVertical: space.sm, alignItems: 'center', marginBottom: space.md },
  badgeText: { color: colors.onAccent, fontWeight: '900', fontSize: font.body, letterSpacing: 1 },
  why: { color: colors.textMuted, fontSize: font.tiny, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: space.xs },
  reason: { fontSize: font.small, paddingVertical: 2 },
});
