import { AccountScreen } from '@/components/AccountScreen';
import { useAppStore } from '@/store/useAppStore';

export default function RecipientAccount() {
  const me = useAppStore((s) => s.recipients.find((r) => r.id === s.recipientId)!);
  return <AccountScreen name={me.contactName} detail={`${me.name}, ${me.area}`} languages />;
}
