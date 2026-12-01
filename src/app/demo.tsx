// Guided demo: tells the reviewer which role to act as next, based on the latest donation's status.

import { Stack, router } from 'expo-router';

import { StatusSteps, Timeline } from '@/components/StatusTimeline';
import { Body, Button, Card, Gap, Label, Screen, Title } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';

export default function Demo() {
  const latest = useAppStore((s) => s.listings[0]);
  const reset = useAppStore((s) => s.resetDemo);

  let step: { n: number; who: string; what: string; href: string; cta: string };
  if (!latest || latest.status === 'blocked' || latest.status === 'unmatched' || latest.status === 'expired') {
    step = { n: 1, who: 'Donor · Rohan', what: 'It is 10:30 PM after a wedding. List the untouched trays in under 60 seconds.', href: '/donor/new-listing', cta: 'List surplus as Rohan' };
  } else if (latest.status === 'awaitingRecipient') {
    step = { n: 2, who: 'Recipient · Kamala', what: 'The best-fit elders’ home is asked to pre-confirm before anything is sent.', href: '/recipient', cta: 'Review offer as Kamala' };
  } else if (latest.status === 'matching') {
    step = { n: 3, who: 'Volunteer · Kavindu', what: 'Nearby volunteers whose vehicle fits the load are ranked. Accept and invite a squad partner.', href: '/volunteer', cta: 'Open missions as Kavindu' };
  } else if (latest.status === 'matched') {
    step = { n: 4, who: 'Volunteer at hotel', what: 'Scan the hotel’s QR to log time, temperature tags and transfer liability.', href: `/volunteer/mission/${latest.id}`, cta: 'Collect at hotel' };
  } else if (latest.status === 'collected') {
    step = { n: 5, who: 'Volunteer at shelter', what: 'Deliver and complete the second scan. XP only counts after both scans.', href: `/volunteer/mission/${latest.id}`, cta: 'Deliver to shelter' };
  } else {
    step = { n: 6, who: 'Impact', what: 'See meals saved, CO₂ avoided and verified volunteer hours.', href: '/volunteer/passport', cta: 'View Impact Passport' };
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Guided demo' }} />
      <Title sub="One donation, three people. Each step opens the right role.">Step {step.n} of 6</Title>
      {latest && latest.status !== 'blocked' ? <StatusSteps status={latest.status} /> : null}

      <Card tone="accent">
        <Label>{step.who}</Label>
        <Body>{step.what}</Body>
        <Gap />
        <Button title={step.cta} onPress={() => router.push(step.href as never)} />
      </Card>

      {latest ? (
        <Card>
          <Label>Donation {latest.id} history</Label>
          <Timeline listing={latest} />
        </Card>
      ) : null}

      <Button title="Restart demo" variant="ghost" onPress={reset} />
    </Screen>
  );
}
