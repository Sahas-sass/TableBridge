// Stress / exception scenarios for usability test #2 (brief, section 06).

import { Stack, router } from 'expo-router';

import { Body, Button, Card, Label, Screen, Title } from '@/components/ui';
import { SCENARIOS, runScenario } from '@/demo/scenarios';
import { useAppStore } from '@/store/useAppStore';

export default function Exceptions() {
  const offline = useAppStore((s) => s.offline);
  const setOffline = useAppStore((s) => s.setOffline);

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Exception scenarios', headerShown: true }} />
      <Title sub="Use these in the stress-test session and record what testers do.">What if…</Title>

      {SCENARIOS.map((x) => (
        <Card key={x.title}>
          <Label>{x.title}</Label>
          <Body>{x.body}</Body>
          <Button title="Run scenario" onPress={() => router.push(runScenario(x))} />
        </Card>
      ))}

      <Card>
        <Label>Poor connectivity</Label>
        <Body>Actions are saved on the phone and sent on reconnecting. Recipients can reply by SMS.</Body>
        <Button title={offline ? 'Turn connectivity back on' : 'Simulate poor connectivity'} variant="secondary" onPress={() => setOffline(!offline)} />
      </Card>
    </Screen>
  );
}
