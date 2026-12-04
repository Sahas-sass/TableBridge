import { Stack, router } from 'expo-router';

import { LanguageToggle } from '@/components/LanguageToggle';
import { Body, Button, Card, Gap, Label, Screen, Title } from '@/components/ui';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';

export function AccountScreen({ name, detail, languages }: { name: string; detail: string; languages?: boolean }) {
  const t = useT();
  const offline = useAppStore((s) => s.offline);
  const setOffline = useAppStore((s) => s.setOffline);

  return (
    <Screen>
      <Stack.Screen options={{ title: languages ? t('nav.account') : 'Account' }} />
      <Title sub={detail}>{name}</Title>
      {languages ? <LanguageToggle /> : null}
      <Card>
        <Label>Demo: connection on this phone</Label>
        <Body>{offline ? 'No connection. Anything you do is saved and sent later.' : 'Connected.'}</Body>
        <Gap />
        <Button
          title={offline ? 'Reconnect' : 'Simulate poor connection'}
          variant="secondary"
          onPress={() => setOffline(!offline)}
        />
      </Card>
      <Button title={languages ? t('account.logout') : 'Log out'} variant="secondary" onPress={() => router.replace('/login')} />
    </Screen>
  );
}
