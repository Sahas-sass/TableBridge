import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, View } from 'react-native';

import { GreenFill } from '@/components/Hero';
import { Text } from '@/components/Text';
import { LogoMark } from '@/components/icons';
import { TOUCH_MIN, colors, font, radius, space } from '@/theme';

export default function Splash() {
  return (
    <Pressable style={s.screen} onPress={() => router.replace('/login')} accessibilityRole="button" accessibilityLabel="TableBridge. Tap to start">
      <StatusBar style="light" />
      <GreenFill />
      <View style={s.middle}>
        <LogoMark color={colors.lime} width={120} />
        <Text style={s.name}>TableBridge</Text>
        <Text style={s.line}>Every tray, to a table.</Text>
      </View>
      <View style={s.start}>
        <Text style={s.startText}>Tap to start</Text>
        <Text style={s.startLocal}>ආරම්භ කරන්න   தொடங்கவும்</Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.accent, padding: space.xl },
  middle: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  name: { color: colors.onAccent, fontSize: 42, fontWeight: '700', letterSpacing: -1, marginTop: space.xl },
  line: { color: colors.onAccentMuted, fontSize: font.heading, marginTop: space.xs },
  start: { minHeight: TOUCH_MIN + 24, paddingVertical: space.sm, borderRadius: radius.pill, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center', marginBottom: space.lg },
  startLocal: { color: colors.text, fontSize: font.small, lineHeight: 24, fontWeight: '600' },
  startText: { color: colors.text, fontSize: font.body, fontWeight: '700' },
});
