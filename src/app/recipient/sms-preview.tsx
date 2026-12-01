import { Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Label, Screen, Title } from '@/components/ui';
import { CURRENT_RECIPIENT_ID } from '@/data/seed';
import { useAppStore } from '@/store/useAppStore';
import { colors, radius, space } from '@/theme';

export default function SmsPreview() {
  const offer = useAppStore((s) => s.listings.find((l) => l.recipientId === CURRENT_RECIPIENT_ID));
  const n = offer?.portions ?? 40;
  const id = offer?.id ?? 'L1234';

  return (
    <Screen>
      <Stack.Screen options={{ title: 'SMS fallback' }} />
      <Title sub="For entry-level phones or no data. Short, plain words, reply with one digit.">What Kamala receives</Title>
      <Label>Sinhala (draft, to be reviewed)</Label>
      <View style={s.sms}>
        <Text style={s.txt}>TableBridge: නැවුම් ආහාර වේල් {n} ක්, අද රාත්‍රී 11 පමණ. පිළිගැනීමට 1, නැත්නම් 2 යවන්න. #{id}</Text>
      </View>
      <Label>English</Label>
      <View style={s.sms}>
        <Text style={s.txt}>TableBridge: {n} fresh meals, arriving ~11 PM tonight. Reply 1 to accept, 2 to decline. #{id}</Text>
      </View>
      <Body muted>Prototype only: no SMS is actually sent. A real rollout needs an SMS gateway (see report, build path).</Body>
    </Screen>
  );
}

const s = StyleSheet.create({
  sms: { backgroundColor: colors.surfaceRaised, borderRadius: radius.lg, padding: space.lg, marginBottom: space.lg, borderWidth: 1, borderColor: colors.border },
  txt: { color: colors.text, fontSize: 17, lineHeight: 26 },
});
