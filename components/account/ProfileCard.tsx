import Link from 'next/link';
import { Avatar } from './Avatar';

export function ProfileCard({ profile, joined, teacherSpace, organisation, teacher }:
  { profile: { display_name: string; avatar_id: string }; joined: string; teacherSpace: boolean;
    organisation?: string | null; teacher: boolean }) {
  return <section className="eq-card eq-profile-card" data-space={teacherSpace ? 'teacher' : 'player'}>
    <header className="eq-profile-hero">
      <div className="eq-profile-identity">
        <Avatar id={profile.avatar_id} large />
        <div>
          <span className="eq-profile-role">{teacherSpace ? 'Teacher Space' : 'Player Space'}</span>
          <h1 className="eq-heading">{teacherSpace ? 'Teacher Profile' : 'Player Profile'}</h1>
          <p className="eq-profile-name">{profile.display_name}</p>
        </div>
      </div>
    </header>
    <div className="eq-account-card eq-stack">
      <dl className="eq-profile-details">
        <div><dt>Member since</dt><dd><time dateTime={joined}>{new Intl.DateTimeFormat('en-GB', {
          dateStyle: 'medium', timeZone: 'UTC',
        }).format(new Date(joined))}</time></dd></div>
        {organisation && <div><dt>School or organisation</dt><dd>{organisation}</dd></div>}
      </dl>
      <div className="eq-profile-actions">
        <Link href="/hub" className="eq-btn eq-btn--primary">Game Hub</Link>
        <Link href="/account/settings#profile" className="eq-btn eq-btn--outline">Edit profile</Link>
        {teacher && <Link href={teacherSpace ? '/account/player' : '/account/teacher'} className="eq-btn eq-btn--secondary">
          {teacherSpace ? 'Switch to Player Space' : 'Switch to Teacher Space'}
        </Link>}
      </div>
    </div>
  </section>;
}
