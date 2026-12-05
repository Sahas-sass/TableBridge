import { Stack, router } from 'expo-router';

import { LanguageToggle } from '@/components/LanguageToggle';
import { Body, Button, Card, Gap, Label, Screen, Title } from '@/components/ui';
import { translate, type TKey } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';

export function AccountScreen({ name, detail, languages }: { name: string; detail: string; languages?: boolean }) {
  const language = useAppStore((s) => s.language);
  const t = (key: TKey) => translate(languages ? language : 'en', key);
  const offline = useAppStore((s) => s.offline);
  const setOffline = useAppStore((s) => s.setOffline);

  return (
    <Screen>
      <Stack.Screen options={{ title: t('nav.account') }} />
      <Title sub={detail}>{name}</Title>
      {languages ? <LanguageToggle /> : null}
      <Card>
        <Label>{t('account.connection')}</Label>
        <Body>{t(offline ? 'account.offline' : 'account.online')}</Body>
        <Gap />
        <Button
          title={t(offline ? 'account.reconnect' : 'account.simulate')}
          variant="secondary"
          onPress={() => setOffline(!offline)}
        />
      </Card>
      <Button title={t('account.logout')} variant="secondary" onPress={() => router.replace('/login')} />
    </Screen>
  );
}
