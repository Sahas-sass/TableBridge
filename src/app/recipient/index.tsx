// Kamala's view: large text, high contrast, Sinhala/Tamil/English, pre-confirm before dispatch.
// Dignity: no photos of recipients, no public "charity" framing, private feedback only.

import { Stack, router } from 'expo-router';

import { LanguageToggle } from '@/components/LanguageToggle';
import { Body, Button, Card, Chip, Gap, Label, Row, Screen, Title } from '@/components/ui';
import { checkFoodSafety, etaMinutes, distanceKm } from '@/core';
import { CURRENT_RECIPIENT_ID, DONORS } from '@/data/seed';
import { useT } from '@/i18n';
import { useShallow } from 'zustand/react/shallow';

import { useAppStore } from '@/store/useAppStore';

const fmt = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function RecipientHome() {
  const t = useT();
  const me = useAppStore((s) => s.recipients.find((r) => r.id === CURRENT_RECIPIENT_ID)!);
  const offers = useAppStore(useShallow((s) => s.listings.filter((l) => l.recipientId === CURRENT_RECIPIENT_ID)));
  const accept = useAppStore((s) => s.recipientAccept);
  const decline = useAppStore((s) => s.recipientDecline);
  const confirmDropoff = useAppStore((s) => s.confirmDropoff);

  return (
    <Screen>
      <Stack.Screen options={{ title: me.name }} />
      <LanguageToggle />
      <Title sub={`${me.contactName} · ${me.residents} residents`}>{t('recipient.title')}</Title>

      {offers.length === 0 ? <Body muted>{t('recipient.none')}</Body> : null}

      {offers.map((l) => {
        const donor = DONORS.find((d) => d.id === l.donorId)!;
        const arrival = new Date(Date.now() + (etaMinutes(distanceKm(donor.location, me.location)) + 20) * 60_000);
        const safeUntil = new Date(checkFoodSafety(l).safeUntil);
        return (
          <Card key={l.id} tone={l.status === 'awaitingRecipient' ? 'accent' : undefined}>
            <Body style={{ fontSize: 22, fontWeight: '800' }}>{t('recipient.mealsAvailable', { n: l.portions })}</Body>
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
                <Button title={`✓ ${t('recipient.accept')}`} onPress={() => accept(l.id)} />
                <Button title={t('recipient.decline')} variant="secondary" onPress={() => decline(l.id)} />
              </>
            ) : l.status === 'matching' || l.status === 'matched' ? (
              <Body>✓ {t('recipient.accepted')}</Body>
            ) : l.status === 'collected' ? (
              <>
                <Body>🛵 {t('recipient.onTheWay')}</Body>
                <Gap h={8} />
                <Button title="Scan volunteer QR on arrival (simulated)" onPress={() => confirmDropoff(l.id)} />
              </>
            ) : l.status === 'delivered' ? (
              <Body>{t('recipient.delivered')}</Body>
            ) : l.status === 'unmatched' ? (
              <Body>{t('recipient.cancelled')}</Body>
            ) : null}
          </Card>
        );
      })}

      <Button title="SMS fallback preview (basic phones)" variant="ghost" onPress={() => router.push('/recipient/sms-preview')} />
    </Screen>
  );
}
