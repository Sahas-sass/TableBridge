import { useState } from 'react';

import { Body, Button, Card, Gap, Label } from './ui';

/** Always one tap away while riding. Calls are simulated because every contact is fictional. */
export function RideHelp({ hotel, home, onGiveUp }: { hotel: string; home?: string; onGiveUp: () => void }) {
  const [open, setOpen] = useState(false);
  const [called, setCalled] = useState('');
  if (!open) return <Button title="Get help" variant="secondary" onPress={() => setOpen(true)} />;
  return (
    <Card>
      <Label>Get help</Label>
      <Body>In danger? Stop somewhere safe and call 119 (police) or 1990 (ambulance).</Body>
      <Gap />
      {[hotel, ...(home ? [home] : [])].map((name) => (
        <Button key={name} title={`Call ${name}`} variant="secondary" onPress={() => setCalled(name)} />
      ))}
      {called ? <Body>Demo: this would call {called}. No call was made.</Body> : null}
      <Gap h={8} />
      <Button title="I can’t continue" variant="danger" onPress={onGiveUp} />
      <Body muted>We tell the hotel and the home for you. It does not affect your record.</Body>
      <Button title="Close" variant="ghost" onPress={() => setOpen(false)} />
    </Card>
  );
}
