import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/Text';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, radius, space } from '@/theme';

export function OfflineBanner() {
  const offline = useAppStore((s) => s.offline);
  const waiting = useAppStore((s) => s.queue.length);
  const lastSync = useAppStore((s) => s.lastSync);
  const setOffline = useAppStore((s) => s.setOffline);
  const clearSyncNote = useAppStore((s) => s.clearSyncNote);

  if (offline) {
    return (
      <Pressable style={s.bar} onPress={() => setOffline(false)} accessibilityRole="button" accessibilityLiveRegion="polite">
        <Text style={s.txt}>
          {waiting
            ? `No connection: ${waiting} saved on this phone, not sent yet.`
            : 'No connection: anything you do is saved on this phone.'}{' '}
          Tap to reconnect (demo).
        </Text>
      </Pressable>
    );
  }
  if (lastSync) {
    return (
      <Pressable style={[s.bar, { backgroundColor: colors.accent }]} onPress={clearSyncNote} accessibilityRole="button" accessibilityLiveRegion="polite">
        <Text style={s.txt}>
          Back online: {lastSync.sent} saved {lastSync.sent === 1 ? 'action' : 'actions'} sent.
          {lastSync.rejected ? ` ${lastSync.rejected} could not be used because things had changed.` : ''} Tap to close.
        </Text>
      </Pressable>
    );
  }
  return null;
}

const s = StyleSheet.create({
  bar: { position: 'absolute', left: space.lg, right: space.lg, bottom: 96, backgroundColor: colors.warning, paddingVertical: space.md, paddingHorizontal: space.lg, borderRadius: radius.md },
  txt: { color: colors.onAccent, fontSize: font.small, fontWeight: '600', textAlign: 'center' },
});
