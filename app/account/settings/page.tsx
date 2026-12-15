import Link from 'next/link';
import { profileSession } from '@/lib/auth/profile';
import { AvatarPicker } from '@/components/account/Avatar';
import { signOut } from '@/app/(auth)/actions';
import { activateTeacher, deleteLocalAccount, editProfile, updateCredentials } from '../actions';

const messages: Record<string, string> = {
  saved: 'Changes saved.',
  'email-pending': 'Follow the email confirmation instructions to finish the change.',
  reauthenticate: 'This action requires your current account password.',
  invalid: 'Check the fields and try again.',
  failed: 'The change could not be completed. Try again.',
};

export default async function Settings({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { profile, teacher, user } = await profileSession();
  const { status } = await searchParams;
  const passwordAccount = user.identities?.some(identity => identity.provider === 'email');
  return <>
    <h1 className="eq-heading">Account settings</h1>
    {status && Object.hasOwn(messages, status) && <p role="status">{messages[status]}</p>}
    <form className="eq-card eq-account-card eq-stack" action={editProfile}>
      <label className="eq-field">Display name<input className="eq-control" name="displayName"
        maxLength={40} defaultValue={profile.display_name} required /></label>
      <AvatarPicker selected={profile.avatar_id} />
      {teacher && <label className="eq-field">School or organisation
        <input className="eq-control" name="organisation" maxLength={100} defaultValue={teacher.organisation_name ?? ''} />
      </label>}
      <button className="eq-btn eq-btn--primary">Save profile</button>
    </form>
    {teacher ? <Link href="/account/teacher">Teacher Space</Link>
      : <form action={activateTeacher}><button className="eq-btn eq-btn--secondary">Enable Teacher Space</button></form>}
    {passwordAccount && <form className="eq-card eq-account-card eq-stack" action={updateCredentials}>
      <h2 className="eq-subheading">Sign-in details</h2>
      <p>{user.email}</p>
      <label className="eq-field">Current password<input className="eq-control" type="password" name="currentPassword" autoComplete="current-password" required /></label>
      <p>Enter a new email address or a new password.</p>
      <label className="eq-field">New email<input className="eq-control" type="email" name="email" autoComplete="email" /></label>
      <label className="eq-field">New password<input className="eq-control" type="password" name="password" autoComplete="new-password" minLength={12} /></label>
      <label className="eq-field">Confirm new password<input className="eq-control" type="password" name="confirmPassword" autoComplete="new-password" /></label>
      <button className="eq-btn eq-btn--primary">Update sign-in details</button>
      <Link href="/forgot-password">Forgot your password?</Link>
    </form>}
    {passwordAccount && process.env.EQ_LOCAL_AUTH_ADMIN_KEY && <form className="eq-card eq-account-card eq-stack" action={deleteLocalAccount}>
      <h2 className="eq-subheading">Delete local test account</h2>
      <p>This permanently deletes this local test account and its profiles. Type DELETE to confirm.</p>
      <label className="eq-field">Confirmation<input className="eq-control" name="confirmation" required /></label>
      <label className="eq-field">Current password<input className="eq-control" type="password" name="currentPassword" autoComplete="current-password" required /></label>
      <button className="eq-btn eq-btn--secondary">Delete account</button>
    </form>}
    <form action={signOut}><button className="eq-btn eq-btn--secondary">Sign out</button></form>
  </>;
}
