import Link from 'next/link';
import { switchWorkspace } from '@/app/account/actions';
import { Avatar } from './Avatar';

export function ProfileCard({ profile, email, joined, teacherSpace, organisation, teacher }:
  { profile: { display_name: string; avatar_id: string }; email?: string; joined: string; teacherSpace: boolean;
    organisation?: string | null; teacher: boolean }) {
  const role = teacherSpace ? 'Teacher' : 'Player';
  const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(joined));
  return <section className="eq-profile-reference" data-space={teacherSpace ? 'teacher' : 'player'}>
    <header className="eq-profile-hero">
      <div className="eq-profile-identity">
        <Avatar id={profile.avatar_id} large />
        <div className="eq-profile-hero-copy">
          <h1 className="eq-tag" aria-label={role + ' Profile'}>{role}</h1>
          <p className="eq-profile-name">{profile.display_name}</p>
          {email && <p className="eq-profile-email">{email}</p>}
          <p>Member since <time dateTime={joined}>{date}</time></p>
          <Link href="/account/settings#profile" className="eq-btn eq-btn--primary eq-btn--sm">Edit profile</Link>
        </div>
      </div>
    </header>
    <div className="eq-profile-content">
      <section className={teacherSpace ? 'eq-card eq-account-card' : ''}>
        <h2 className="eq-subheading">{teacherSpace ? 'Account information' : 'Profile information'}</h2>
        <dl className="eq-profile-details">
          <div><dt>Display name</dt><dd>{profile.display_name}</dd></div>
          {email && <div><dt>Email address</dt><dd>{email}</dd></div>}
          <div><dt>Account type</dt><dd><span className="eq-tag">{role}</span></dd></div>
          {teacherSpace && <div><dt>Member since</dt><dd>{date}</dd></div>}
        </dl>
      </section>
      {teacherSpace && <div className="eq-stack">
        <section className="eq-card eq-account-card">
          <h2 className="eq-subheading">Professional information</h2>
          <dl className="eq-profile-details"><div><dt>School or organisation</dt><dd>{organisation || '—'}</dd></div></dl>
        </section>
        <section className="eq-card eq-account-card eq-stack">
          <h2 className="eq-subheading">Account actions</h2>
          <div className="eq-profile-actions">
            <Link href="/account/settings#profile" className="eq-btn eq-btn--outline">Edit profile</Link>
            <Link href="/account/settings#security" className="eq-btn eq-btn--outline">Change password</Link>
          </div>
        </section>
      </div>}
    </div>
    <div className="eq-profile-actions">
      <Link href="/hub" className="eq-btn eq-btn--outline">Game Hub</Link>
      {teacher && <form action={switchWorkspace.bind(null, teacherSpace ? 'player' : 'teacher')}>
        <button className="eq-btn eq-btn--secondary">
          {teacherSpace ? 'Switch to Player Space' : 'Switch to Teacher Space'}
        </button>
      </form>}
    </div>
  </section>;
}
