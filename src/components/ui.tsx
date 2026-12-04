import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';

import { TOUCH_MIN, colors, font, radius, space } from '@/theme';

import { Text } from './Text';

/** With a `hero`, the first child (a Card) overlaps the green header. */
export function Screen({ children, hero }: { children: ReactNode; hero?: ReactNode }) {
  return (
    <ScrollView style={s.screen} showsVerticalScrollIndicator={false}>
      {hero}
      <View style={[s.pad, hero ? s.overlap : null]}>{children}</View>
    </ScrollView>
  );
}

export function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <View style={{ marginBottom: space.lg }}>
      <Text style={s.title} accessibilityRole="header">
        {children}
      </Text>
      {sub ? <Text style={s.muted}>{sub}</Text> : null}
    </View>
  );
}

export function Card({ children, style, tone }: { children: ReactNode; style?: ViewStyle; tone?: 'accent' | 'danger' }) {
  return (
    <View
      style={[
        s.card,
        tone === 'accent' && { borderColor: colors.accent, backgroundColor: colors.accentSoft },
        tone === 'danger' && { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={s.label}>{children}</Text>;
}

export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: object }) {
  return <Text style={[muted ? s.muted : s.body, style]}>{children}</Text>;
}

type BtnVariant = 'primary' | 'lime' | 'secondary' | 'danger' | 'ghost';
export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  accessibilityHint,
}: {
  title: string;
  onPress: () => void;
  variant?: BtnVariant;
  disabled?: boolean;
  accessibilityHint?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [
        s.btn,
        variant === 'primary' && { backgroundColor: colors.accent },
        variant === 'lime' && { backgroundColor: colors.lime },
        variant === 'secondary' && { borderColor: colors.accent, borderWidth: 1.5, backgroundColor: colors.surface },
        variant === 'danger' && { borderColor: colors.danger, borderWidth: 1.5 },
        variant === 'ghost' && { backgroundColor: 'transparent' },
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
      ]}
    >
      <Text
        style={[
          s.btnText,
          variant === 'primary' && { color: colors.onAccent },
          variant === 'secondary' && { color: colors.accent },
          variant === 'danger' && { color: colors.danger },
          variant === 'ghost' && { color: colors.textMuted },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'checkbox' : 'text'}
      accessibilityState={onPress ? { checked: !!active } : undefined}
      style={[s.chip, active && (onPress ? s.chipOn : s.chipInfo)]}
    >
      <Text style={[s.chipText, active && { color: onPress ? colors.onAccent : colors.accent }]}>
        {active ? '✓ ' : ''}
        {label}
      </Text>
    </Pressable>
  );
}

export function Counter({ label, value, onChange, step = 1, min = 0, unit }: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  min?: number;
  unit?: string;
}) {
  return (
    <View style={s.counterRow}>
      <Text style={s.body}>{label}</Text>
      <View style={s.counterCtl}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          style={s.counterBtn}
          onPress={() => onChange(Math.max(min, +(value - step).toFixed(1)))}
        >
          <Text style={s.counterSym}>−</Text>
        </Pressable>
        <Text style={s.counterVal} accessibilityLiveRegion="polite">
          {value}
          {unit ? ` ${unit}` : ''}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          style={s.counterBtn}
          onPress={() => onChange(+(value + step).toFixed(1))}
        >
          <Text style={s.counterSym}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function Row({ children, gap = space.sm, wrap }: { children: ReactNode; gap?: number; wrap?: boolean }) {
  return <View style={{ flexDirection: 'row', gap, flexWrap: wrap ? 'wrap' : 'nowrap', alignItems: 'center' }}>{children}</View>;
}

export function Gap({ h = space.md }: { h?: number }) {
  return <View style={{ height: h }} />;
}

export function SyntheticNote() {
  return <Text style={s.note}>Demo with fictional data. Matching is simulated with fixed rules.</Text>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  pad: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xxl },
  overlap: { marginTop: -40, paddingTop: 0 },
  title: { color: colors.text, fontSize: font.title, lineHeight: 34, fontWeight: '700', letterSpacing: -0.3 },
  body: { color: colors.text, fontSize: font.body, lineHeight: 24 },
  muted: { color: colors.textMuted, fontSize: font.small, lineHeight: 21 },
  label: { color: colors.text, fontSize: font.body, fontWeight: '700', marginBottom: space.sm },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.lg, padding: 20, marginBottom: space.md },
  btn: { minHeight: TOUCH_MIN + 4, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl, paddingVertical: space.sm, marginBottom: space.sm },
  btnText: { color: colors.text, fontSize: font.body, fontWeight: '700', textAlign: 'center' },
  chip: { minHeight: 44, paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipInfo: { minHeight: 36, backgroundColor: colors.accentSoft, borderColor: colors.accentSoft },
  chipText: { color: colors.text, fontSize: font.small, fontWeight: '600' },
  counterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space.xs },
  counterCtl: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  counterBtn: { width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: radius.pill, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  counterSym: { color: colors.accent, fontSize: 24, fontWeight: '600' },
  counterVal: { color: colors.text, fontSize: font.heading, fontWeight: '700', minWidth: 72, textAlign: 'center' },
  note: { color: colors.textMuted, fontSize: font.tiny, textAlign: 'center', marginTop: space.lg },
});
