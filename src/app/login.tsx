import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/Text';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Icon, LogoMark, type IconName } from '@/components/icons';
import { Body, Button, Gap, Screen, Title } from '@/components/ui';
import { CURRENT_RECIPIENT_ID } from '@/data/seed';
import { inDemoPhone } from '@/demo/DemoStage';
import { nextStep } from '@/demo/nextStep';
import { useT } from '@/i18n';
import { useAppStore, type Role } from '@/store/useAppStore';
import { colors, font, radius, space } from '@/theme';

const ROLES: { role: Role; href: '/donor' | '/recipient' | '/volunteer'; icon: IconName }[] = [
  { role: 'donor', href: '/donor', icon: 'home' },
  { role: 'recipient', href: '/recipient', icon: 'meal' },
  { role: 'volunteer', href: '/volunteer', icon: 'mission' },
];

export default function Login() {
  const turn = useAppStore((s) => nextStep(s.listings[0]).role);
  const t = useT();
  const language = useAppStore((s) => s.language);
  const { top } = useSafeAreaInsets();
  const setRecipient = useAppStore((s) => s.setRecipient);

  return (
    <Screen>
      <Gap h={top + 48} />
      <LogoMark color={colors.accent} width={56} />
      <Gap h={20} />
      <Title sub={t('login.sub')}>{t('login.title')}</Title>
      <LanguageToggle />
      <Gap h={8} />

      {ROLES.map((r) => (
        <Pressable
          key={r.role}
          style={({ pressed }) => [s.role, pressed && { borderColor: colors.accent }]}
          onPress={() => {
            setRecipient(CURRENT_RECIPIENT_ID);
            router.replace(r.href);
          }}
          accessibilityRole="button"
          accessibilityLabel={`${t(`role.${r.role}`)}: ${t(`role.${r.role}.who`)}`}
        >
          <View style={s.icon}>
            <Icon name={r.icon} color={colors.accent} size={28} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{t(`role.${r.role}`)}</Text>
            <Body muted>
              {t(`role.${r.role}.who`)}
              {/* Only the recipient's screens are translated so far. */}
              {language !== 'en' && r.role !== 'recipient' ? ' (English)' : ''}
            </Body>
          </View>
          {/* With a single phone, show which role continues the story. */}
          {!inDemoPhone && turn === r.role ? <Text style={s.turn}>Next</Text> : null}
        </Pressable>
      ))}

      <Gap />
      {inDemoPhone ? null : (
        <Button title="Exception scenarios (testing)" variant="ghost" onPress={() => router.push('/exceptions')} />
      )}
      <Body muted style={{ textAlign: 'center' }}>{t('login.noPassword')}</Body>
      <Body muted style={{ textAlign: 'center' }}>{t('demo.note')}</Body>
    </Screen>
  );
}

const s = StyleSheet.create({
  role: { flexDirection: 'row', alignItems: 'center', gap: space.lg, minHeight: 88, padding: space.lg, marginBottom: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  icon: { width: 56, height: 56, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft },
  title: { color: colors.text, fontSize: font.heading, fontWeight: '700' },
  turn: { color: colors.onAccent, backgroundColor: colors.accent, fontSize: font.tiny, fontWeight: '700', paddingHorizontal: space.md, paddingVertical: 6, borderRadius: radius.pill, overflow: 'hidden' },
});
