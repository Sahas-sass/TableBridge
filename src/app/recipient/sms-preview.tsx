import { Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { Body, Screen, Title } from '@/components/ui';
import { clock } from '@/format';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { colors, radius, space } from '@/theme';

export default function SmsPreview() {
  const t = useT();
  const offer = useAppStore((s) => s.listings.find((l) => l.recipientId === s.recipientId && l.arrivalAt));

  return (
    <Screen>
      <Stack.Screen options={{ title: t('sms.title') }} />
      <Title sub={t('sms.sub')}>{t('sms.title')}</Title>
      <View style={s.sms}>
        <Text style={s.txt}>
          {t('sms.body', { n: offer?.portions ?? 40, time: offer?.arrivalAt ? clock(offer.arrivalAt) : '22:30', id: offer?.id ?? 'L1234' })}
        </Text>
      </View>
      <Body muted>{t('sms.note')}</Body>
    </Screen>
  );
}

const s = StyleSheet.create({
  sms: { backgroundColor: colors.accentSoft, borderRadius: radius.lg, padding: space.lg, marginBottom: space.lg },
  txt: { color: colors.text, fontSize: 18, lineHeight: 30 },
});
