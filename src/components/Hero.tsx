// Green header at the top of each role's home. Pass it to <Screen hero>; the first card overlaps it.

import { StatusBar } from 'expo-status-bar';
import { useId, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors, font, radius, space } from '@/theme';

import { Icon, type IconName } from './icons';
import { Text } from './Text';

export function GreenFill() {
  // Unique per header: on web, a shared id can point at a hidden screen's gradient and draw nothing.
  const id = `green${useId().replace(/\W/g, '')}`;
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.accent} />
          <Stop offset="1" stopColor={colors.accentDeep} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export function Hero({ icon, name, place, headline, children }: {
  icon: IconName;
  name: string;
  place: string;
  headline?: string;
  children?: ReactNode;
}) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[s.hero, { paddingTop: top + space.lg }]}>
      <StatusBar style="light" />
      <GreenFill />
      <View style={s.person}>
        <View style={s.avatar}>
          <Icon name={icon} color={colors.lime} size={22} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.name}>{name}</Text>
          <Text style={s.place}>{place}</Text>
        </View>
      </View>
      {headline ? <Text style={s.headline} accessibilityRole="header">{headline}</Text> : null}
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  hero: { paddingHorizontal: space.xl, paddingBottom: 64, overflow: 'hidden', backgroundColor: colors.accent },
  person: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.xl },
  avatar: { width: 44, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  name: { color: colors.onAccent, fontSize: font.body, fontWeight: '700' },
  place: { color: colors.onAccentMuted, fontSize: font.small },
  headline: { color: colors.onAccent, fontSize: font.display, lineHeight: 44, fontWeight: '700', letterSpacing: -0.5, marginBottom: space.lg },
});
