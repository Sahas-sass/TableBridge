import type { Listing } from '@/core';
import type { Role } from '@/store/useAppStore';

/** Whose turn it is in the demo story, based on the newest donation. */
export function nextStep(latest: Listing | undefined): { role: Role; text: string } {
  switch (latest?.status) {
    case 'awaitingRecipient':
      return { role: 'recipient', text: 'Recipient reviews the meal offer' };
    case 'matching':
      return { role: 'volunteer', text: 'Volunteer accepts the mission' };
    case 'escalated':
      return { role: 'donor', text: 'No volunteer yet. Open the listing on the donor phone' };
    case 'matched':
      return { role: 'volunteer', text: 'Volunteer checks the trays and scans the hotel QR' };
    case 'collected':
      return { role: 'recipient', text: 'Volunteer checks in, then the recipient checks the food and scans' };
    case 'delivered':
      return { role: 'volunteer', text: 'Delivered. Open Impact on the volunteer phone' };
    case 'blocked':
      return { role: 'donor', text: 'Unsafe food blocked. Open the listing on the donor phone' };
    case 'expired':
      return { role: 'donor', text: 'Stopped for safety. Donor can list new food' };
    case 'unmatched':
      return { role: 'donor', text: 'No match tonight. Donor can list new food' };
    default:
      return { role: 'donor', text: 'Donor lists tonight’s surplus food' };
  }
}
