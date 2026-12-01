// On desktop web: render the app inside a phone-sized frame beside a reviewer demo panel.
// On phones (or native builds): render full-screen with no frame.

import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { PHONE, colors } from '@/theme';

import { DemoPanel } from './DemoPanel';

export function PhoneFrame({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const framed = Platform.OS === 'web' && width >= 700;

  if (!framed) return <View style={{ flex: 1, backgroundColor: colors.bg }}>{children}</View>;

  const scale = Math.min(1, (height - 48) / (PHONE.height + 24));
  return (
    <View style={s.desk}>
      {width >= 1000 ? <DemoPanel /> : null}
      <View style={[s.device, { width: PHONE.width + 24, height: PHONE.height + 24, transform: [{ scale }] }]}>
        <View style={s.notch} />
        <View style={s.viewport}>{children}</View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  desk: { flex: 1, backgroundColor: '#050806', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 48 },
  device: {
    borderRadius: 52,
    padding: 12,
    backgroundColor: '#111',
    borderWidth: 2,
    borderColor: colors.accent,
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 40,
  },
  notch: { position: 'absolute', top: 18, alignSelf: 'center', width: 110, height: 28, borderRadius: 14, backgroundColor: '#000', zIndex: 10 },
  viewport: { flex: 1, borderRadius: 40, overflow: 'hidden', backgroundColor: colors.bg, paddingTop: 36 },
});
