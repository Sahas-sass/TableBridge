import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { TOUCH_MIN, colors, font, radius, space } from '@/theme';

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  if (!scroll) return <View style={[s.screen, s.pad]}>{children}</View>;
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      {children}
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

type BtnVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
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
        variant === 'secondary' && { borderColor: colors.border, borderWidth: 1, backgroundColor: colors.surfaceRaised },
        variant === 'danger' && { borderColor: colors.danger, borderWidth: 1 },
        variant === 'ghost' && { backgroundColor: 'transparent' },
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
      ]}
    >
      <Text
        style={[
          s.btnText,
          variant === 'primary' && { color: colors.onAccent },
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
      style={[s.chip, active && { backgroundColor: colors.accent, borderColor: colors.accent }]}
    >
      <Text style={[s.chipText, active && { color: colors.onAccent }]}>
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
  return <Text style={s.note}>Demo prototype · synthetic data · matching is simulated with transparent rules</Text>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  pad: { padding: space.lg, paddingBottom: space.xxl * 2 },
  title: { color: colors.text, fontSize: font.title, fontWeight: '800' },
  body: { color: colors.text, fontSize: font.body, lineHeight: 22 },
  muted: { color: colors.textMuted, fontSize: font.small, lineHeight: 20 },
  label: { color: colors.textMuted, fontSize: font.tiny, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: space.sm },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: space.lg, marginBottom: space.md },
  btn: { minHeight: TOUCH_MIN + 4, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg, marginBottom: space.sm },
  btnText: { color: colors.text, fontSize: font.body, fontWeight: '800' },
  chip: { minHeight: 40, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, justifyContent: 'center' },
  chipText: { color: colors.text, fontSize: font.small, fontWeight: '600' },
  counterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space.xs },
  counterCtl: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  counterBtn: { width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: radius.sm, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  counterSym: { color: colors.text, fontSize: 24, fontWeight: '700' },
  counterVal: { color: colors.text, fontSize: font.heading, fontWeight: '800', minWidth: 64, textAlign: 'center' },
  note: { color: colors.textMuted, fontSize: font.tiny, textAlign: 'center', marginTop: space.lg },
});
