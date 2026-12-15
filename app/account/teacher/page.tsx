import { redirect } from 'next/navigation';
import { profileSession } from '@/lib/auth/profile';
import { ProfileCard } from '@/components/account/ProfileCard';

export default async function Teacher() {
  const { profile, teacher, user } = await profileSession();
  if (!teacher) redirect('/account/player');
  return <ProfileCard profile={profile} joined={user.created_at} teacherSpace teacher organisation={teacher.organisation_name} />;
}
