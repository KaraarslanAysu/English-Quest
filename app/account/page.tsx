import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { profileSession } from '@/lib/auth/profile';

export default function Account() {
  return <Suspense fallback={<p role="status">Loading…</p>}><AccountContent /></Suspense>;
}

async function AccountContent(): Promise<never> {
  const { teacher } = await profileSession();
  redirect(teacher ? '/account/teacher' : '/hub');
}
