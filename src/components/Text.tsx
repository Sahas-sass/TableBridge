import { Text as RNText, type TextProps } from 'react-native';

import { fontFamily } from '@/theme';

/** App text in Figtree. Sinhala and Tamil letters fall back to the phone's own font. */
export function Text({ style, ...props }: TextProps) {
  return <RNText {...props} style={[{ fontFamily }, style]} />;
}
