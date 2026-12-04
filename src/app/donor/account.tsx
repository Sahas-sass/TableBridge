import { AccountScreen } from '@/components/AccountScreen';
import { CURRENT_DONOR_ID, DONORS } from '@/data/seed';

export default function DonorAccount() {
  const me = DONORS.find((d) => d.id === CURRENT_DONOR_ID)!;
  return <AccountScreen name={me.managerName} detail={`${me.name}, ${me.area}`} />;
}
