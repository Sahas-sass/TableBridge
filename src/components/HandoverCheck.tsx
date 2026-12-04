import { useState } from 'react';

import { Body, Button, Chip, Counter, Gap, Label, Row } from '@/components/ui';
import { checkHandover, type HandoverReading, type Listing } from '@/core';
import { colors } from '@/theme';

/** Quick tray check before a scan. If the food is unsafe, the only way forward is to stop. */
export function HandoverCheck({ listing, travelMin = 0, confirmLabel, onConfirm }: {
  listing: Listing;
  travelMin?: number;
  confirmLabel: string;
  onConfirm: (reading: HandoverReading) => void;
}) {
  const [tempC, setTemp] = useState(listing.holdingTempC);
  const [sealed, setSealed] = useState(listing.sealed);
  const issues = checkHandover(listing, { tempC, sealed }, new Date(), travelMin);

  return (
    <>
      <Label>Check the trays (fixed rules, not AI)</Label>
      <Counter label="Temperature" value={tempC} onChange={setTemp} step={5} unit="°C" />
      <Row>
        <Chip label="Trays still sealed" active={sealed} onPress={() => setSealed(!sealed)} />
      </Row>
      <Gap h={8} />
      {issues.map((i) => (
        <Body key={i} style={{ color: colors.danger }}>✕ {i}</Body>
      ))}
      <Gap h={8} />
      <Button
        title={issues.length ? 'Stop: do not hand over this food' : confirmLabel}
        variant={issues.length ? 'danger' : 'primary'}
        onPress={() => onConfirm({ tempC, sealed })}
      />
    </>
  );
}
