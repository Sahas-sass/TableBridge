// Kamala's view: large text, high contrast, Sinhala/Tamil/English, pre-confirm before dispatch.
// Dignity: no photos of recipients, no public "charity" framing, private feedback only.

import { Stack } from 'expo-router';

import { Hero } from '@/components/Hero';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Body, Button, Card, Chip, Gap, Label, Row, Screen } from '@/components/ui';
import { checkFoodSafety, etaMinutes, distanceKm } from '@/core';
import { DONORS } from '@/data/seed';
import { useT } from '@/i18n';
import { useAppStore, useRoleView } from '@/store/useAppStore';

const fmt = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function RecipientHome() {
  const t = useT();
  const { listings, recipients, isPending } = useRoleView('recipient');
  const act = useAppStore((s) => s.act);
  const myId = useAppStore((s) => s.recipientId);
  const setRecipient = useAppStore((s) => s.setRecipient);
  const me = recipients.find((r) => r.id === myId)!;
  const offers = listings.filter((l) => l.recipientId === me.id);
  // Demo only: when the newest meals were offered to another home, let this phone follow them.
  const moved = listings[0]?.status === 'awaitingRecipient' && listings[0].recipientId !== me.id ? listings[0] : undefined;
  const movedTo = recipients.find((r) => r.id === moved?.recipientId);

  return (
    <Screen
      hero={
        <Hero icon="account" name={me.contactName} place={me.name} headline={t('recipient.title')}>
          <LanguageToggle />
        </Hero>
      }
    >
      <Stack.Screen options={{ headerShown: false }} />

      {movedTo ? (
        <Card>
          <Label>Demo: next step</Label>
          <Body>These meals were offered to {movedTo.name}.</Body>
          <Gap h={8} />
          <Button title={`Continue as ${movedTo.contactName}`} variant="secondary" onPress={() => setRecipient(movedTo.id)} />
        </Card>
      ) : null}

      {offers.length === 0 ? (
        <Card>
          <Body>{t('recipient.none')}</Body>
        </Card>
      ) : null}

      {offers.map((l) => {
        const donor = DONORS.find((d) => d.id === l.donorId)!;
        const arrival = new Date(Date.now() + (etaMinutes(distanceKm(donor.location, me.location)) + 20) * 60_000);
        const safeUntil = new Date(checkFoodSafety(l).safeUntil);
        return (
          <Card key={l.id}>
            <Body style={{ fontSize: 22, lineHeight: 32, fontWeight: '700' }}>{t('recipient.mealsAvailable', { n: l.portions })}</Body>
            <Body muted>{t('recipient.from', { donor: donor.name })}</Body>
            <Gap h={8} />
            <Label>{t('recipient.dietary')}</Label>
            <Row wrap>
              {l.tags.map((tag) => <Chip key={tag} label={t(`tag.${tag}` as never)} active />)}
            </Row>
            <Gap h={8} />
            <Body>{t('recipient.arrival', { time: fmt(arrival) })}</Body>
            <Body muted>{t('recipient.safeUntil', { time: fmt(safeUntil) })}</Body>
            <Gap />

            {l.status === 'awaitingRecipient' ? (
              <>
                <Button title={t('recipient.accept')} onPress={() => act('recipient', { type: 'recipientAccept', id: l.id })} />
                <Button title={t('recipient.decline')} variant="secondary" onPress={() => act('recipient', { type: 'recipientDecline', id: l.id })} />
              </>
            ) : l.status === 'matching' || l.status === 'matched' ? (
              <Body>{t('recipient.accepted')}</Body>
            ) : l.status === 'collected' ? (
              <>
                <Body style={{ fontWeight: '700' }}>{t('recipient.onTheWay')}</Body>
                <Gap h={8} />
                <Button title="Scan volunteer QR on arrival (simulated)" onPress={() => act('recipient', { type: 'dropoff', id: l.id })} />
              </>
            ) : l.status === 'delivered' ? (
              <Body>{t('recipient.delivered')}</Body>
            ) : l.status === 'escalated' ? (
              <Body>{t('recipient.delayed')}</Body>
            ) : l.status === 'expired' ? (
              <Body>{t('recipient.unsafe')}</Body>
            ) : l.status === 'unmatched' ? (
              <Body>{t('recipient.cancelled')}</Body>
            ) : null}
            {isPending(l.id) ? <Body muted>Saved on this phone, not sent yet.</Body> : null}
          </Card>
        );
      })}
    </Screen>
  );
}
