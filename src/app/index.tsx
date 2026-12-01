import { router } from 'expo-router';

import { Body, Button, Card, Gap, Label, Screen, SyntheticNote, Title } from '@/components/ui';

const ROLES = [
  { href: '/donor', title: 'I have surplus food', who: 'Hotel / banquet / caterer', persona: 'Rohan, Banquet Manager' },
  { href: '/volunteer', title: 'I want to deliver', who: 'Student / rider / driver', persona: 'Kavindu, Student Rider' },
  { href: '/recipient', title: 'We receive meals', who: 'Elders’ home / shelter', persona: 'Kamala, Matron' },
] as const;

export default function Home() {
  return (
    <Screen>
      <Title sub="Rescue untouched buffet food within its safe window, matched to nearby volunteers and the people who need it.">
        Every tray, to a table.
      </Title>

      <Card tone="accent">
        <Label>Reviewers start here</Label>
        <Body>Follow one donation from listing → match → collection → impact.</Body>
        <Gap h={12} />
        <Button title="Start guided demo" onPress={() => router.push('/demo')} />
      </Card>

      <Label>Or choose a role</Label>
      {ROLES.map((r) => (
        <Card key={r.href}>
          <Body style={{ fontWeight: '800', fontSize: 18 }}>{r.title}</Body>
          <Body muted>
            {r.who} · demo as {r.persona}
          </Body>
          <Gap h={8} />
          <Button title="Continue" variant="secondary" onPress={() => router.push(r.href)} />
        </Card>
      ))}

      <Button title="Exception scenarios (testing)" variant="ghost" onPress={() => router.push('/exceptions')} />
      <SyntheticNote />
    </Screen>
  );
}
