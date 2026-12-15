import Link from 'next/link';
import { Avatar } from './Avatar';
import { signOut } from '@/app/(auth)/actions';

export function ProfileCard({ profile, joined, teacherSpace, organisation, teacher }:
  { profile: { display_name: string; avatar_id: string }; joined: string; teacherSpace: boolean;
    organisation?: string | null; teacher: boolean }) {
  return <section className="eq-card eq-account-card eq-stack">
    <h1 className="eq-heading">{teacherSpace ? 'Teacher Profile' : 'Player Profile'}</h1>
    <div className="eq-row"><Avatar id={profile.avatar_id} /><strong>{profile.display_name}</strong></div>
    {organisation && <p>{organisation}</p>}
    <p>Member since <time dateTime={joined}>{new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'medium', timeZone: 'UTC',
    }).format(new Date(joined))}</time></p>
    <div className="eq-row">
      <Link href="/hub" className="eq-btn eq-btn--primary">Game Hub</Link>
      <Link href="/account/settings" className="eq-btn eq-btn--secondary">Edit profile</Link>
      {teacher && <Link href={teacherSpace ? '/account/player' : '/account/teacher'}>
        {teacherSpace ? 'Switch to Player Space' : 'Switch to Teacher Space'}
      </Link>}
    </div>
    <form action={signOut}><button className="eq-btn eq-btn--secondary">Sign out</button></form>
  </section>;
}
