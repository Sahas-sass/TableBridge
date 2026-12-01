// Reviewer-facing control panel shown next to the phone on desktop web.
// Lets evaluators jump between roles and trigger exception scenarios without logging in.

import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppStore } from '@/store/useAppStore';
import { colors, font, radius, space } from '@/theme';

const LINKS: { label: string; href: string; hint: string }[] = [
  { label: 'Start guided demo', href: '/demo', hint: 'Follow one donation end to end' },
  { label: 'Donor · Rohan', href: '/donor', hint: 'Banquet manager lists surplus' },
  { label: 'Recipient · Kamala', href: '/recipient', hint: 'Elders’ home pre-confirms' },
  { label: 'Volunteer · Kavindu', href: '/volunteer', hint: 'Rider accepts & delivers' },
  { label: 'Exception scenarios', href: '/exceptions', hint: 'Unsafe food, no volunteer, offline' },
];

export function DemoPanel() {
  const listings = useAppStore((s) => s.listings);
  const offline = useAppStore((s) => s.offline);
  const setOffline = useAppStore((s) => s.setOffline);
  const reset = useAppStore((s) => s.resetDemo);
  const latest = listings[0];

  return (
    <View style={s.panel}>
      <Text style={s.brand}>TableBridge</Text>
      <Text style={s.tag}>Real-time food rescue · NEXUS 2026 Round 2 prototype</Text>

      <View style={{ height: space.xl }} />
      {LINKS.map((l) => (
        <Pressable key={l.href} style={s.link} onPress={() => router.push(l.href as never)} accessibilityRole="link">
          <Text style={s.linkText}>{l.label}</Text>
          <Text style={s.hint}>{l.hint}</Text>
        </Pressable>
      ))}

      <View style={{ height: space.lg }} />
      <Text style={s.section}>Latest donation</Text>
      <Text style={s.hint}>
        {latest ? `${latest.id} · ${latest.portions} portions · ${latest.status}` : 'None yet: start as the donor.'}
      </Text>

      <View style={{ height: space.lg }} />
      <Pressable style={s.toggle} onPress={() => setOffline(!offline)} accessibilityRole="switch" accessibilityState={{ checked: offline }}>
        <Text style={s.linkText}>{offline ? '● Poor connectivity ON' : '○ Simulate poor connectivity'}</Text>
      </Pressable>
      <Pressable style={s.toggle} onPress={() => { reset(); router.replace('/'); }}>
        <Text style={[s.linkText, { color: colors.danger }]}>Reset demo data</Text>
      </Pressable>

      <Text style={s.disclaimer}>
        All people, hotels and shelters are fictional. AI matching is simulated with documented rules. No login needed.
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  panel: { width: 300 },
  brand: { color: colors.accent, fontSize: 32, fontWeight: '900' },
  tag: { color: colors.textMuted, fontSize: font.small, marginTop: space.xs },
  section: { color: colors.textMuted, fontSize: font.tiny, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: space.xs },
  link: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: space.md, marginBottom: space.sm },
  linkText: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  hint: { color: colors.textMuted, fontSize: font.small },
  toggle: { paddingVertical: space.sm },
  disclaimer: { color: colors.textMuted, fontSize: font.tiny, marginTop: space.xl, lineHeight: 18 },
});
