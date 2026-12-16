import { Suspense } from 'react';
import { profileSession } from '@/lib/auth/profile';
import { ProfileCard } from '@/components/account/ProfileCard';

export default function Player() {
  return <Suspense fallback={<p role="status">Loading…</p>}><PlayerContent /></Suspense>;
}

async function PlayerContent() {
  const { profile, teacher, user } = await profileSession();
  return <ProfileCard profile={profile} email={user.email} joined={user.created_at} teacherSpace={false} teacher={Boolean(teacher)} />;
}
