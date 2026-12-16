import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { activeWorkspace } from '@/lib/auth/workspace';
import { profileSession } from '@/lib/auth/profile';

export default function Account() {
  return <Suspense fallback={<p role="status">Loading…</p>}><AccountContent /></Suspense>;
}

async function AccountContent(): Promise<never> {
  const { teacher, user } = await profileSession();
  redirect(activeWorkspace(user.user_metadata.active_workspace, Boolean(teacher)) === 'teacher' ? '/account/teacher' : '/hub');
}
