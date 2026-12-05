// Kamala's view: large text, high contrast, Sinhala/Tamil/English, pre-confirm before dispatch.
// Dignity: no photos of recipients, no public "charity" framing, private feedback only.

import { Stack } from 'expo-router';

import { DietList } from '@/components/DietList';
import { Hero } from '@/components/Hero';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Body, Button, Card, Gap, Label, Screen } from '@/components/ui';
import { SAFETY_RULES, checkFoodSafety, checkHandover, type ListingStatus } from '@/core';
import { DONORS } from '@/data/seed';
import { clock } from '@/format';
import { useT } from '@/i18n';
import { useAppStore, useRoleView } from '@/store/useAppStore';
import { colors } from '@/theme';

const ACTIVE: ListingStatus[] = ['awaitingRecipient', 'matching', 'escalated', 'matched', 'collected'];

export default function RecipientHome() {
  const t = useT();
  const { listings, recipients, volunteers, isPending } = useRoleView('recipient');
  const act = useAppStore((s) => s.act);
  const myId = useAppStore((s) => s.recipientId);
  const setRecipient = useAppStore((s) => s.setRecipient);
  const me = recipients.find((r) => r.id === myId)!;
  const offers = listings.filter((l) => l.recipientId === me.id);
  // Demo only: when the newest meals were offered to another home, let this phone follow them.
  const moved = listings[0] && ACTIVE.includes(listings[0].status) && listings[0].recipientId !== me.id ? listings[0] : undefined;
  const movedTo = recipients.find((r) => r.id === moved?.recipientId);

  // One question at a time, with the answer buttons always on screen.
  const question = offers.find((l) => l.status === 'awaitingRecipient');
  const shown = offers.filter((l) => l.status !== 'awaitingRecipient' || l === question);
  const active = offers.some((l) => ACTIVE.includes(l.status));

  return (
    <Screen
      hero={
        <Hero icon="account" name={me.contactName} place={me.name} headline={active ? undefined : t('recipient.title')}>
          <LanguageToggle />
        </Hero>
      }
      footer={
        question ? (
          <>
            <Button title={t('recipient.accept')} onPress={() => act('recipient', { type: 'recipientAccept', id: question.id })} />
            <Button title={t('recipient.decline')} variant="secondary" onPress={() => act('recipient', { type: 'recipientDecline', id: question.id })} />
          </>
        ) : null
      }
    >
      <Stack.Screen options={{ headerShown: false }} />

      {offers.length === 0 ? (
        <Card>
          <Body>{t('recipient.none')}</Body>
        </Card>
      ) : null}

      {shown.map((l) => {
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
        const rider = volunteers.find((v) => v.id === l.volunteerId);
        const riderInfo = rider && { name: rider.name, vehicle: t(`vehicle.${rider.vehicle}`) };
        const without = me.residents - l.portions;
        return (
          <Card key={l.id}>
            <Body style={{ fontSize: 22, lineHeight: 32, fontWeight: '700' }}>
              {t('recipient.forResidents', { n: l.portions, r: me.residents })}
            </Body>
            <Body muted>{t('recipient.from', { donor: donor.name })}</Body>
            {without > 0 ? <Body style={{ color: colors.warning, fontWeight: '600' }}>{t('recipient.short', { n: without })}</Body> : null}
            <Gap h={8} />
            {l.arrivalAt ? <Body style={{ fontWeight: '700' }}>{t('recipient.arrival', { time: clock(l.arrivalAt) })}</Body> : null}
            <Body muted>{t('recipient.safeUntil', { time: clock(checkFoodSafety(l).safeUntil) })}</Body>
            <Gap h={8} />

            {isPending(l.id) ? (
              <Body style={{ color: colors.warning, fontWeight: '700' }}>{t('recipient.notSent')}</Body>
            ) : l.status === 'matching' ? (
              <Body>{t('recipient.accepted')}</Body>
            ) : l.status === 'escalated' ? (
              <Body>{t('recipient.delayed')}</Body>
            ) : riderInfo ? (
              <Body>{t(l.status === 'collected' ? 'recipient.riderOnWay' : 'recipient.riderComing', riderInfo)}</Body>
            ) : null}

            {/* At the door only one question matters. */}
            {l.status === 'collected' ? (
              <>
                <Gap h={8} />
                <Body>{t(l.holdingTempC <= SAFETY_RULES.maxChilledTempC ? 'recipient.askCold' : 'recipient.askHot')}</Body>
                <Gap />
                <Button title={t('recipient.receive')} onPress={() => act('recipient', { type: 'dropoff', id: l.id })} />
                <Button title={t('recipient.problem')} variant="danger" onPress={() => act('recipient', { type: 'refuse', id: l.id })} />
              </>
            ) : (
              <>
                <Gap h={8} />
                <Label>{t('recipient.dietary')}</Label>
                <DietList tags={l.tags} />
              </>
            )}
          </Card>
        );
      })}

      {movedTo ? (
        <Card>
          <Label>{t('demo.next')}</Label>
          <Body>{t('demo.movedTo', { home: movedTo.name })}</Body>
          <Gap h={8} />
          <Button title={t('demo.continueAs', { name: movedTo.contactName })} variant="secondary" onPress={() => setRecipient(movedTo.id)} />
        </Card>
      ) : null}
    </Screen>
  );
}
