import { RoleLayout, type NavItem } from '@/components/RoleLayout';

const ITEMS: NavItem[] = [
  { href: '/volunteer', label: 'Missions', icon: 'mission' },
  { href: '/volunteer/passport', label: 'Impact', icon: 'impact' },
  { href: '/volunteer/leaderboard', label: 'Ranks', icon: 'ranks' },
  { href: '/volunteer/account', label: 'Account', icon: 'account' },
];

export default function VolunteerLayout() {
  return <RoleLayout items={ITEMS} />;
}
