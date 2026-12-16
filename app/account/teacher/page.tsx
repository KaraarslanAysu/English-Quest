import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { profileSession } from '@/lib/auth/profile';
import { ProfileCard } from '@/components/account/ProfileCard';

export default function Teacher() {
  return <Suspense fallback={<p role="status">Loading…</p>}><TeacherContent /></Suspense>;
}

async function TeacherContent() {
  const { profile, teacher, user } = await profileSession();
  if (!teacher) redirect('/account/player');
  return <ProfileCard profile={profile} email={user.email} joined={user.created_at} teacherSpace teacher organisation={teacher.organisation_name} />;
}
