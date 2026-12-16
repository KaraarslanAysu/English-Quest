import AccountFeedback from '@/components/account/AccountFeedback';
import { Suspense } from 'react';
import { profileSession } from '@/lib/auth/profile';
import { activeWorkspace } from '@/lib/auth/workspace';
import { ProfileCard } from '@/components/account/ProfileCard';

export default function Player(props: { searchParams: Promise<{ status?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><PlayerContent {...props} /></Suspense>;
}

async function PlayerContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { profile, teacher, user } = await profileSession();
  const { status } = await searchParams;
  const workspace = teacher ? activeWorkspace(user.user_metadata.active_workspace, true) : undefined;
  return <><AccountFeedback key={status} status={status} /><ProfileCard profile={profile} email={user.email} joined={user.created_at} teacherSpace={false} workspace={workspace} /></>;
}
