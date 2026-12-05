import { usePathname } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/Text';
import { translate } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, radius, space } from '@/theme';

export function OfflineBanner() {
  const offline = useAppStore((s) => s.offline);
  const waiting = useAppStore((s) => s.queue.length);
  const lastSync = useAppStore((s) => s.lastSync);
  const setOffline = useAppStore((s) => s.setOffline);
  const clearSyncNote = useAppStore((s) => s.clearSyncNote);

  // Only the recipient's screens are translated.
  const language = useAppStore((s) => s.language);
  const lang = usePathname().startsWith('/recipient') ? language : 'en';

  if (offline) {
    return (
      <Pressable style={s.bar} onPress={() => setOffline(false)} accessibilityRole="button" accessibilityLiveRegion="polite">
        <Text style={s.txt}>
          {waiting ? translate(lang, 'offline.waiting', { n: waiting }) : translate(lang, 'offline.none')} {translate(lang, 'offline.reconnect')}
        </Text>
      </Pressable>
    );
  }
  if (lastSync) {
    return (
      <Pressable style={[s.bar, { backgroundColor: colors.accent }]} onPress={clearSyncNote} accessibilityRole="button" accessibilityLiveRegion="polite">
        <Text style={s.txt}>
          {translate(lang, 'offline.back', { n: lastSync.sent })}{' '}
          {lastSync.rejected ? `${translate(lang, 'offline.rejected', { n: lastSync.rejected })} ` : ''}
          {translate(lang, 'offline.close')}
        </Text>
      </Pressable>
    );
  }
  return null;
}

const s = StyleSheet.create({
  bar: { marginHorizontal: space.lg, marginTop: space.xs, backgroundColor: colors.warning, paddingVertical: space.md, paddingHorizontal: space.lg, borderRadius: radius.md },
  txt: { color: colors.onAccent, fontSize: font.small, fontWeight: '600', textAlign: 'center' },
});
