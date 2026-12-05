// Shared shell for each role: its own screen stack with its own bottom navigation bar.

import { Stack, router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TOUCH_MIN, colors, font, radius, space, stackOptions } from '@/theme';

import { Icon, type IconName } from './icons';
import { OfflineBanner } from './OfflineBanner';

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

/** `items[0]` is the role's home; detail screens keep it highlighted. */
export function RoleLayout({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const { bottom } = useSafeAreaInsets();
  const current = items.find((i) => i.href === pathname) ?? items[0];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flex: 1 }}>
        <Stack
          screenOptions={({ route }) => ({
            ...stackOptions,
            // Screens in the nav bar need no back arrow; detail screens do.
            ...(route.name !== 'index' && !items.some((i) => i.href.endsWith(`/${route.name}`)) ? null : { headerBackVisible: false, headerLeft: () => null }),
          })}
        />
      </View>
      <OfflineBanner />
      <View style={[s.bar, { marginBottom: space.md + bottom }]} accessibilityRole="tablist">
        {items.map((i) => {
          const active = i === current;
          const color = active ? colors.lime : colors.onAccent;
          return (
            <Pressable
              key={i.href}
              style={[s.item, active && s.active]}
              onPress={() => {
                if (i.href !== pathname) router.dismissTo(i.href as never);
              }}
              accessibilityRole="tab"
              accessibilityLabel={i.label}
              accessibilityState={{ selected: active }}
            >
              <Icon name={i.icon} color={color} size={22} />
              <Text style={[s.label, { color }]} numberOfLines={1}>{i.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', marginHorizontal: space.md, marginTop: space.xs, padding: 6, borderRadius: radius.pill, backgroundColor: colors.accent },
  item: { flex: 1, minHeight: TOUCH_MIN + 6, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  active: { backgroundColor: colors.accentDeep },
  label: { fontSize: font.tiny, lineHeight: 22, fontWeight: '600' },
});
