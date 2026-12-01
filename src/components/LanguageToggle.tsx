import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Language } from '@/core';
import { LANGUAGE_LABELS } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { colors, radius, space } from '@/theme';

export function LanguageToggle() {
  const lang = useAppStore((s) => s.language);
  const setLang = useAppStore((s) => s.setLanguage);
  return (
    <View style={s.row} accessibilityRole="radiogroup" accessibilityLabel="Language">
      {(['si', 'ta', 'en'] as Language[]).map((l) => (
        <Pressable
          key={l}
          onPress={() => setLang(l)}
          accessibilityRole="radio"
          accessibilityState={{ selected: lang === l }}
          style={[s.opt, lang === l && { backgroundColor: colors.accent }]}
        >
          <Text style={[s.txt, lang === l && { color: colors.onAccent }]}>{LANGUAGE_LABELS[l]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignSelf: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, padding: 3, marginBottom: space.lg },
  opt: { minHeight: 40, minWidth: 72, paddingHorizontal: space.md, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  txt: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
