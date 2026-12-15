import { profileSession } from '@/lib/auth/profile';
import { ProfileCard } from '@/components/account/ProfileCard';

export default async function Player() {
  const { profile, teacher, user } = await profileSession();
  return <ProfileCard profile={profile} joined={user.created_at} teacherSpace={false} teacher={Boolean(teacher)} />;
}
