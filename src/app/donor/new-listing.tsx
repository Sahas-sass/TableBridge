// Under a minute, one-handed: quantities are pre-filled, but every safety answer starts blank.
// Anything the app later calls "checked" must have been answered by a person.

import { Stack, router } from 'expo-router';
import { useState } from 'react';

import { Body, Button, Card, Chip, Counter, Gap, Label, NumberField, Row, Screen, YesNo } from '@/components/ui';
import { checkFoodSafety, type DietaryTag, type ListingInput } from '@/core';
import { CURRENT_DONOR_ID } from '@/data/seed';
import { translate } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme';

const SUITS: DietaryTag[] = ['lowSpice', 'halal', 'vegetarian', 'diabeticFriendly'];
/** Demo assumption, used until someone types the real weight. */
const KG_PER_TRAY = 4;
const COOKED = [
  { label: '1 h', hours: 1 },
  { label: '1½ h', hours: 1.5 },
  { label: '2 h', hours: 2 },
  { label: '2½ h', hours: 2.5 },
  { label: '3 h or more', hours: 3.1 },
];

export default function NewListing() {
  const create = useAppStore((s) => s.createListing);
  const [portions, setPortions] = useState(40);
  const [containers, setContainers] = useState(3);
  const [typed, setTyped] = useState<{ kg?: number }>();
  const weightKg = typed ? typed.kg : containers * KG_PER_TRAY;
  const [tags, setTags] = useState<DietaryTag[]>([]);
  const [nuts, setNuts] = useState<boolean>();
  const [dairy, setDairy] = useState<boolean>();
  const [hoursAgo, setHoursAgo] = useState<number>();
  const [temp, setTemp] = useState<number>();
  const [sealed, setSealed] = useState<boolean>();

  const answered =
    !!weightKg &&
    nuts !== undefined && dairy !== undefined && hoursAgo !== undefined && temp !== undefined && sealed !== undefined;
  const input: ListingInput | undefined = answered
    ? {
        donorId: CURRENT_DONOR_ID,
        portions,
        containers,
        weightKg,
        tags: [...tags, ...(nuts ? (['containsNuts'] as const) : []), ...(dairy ? (['containsDairy'] as const) : [])],
        cookedAt: new Date(Date.now() - hoursAgo * 3600_000).toISOString(),
        holdingTempC: temp,
        sealed,
      }
    : undefined;
  const safety = input && checkFoodSafety(input);

  const toggle = (t: DietaryTag) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  return (
    <Screen>
      <Stack.Screen options={{ title: 'List surplus' }} />

      <Card>
        <Label>How much food?</Label>
        <Counter label="Portions" value={portions} onChange={setPortions} step={5} />
        <Counter label="Trays" value={containers} onChange={setContainers} min={1} />
        <NumberField label={typed ? 'Weight' : 'Weight (estimate)'} unit="kg" value={weightKg} onChange={(kg) => setTyped({ kg })} />
      </Card>

      <Card>
        <Label>Who does it suit?</Label>
        <Body muted>Tick only what is true. We offer it only to homes it suits.</Body>
        <Gap h={8} />
        <Row wrap>
          {SUITS.map((t) => (
            <Chip key={t} label={translate('en', `tag.${t}` as never)} active={tags.includes(t)} onPress={() => toggle(t)} />
          ))}
        </Row>
        <Gap h={8} />
        <YesNo label="Contains nuts?" value={nuts} onChange={setNuts} />
        <YesNo label="Contains dairy?" value={dairy} onChange={setDairy} />
      </Card>

      <Card tone={safety && !safety.ok ? 'danger' : undefined}>
        <Label>Is it safe? (fixed rules, not AI)</Label>
        <Body>Cooked how long ago?</Body>
        <Gap h={8} />
        <Row wrap>
          {COOKED.map((c) => (
            <Chip key={c.label} label={c.label} active={hoursAgo === c.hours} onPress={() => setHoursAgo(c.hours)} />
          ))}
        </Row>
        <Gap h={8} />
        <NumberField label="Temperature now" unit="°C" value={temp} onChange={setTemp} />
        <YesNo label="Trays sealed?" value={sealed} onChange={setSealed} />
        {safety ? <Gap h={8} /> : null}
        {safety?.ok ? (
          <Body>Safe for another {Math.floor(safety.minutesRemaining / 60)}h {safety.minutesRemaining % 60}m.</Body>
        ) : null}
        {safety?.issues.map((i) => (
          <Body key={i} style={{ color: colors.danger }}>✕ {i}</Body>
        ))}
      </Card>

      <Button
        title={!safety ? 'Answer every question to send' : safety.ok ? 'Send listing' : 'Unsafe food cannot be sent'}
        onPress={() => input && router.replace(`/donor/listing/${create(input)}`)}
        disabled={!safety?.ok}
      />
    </Screen>
  );
}
