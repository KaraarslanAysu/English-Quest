import Link from 'next/link';
import { Avatar } from './Avatar';
import { signOut } from '@/app/(auth)/actions';

export function ProfileCard({ profile, joined, teacherSpace, organisation, teacher }:
  { profile: { display_name: string; avatar_id: string }; joined: string; teacherSpace: boolean;
    organisation?: string | null; teacher: boolean }) {
  return <section className="eq-card eq-account-card eq-stack eq-profile-card" data-space={teacherSpace ? 'teacher' : 'player'}>
    <h1 className="eq-heading">{teacherSpace ? 'Teacher Profile' : 'Player Profile'}</h1>
    <div className="eq-profile-identity">
      <Avatar id={profile.avatar_id} large />
      <div>
        <h2 className="eq-subheading">{profile.display_name}</h2>
        <span className="eq-tag">{teacherSpace ? 'Teacher' : 'Player'}</span>
        <p>Member since <time dateTime={joined}>{new Intl.DateTimeFormat('en-GB', {
          dateStyle: 'medium', timeZone: 'UTC',
        }).format(new Date(joined))}</time></p>
      </div>
    </div>
    {organisation && <dl className="eq-profile-organisation"><dt>School or organisation</dt><dd>{organisation}</dd></dl>}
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
