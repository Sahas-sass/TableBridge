import { View } from 'react-native';

import { Icon } from '@/components/icons';
import { Body } from '@/components/ui';
import type { DietaryTag } from '@/core';
import { useT } from '@/i18n';
import { colors, space } from '@/theme';

/** The same diet questions every time, so a missing answer is visible instead of silent. */
export function DietList({ tags }: { tags: DietaryTag[] }) {
  const t = useT();
  const has = (x: DietaryTag) => tags.includes(x);
  const rows = [
    ...(['lowSpice', 'diabeticFriendly'] as const).map((x) => ({
      ok: has(x),
      text: has(x) ? t(`tag.${x}`) : `${t(`tag.${x}`)}: ${t('diet.notStated')}`,
    })),
    { ok: !has('containsNuts'), text: has('containsNuts') ? t('tag.containsNuts') : t('diet.noNuts') },
    { ok: !has('containsDairy'), text: has('containsDairy') ? t('tag.containsDairy') : t('diet.noDairy') },
    ...(['halal', 'vegetarian'] as const).filter(has).map((x) => ({ ok: true, text: t(`tag.${x}`) })),
  ];
  return (
    <View>
      {rows.map((r) => (
        <View key={r.text} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: 3 }}>
          <Icon name={r.ok ? 'check' : 'alert'} color={r.ok ? colors.accent : colors.warning} size={20} />
          <Body style={r.ok ? undefined : { color: colors.warning, fontWeight: '600' }}>{r.text}</Body>
        </View>
      ))}
    </View>
  );
}
