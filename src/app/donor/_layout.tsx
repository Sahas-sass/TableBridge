import { RoleLayout, type NavItem } from '@/components/RoleLayout';

const ITEMS: NavItem[] = [
  { href: '/donor', label: 'Home', icon: 'home' },
  { href: '/donor/new-listing', label: 'List food', icon: 'add' },
  { href: '/donor/account', label: 'Account', icon: 'account' },
];

export default function DonorLayout() {
  return <RoleLayout items={ITEMS} />;
}
