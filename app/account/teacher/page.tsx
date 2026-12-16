import AccountFeedback from '@/components/account/AccountFeedback';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { profileSession } from '@/lib/auth/profile';
import { activeWorkspace } from '@/lib/auth/workspace';
import { ProfileCard } from '@/components/account/ProfileCard';

export default function Teacher(props: { searchParams: Promise<{ status?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><TeacherContent {...props} /></Suspense>;
}

async function TeacherContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { profile, teacher, user } = await profileSession();
  if (!teacher) redirect('/account/player');
  const { status } = await searchParams;
  const workspace = activeWorkspace(user.user_metadata.active_workspace, true);
  return <><AccountFeedback key={status} status={status} /><ProfileCard profile={profile} email={user.email} joined={user.created_at} teacherSpace workspace={workspace} organisation={teacher.organisation_name} /></>;
}
