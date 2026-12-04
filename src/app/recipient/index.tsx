// Kamala's view: large text, high contrast, Sinhala/Tamil/English, pre-confirm before dispatch.
// Dignity: no photos of recipients, no public "charity" framing, private feedback only.

import { Stack } from 'expo-router';

import { DietList } from '@/components/DietList';
import { Hero } from '@/components/Hero';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Body, Button, Card, Gap, Label, Screen } from '@/components/ui';
import { SAFETY_RULES, checkFoodSafety, checkHandover, etaMinutes, distanceKm, type ListingStatus } from '@/core';
import { DONORS } from '@/data/seed';
import { useT } from '@/i18n';
import { useAppStore, useRoleView } from '@/store/useAppStore';
import { colors } from '@/theme';

const fmt = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const ACTIVE: ListingStatus[] = ['awaitingRecipient', 'matching', 'escalated', 'matched', 'collected'];

export default function RecipientHome() {
  const t = useT();
  const { listings, recipients, isPending } = useRoleView('recipient');
  const act = useAppStore((s) => s.act);
  const myId = useAppStore((s) => s.recipientId);
  const setRecipient = useAppStore((s) => s.setRecipient);
  const me = recipients.find((r) => r.id === myId)!;
  const offers = listings.filter((l) => l.recipientId === me.id);
  // Demo only: when the newest meals were offered to another home, let this phone follow them.
  const moved = listings[0] && ACTIVE.includes(listings[0].status) && listings[0].recipientId !== me.id ? listings[0] : undefined;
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
        // Finished or stopped: say only what matters now, never "meals available".
        const late = l.status === 'collected' && checkHandover(l, { tempC: l.holdingTempC, sealed: l.sealed }, new Date()).length > 0;
        if (l.status === 'expired' || late) {
          return (
            <Card key={l.id} tone="danger">
              <Body style={{ fontSize: 22, lineHeight: 32, fontWeight: '700', color: colors.danger }}>{t('recipient.doNotServe')}</Body>
              <Body>{t('recipient.unsafe')}</Body>
            </Card>
          );
        }
        if (l.status === 'delivered' || l.status === 'unmatched') {
          return (
            <Card key={l.id}>
              <Body>{t(l.status === 'delivered' ? 'recipient.delivered' : 'recipient.cancelled')}</Body>
            </Card>
          );
        }
        const donor = DONORS.find((d) => d.id === l.donorId)!;
        const arrival = new Date(Date.now() + (etaMinutes(distanceKm(donor.location, me.location)) + 20) * 60_000);
        const safeUntil = new Date(checkFoodSafety(l).safeUntil);
        return (
          <Card key={l.id}>
            <Body style={{ fontSize: 22, lineHeight: 32, fontWeight: '700' }}>{t('recipient.mealsAvailable', { n: l.portions })}</Body>
            <Body muted>{t('recipient.from', { donor: donor.name })}</Body>
            <Gap h={8} />
            {/* Once it is on the way, keep both door buttons on screen. */}
            {l.status === 'collected' ? null : (
              <>
                <Label>{t('recipient.dietary')}</Label>
                <DietList tags={l.tags} />
              </>
            )}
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
                <Body>{t(l.holdingTempC <= SAFETY_RULES.maxChilledTempC ? 'recipient.askCold' : 'recipient.askHot')}</Body>
                <Gap />
                <Button title={t('recipient.receive')} onPress={() => act('recipient', { type: 'dropoff', id: l.id })} />
                <Button title={t('recipient.problem')} variant="danger" onPress={() => act('recipient', { type: 'refuse', id: l.id })} />
              </>
            ) : l.status === 'escalated' ? (
              <Body>{t('recipient.delayed')}</Body>
            ) : null}
            {isPending(l.id) ? <Body muted>Saved on this phone, not sent yet.</Body> : null}
          </Card>
        );
      })}
    </Screen>
  );
}
