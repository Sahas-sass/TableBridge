import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import type { Language } from '@/core';
import { LANGUAGE_LABELS } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { TOUCH_MIN, colors, radius, space } from '@/theme';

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
          accessibilityState={{ checked: lang === l }}
          style={[s.opt, lang === l && { backgroundColor: colors.accent }]}
        >
          <Text style={[s.txt, lang === l && { color: colors.onAccent }]}>{LANGUAGE_LABELS[l]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignSelf: 'flex-start', backgroundColor: colors.surfaceRaised, borderRadius: radius.pill, padding: 3, marginBottom: space.sm },
  opt: { minHeight: TOUCH_MIN, minWidth: 72, paddingHorizontal: space.md, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  txt: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
