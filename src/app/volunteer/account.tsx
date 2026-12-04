import { AccountScreen } from '@/components/AccountScreen';
import { CURRENT_VOLUNTEER_ID } from '@/data/seed';
import { useAppStore } from '@/store/useAppStore';

export default function VolunteerAccount() {
  const me = useAppStore((s) => s.volunteers.find((v) => v.id === CURRENT_VOLUNTEER_ID)!);
  return <AccountScreen name={me.name} detail={`Volunteer, ${me.vehicle}`} />;
}
