// "<60s one-handed listing": big counters, tap-chips, live deterministic safety check.

import { Stack, router } from 'expo-router';
import { useMemo, useState } from 'react';

import { Body, Button, Card, Chip, Counter, Gap, Label, Row, Screen } from '@/components/ui';
import { checkFoodSafety, type DietaryTag, type ListingInput } from '@/core';
import { CURRENT_DONOR_ID } from '@/data/seed';
import { translate } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme';

const TAGS: DietaryTag[] = ['halal', 'vegetarian', 'lowSpice', 'containsDairy', 'diabeticFriendly', 'containsNuts'];

export default function NewListing() {
  const create = useAppStore((s) => s.createListing);
  const [portions, setPortions] = useState(40);
  const [containers, setContainers] = useState(3);
  const [weightKg, setWeight] = useState(12);
  const [tags, setTags] = useState<DietaryTag[]>(['halal', 'lowSpice']);
  const [hoursAgo, setHoursAgo] = useState(1.5);
  const [temp, setTemp] = useState(65);
  const [sealed, setSealed] = useState(true);

  const input: ListingInput = useMemo(
    () => ({
      donorId: CURRENT_DONOR_ID,
      portions,
      containers,
      weightKg,
      tags,
      cookedAt: new Date(Date.now() - hoursAgo * 3600_000).toISOString(),
      holdingTempC: temp,
      sealed,
    }),
    [portions, containers, weightKg, tags, hoursAgo, temp, sealed],
  );
  const safety = checkFoodSafety(input);

  const toggle = (t: DietaryTag) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  const submit = () => {
    router.replace(`/donor/listing/${create(input)}`);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'List surplus' }} />

      <Card>
        <Label>How much food?</Label>
        <Counter label="Portions" value={portions} onChange={setPortions} step={5} />
        <Counter label="Sealed trays" value={containers} onChange={setContainers} min={1} />
        <Counter label="Weight" value={weightKg} onChange={setWeight} unit="kg" min={1} />
      </Card>

      <Card>
        <Label>Dietary tags</Label>
        <Row wrap>
          {TAGS.map((t) => (
            <Chip key={t} label={translate('en', `tag.${t}` as never)} active={tags.includes(t)} onPress={() => toggle(t)} />
          ))}
        </Row>
      </Card>

      <Card tone={safety.ok ? undefined : 'danger'}>
        <Label>Safety check (fixed rules, not AI)</Label>
        <Counter label="Cooked (hours ago)" value={hoursAgo} onChange={setHoursAgo} step={0.5} />
        <Counter label="Holding temp" value={temp} onChange={setTemp} step={5} unit="°C" />
        <Row>
          <Chip label="Trays sealed / covered" active={sealed} onPress={() => setSealed(!sealed)} />
        </Row>
        <Gap h={8} />
        {safety.ok ? (
          <Body>✓ Safe: {Math.floor(safety.minutesRemaining / 60)}h {safety.minutesRemaining % 60}m left in the 4-hour window.</Body>
        ) : (
          safety.issues.map((i) => (
            <Body key={i} style={{ color: colors.danger }}>
              ✕ {i}
            </Body>
          ))
        )}
      </Card>

      <Button
        title={safety.ok ? 'Send listing' : 'Fix the safety issues first'}
        onPress={submit}
        disabled={!safety.ok}
      />
      <Body muted>Unsafe food is never sent. Rewards never depend on food volume.</Body>
    </Screen>
  );
}
