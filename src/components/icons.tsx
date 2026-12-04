// Own simple line icons and logo mark, so no icon library is needed.
import Svg, { Path } from 'react-native-svg';

const PATHS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  add: 'M12 5v14M5 12h14',
  account: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6',
  meal: 'M3 12h18a9 9 0 0 1-6 8.5H9A9 9 0 0 1 3 12zM12 4v4M8 5v3M16 5v3',
  message: 'M4 5h16v11H9l-5 4z',
  mission: 'M12 21s-7-6.5-7-11.5a7 7 0 0 1 14 0C19 14.5 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  impact: 'M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z',
  ranks: 'M5 20v-7M12 20V5M19 20V10',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 4l9 16H3zM12 10v4M12 17v.5',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  badge: 'M12 15a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM8.5 14L7 21l5-2.5L17 21l-1.5-7',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, color, size = 24 }: { name: IconName; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={PATHS[name]} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** A table whose legs hold up a bridge arch. */
export function LogoMark({ color, width = 64 }: { color: string; width?: number }) {
  return (
    <Svg width={width} height={width * 0.72} viewBox="0 0 64 46" fill="none">
      <Path
        d="M4 7h56M11 42V7M53 42V7M11 42a21 21 0 0 1 42 0"
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
