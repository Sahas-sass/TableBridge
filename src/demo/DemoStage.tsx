// Wide web screens: three phones side by side for the demonstration.
// Each phone is its own copy of the app in an iframe, so each has its own splash, login and navigation.
// They share donation data through the store (see useAppStore).

import { createElement, useState } from 'react';
import { Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Text } from '@/components/Text';
import { LogoMark } from '@/components/icons';
import { useAppStore } from '@/store/useAppStore';
import { PHONE, TOUCH_MIN, colors, font, radius, space } from '@/theme';

import { nextStep } from './nextStep';
import { SCENARIOS, runScenario } from './scenarios';

const PHONES = ['phone-1', 'phone-2', 'phone-3'];
const BAR = 72;
const GAP = 40;

/** True when this copy of the app is running inside one of the demo phones. */
export const inDemoPhone = Platform.OS === 'web' && typeof window !== 'undefined' && PHONES.includes(window.name);

export function useDemoStage() {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && !inDemoPhone && width >= 900;
}

export function DemoStage() {
  const { width, height } = useWindowDimensions();
  const latest = useAppStore((s) => s.listings[0]);
  const reset = useAppStore((s) => s.resetDemo);
  const [session, setSession] = useState(0); // changing it reloads all phones

  const fit = Math.min(1, (height - BAR - space.xl) / PHONE.height, (width - GAP * 4) / (PHONE.width * 3));

  // Whole, even pixel widths keep the phone edges sharp.
  const scale = (Math.floor((PHONE.width * fit) / 2) * 2) / PHONE.width;

  const restart = async () => {
    await reset();
    setSession((n) => n + 1);
  };

  return (
    <View style={s.stage}>
      <View style={s.bar}>
        <LogoMark color={colors.accent} width={34} />
        <View style={{ flex: 1 }}>
          <Text style={s.brand}>TableBridge</Text>
          <Text style={s.next} numberOfLines={1} accessibilityLiveRegion="polite">
            Next: {nextStep(latest).text}
          </Text>
        </View>
        <Text style={s.label}>What if…</Text>
        {SCENARIOS.map((x) => (
          <Pressable key={x.title} style={s.btn} onPress={() => runScenario(x)} accessibilityRole="button" accessibilityHint={x.body}>
            <Text style={s.btnText}>{x.title}</Text>
          </Pressable>
        ))}
        <Pressable style={[s.btn, { borderColor: colors.danger }]} onPress={restart} accessibilityRole="button">
          <Text style={[s.btnText, { color: colors.danger }]}>Reset demo</Text>
        </Pressable>
      </View>

      <View style={s.phones}>
        {PHONES.map((name, i) => (
          <View key={name} style={{ width: PHONE.width * scale, height: PHONE.height * scale }}>
            <View style={[s.phone, { transform: [{ scale }], transformOrigin: 'top left' }]}>
                {createElement('iframe', {
                  key: session,
                  name,
                  src: '/',
                  title: `Phone ${i + 1}`,
                  style: { border: 0, width: PHONE.width, height: PHONE.height },
                })}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  stage: { flex: 1, backgroundColor: colors.stage },
  bar: { height: BAR, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.xl },
  brand: { color: colors.text, fontSize: font.heading, fontWeight: '700' },
  next: { color: colors.accentDeep, fontSize: font.small, fontWeight: '600' },
  label: { color: colors.accentDeep, fontSize: font.small },
  btn: { minHeight: TOUCH_MIN - 8, justifyContent: 'center', paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: 1.5, borderColor: 'transparent', backgroundColor: colors.surface },
  btnText: { color: colors.text, fontSize: font.small, fontWeight: '600' },
  phones: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: GAP, paddingBottom: space.lg },
  phone: { ...PHONE, borderRadius: 40, overflow: 'hidden', backgroundColor: colors.bg, boxShadow: '0 24px 56px rgba(6, 59, 45, 0.28)' },
});
