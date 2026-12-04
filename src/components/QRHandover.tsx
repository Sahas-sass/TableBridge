import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/Text';
import QRCode from 'react-native-qrcode-svg';

import type { Listing } from '@/core';
import { colors, font, radius, space } from '@/theme';

/** QR encodes a handover token (listing id + stage). Scanning is simulated on web. */
export function QRHandover({ listing, stage }: { listing: Listing; stage: 'pickup' | 'dropoff' }) {
  const payload = JSON.stringify({ app: 'tablebridge', id: listing.id, stage, demo: true });
  return (
    <View style={s.wrap}>
      <View style={s.qr}>
        <QRCode value={payload} size={180} backgroundColor="#FFFFFF" color="#000000" />
      </View>
      <Text style={s.cap}>
        {stage === 'pickup' ? 'Volunteer scans this at the hotel' : 'Recipient scans this on arrival'}
      </Text>
      <Text style={s.small}>Token {listing.id}-{stage.toUpperCase()}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: space.md },
  qr: { padding: space.md, backgroundColor: '#fff', borderRadius: radius.md },
  cap: { color: colors.text, fontSize: font.body, marginTop: space.md, fontWeight: '700' },
  small: { color: colors.textMuted, fontSize: font.tiny, marginTop: space.xs },
});
