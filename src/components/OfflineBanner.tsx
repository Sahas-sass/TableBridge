import { StyleSheet, Text, View } from 'react-native';

import { useAppStore } from '@/store/useAppStore';
import { colors, font, space } from '@/theme';

export function OfflineBanner() {
  const offline = useAppStore((s) => s.offline);
  const queued = useAppStore((s) => s.queued);
  if (!offline) return null;
  return (
    <View style={s.bar} accessibilityLiveRegion="polite">
      <Text style={s.txt}>
        Poor connection: actions are saved on this phone{queued.length ? ` (${queued.length} waiting)` : ''} and sent
        when you are back online. Recipients get an SMS meanwhile.
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { backgroundColor: colors.warning, padding: space.sm },
  txt: { color: colors.onAccent, fontSize: font.tiny, fontWeight: '700', textAlign: 'center' },
});
