import { useState } from 'react';

import { Body, Button, Gap, NumberField, YesNo } from '@/components/ui';
import { checkHandover, type HandoverReading, type Listing } from '@/core';
import { colors } from '@/theme';

/** Tray check before the pickup scan. Starts blank; if the food is unsafe, the only way forward is to stop. */
export function HandoverCheck({ listing, travelMin, confirmLabel, onConfirm }: {
  listing: Listing;
  travelMin: number;
  confirmLabel: string;
  onConfirm: (reading: HandoverReading) => void;
}) {
  const [tempC, setTemp] = useState<number>();
  const [sealed, setSealed] = useState<boolean>();
  const reading = tempC !== undefined && sealed !== undefined ? { tempC, sealed } : undefined;
  const issues = reading ? checkHandover(listing, reading, new Date(), travelMin) : [];

  return (
    <>
      <NumberField label="Food temperature" unit="°C" value={tempC} onChange={setTemp} />
      <YesNo label="Trays sealed?" value={sealed} onChange={setSealed} />
      <Gap h={8} />
      {issues.map((i) => (
        <Body key={i} style={{ color: colors.danger }}>✕ {i}</Body>
      ))}
      <Gap h={8} />
      <Button
        title={!reading ? 'Check the trays first' : issues.length ? 'Stop: do not take this food' : confirmLabel}
        variant={issues.length ? 'danger' : 'primary'}
        disabled={!reading}
        onPress={() => reading && onConfirm(reading)}
      />
    </>
  );
}
