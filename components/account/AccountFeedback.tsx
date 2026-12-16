'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const messages = {
  saved: 'Changes saved.',
  'email-pending': 'Follow the links in Mailpit to confirm the email change.',
  'email-changed': 'Email address updated.',
  reauthenticate: 'This action requires your current account password.',
  invalid: 'Check the fields and try again.',
  failed: 'The change could not be completed. Try again.',
  'teacher-required': 'Enable Teacher Space before switching to it.',
  'teacher-enabled': 'Teacher Space is enabled. Switch to it when you are ready.',
  'workspace-player': 'Switched to Player Space.',
  'workspace-teacher': 'Switched to Teacher Space.',
} as const;

export default function AccountFeedback({ status }: { status?: string }) {
  const router = useRouter();
  const [dismissed, setDismissed] = useState(false);
  if (!status || dismissed || !Object.hasOwn(messages, status)) return null;
  const error = ['reauthenticate', 'invalid', 'failed', 'teacher-required'].includes(status);
  return <div className="eq-account-toast" data-error={error || undefined}>
    <p role={error ? 'alert' : 'status'}>{messages[status as keyof typeof messages]}</p>
    <button type="button" className="eq-account-close" aria-label="Dismiss notification"
      onClick={() => {
        setDismissed(true);
        const url = new URL(window.location.href);
        url.searchParams.delete('status');
        router.replace(url.pathname + url.search + url.hash, { scroll: false });
      }}>×</button>
  </div>;
}
