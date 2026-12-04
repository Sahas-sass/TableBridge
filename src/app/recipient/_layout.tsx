import { RoleLayout } from '@/components/RoleLayout';
import { useT } from '@/i18n';

export default function RecipientLayout() {
  const t = useT();
  return (
    <RoleLayout
      items={[
        { href: '/recipient', label: t('nav.meals'), icon: 'meal' },
        { href: '/recipient/sms-preview', label: 'SMS', icon: 'message' },
        { href: '/recipient/account', label: t('nav.account'), icon: 'account' },
      ]}
    />
  );
}
