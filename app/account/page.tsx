import { redirect } from 'next/navigation';
import { profileSession } from '@/lib/auth/profile';

export default async function Account() {
  const { teacher } = await profileSession();
  redirect(teacher ? '/account/teacher' : '/hub');
}
