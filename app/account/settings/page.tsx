import { Suspense } from 'react';
import Link from 'next/link';
import { PasswordField } from '@/app/(auth)/fields';
import { profileSession } from '@/lib/auth/profile';
import { AvatarPicker } from '@/components/account/Avatar';
import DeleteAccountDialog from '@/components/account/DeleteAccountDialog';
import { signOut } from '@/app/(auth)/actions';
import { activateTeacher, editProfile, updateEmail, updatePassword } from '../actions';

const messages: Record<string, string> = {
  saved: 'Changes saved.',
  'email-pending': 'Follow the links in Mailpit to confirm the email change.',
  reauthenticate: 'This action requires your current account password.',
  invalid: 'Check the fields and try again.',
  failed: 'The change could not be completed. Try again.',
};

export default function Settings(props: { searchParams: Promise<{ status?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><SettingsContent {...props} /></Suspense>;
}

async function SettingsContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { profile, teacher, user } = await profileSession();
  const { status } = await searchParams;
  const passwordAccount = user.identities?.some(identity => identity.provider === 'email');
  return <>
    <h1 className="eq-heading">Account settings</h1>
    <div className="eq-settings-layout">
      <nav className="eq-card eq-settings-nav" aria-label="Settings sections">
        <a href="#profile">Profile</a><a href="#security">Security</a><a href="#teacher-space">Teacher Space</a>
        <form action={signOut}><button className="eq-btn eq-btn--outline eq-btn--sm">Sign out</button></form>
      </nav>
      <div className="eq-stack eq-settings-panels">
        {status && Object.hasOwn(messages, status) && <p className="eq-settings-status" role="status">{messages[status]}</p>}
        <section id="profile" className="eq-card eq-account-card eq-stack" aria-labelledby="profile-heading">
          <h2 className="eq-subheading" id="profile-heading">Profile</h2>
          <form className="eq-stack" action={editProfile}>
            <label className="eq-field">Display name<input className="eq-control" name="displayName"
              maxLength={40} defaultValue={profile.display_name} required /></label>
            <AvatarPicker selected={profile.avatar_id} />
            <button className="eq-btn eq-btn--primary">Save profile</button>
          </form>
        </section>
        <section id="security" className="eq-card eq-account-card eq-stack" aria-labelledby="security-heading">
          <h2 className="eq-subheading" id="security-heading">Security</h2>
          {user.email && <p className="eq-verification-address">{user.email}</p>}
          {passwordAccount && <>
            <details className="eq-account-disclosure">
              <summary>Change email address</summary>
              <form className="eq-stack" action={updateEmail}>
                <label className="eq-field">New email<input className="eq-control" type="email" name="email"
                  maxLength={254} autoComplete="email" required /></label>
                <PasswordField name="currentPassword" label="Current password" current />
                <button className="eq-btn eq-btn--primary">Send email confirmation</button>
              </form>
            </details>
            <details className="eq-account-disclosure">
              <summary>Change password</summary>
              <form className="eq-stack" action={updatePassword}>
                <PasswordField name="currentPassword" label="Current password" current />
                <PasswordField name="password" label="New password" />
                <PasswordField name="confirmPassword" label="Confirm new password" />
                <button className="eq-btn eq-btn--primary">Change password</button>
                <Link href="/forgot-password">Forgot your password?</Link>
              </form>
            </details>
          </>}
          {passwordAccount && process.env.EQ_LOCAL_AUTH_ADMIN_KEY && <DeleteAccountDialog />}
        </section>
        <section id="teacher-space" className="eq-card eq-account-card eq-stack" aria-labelledby="teacher-heading">
          <h2 className="eq-subheading" id="teacher-heading">Teacher Space</h2>
          {teacher ? <>
            <form className="eq-stack" action={editProfile}>
              <input type="hidden" name="section" value="teacher" />
              <label className="eq-field">School or organisation
                <input className="eq-control" name="organisation" maxLength={100} defaultValue={teacher.organisation_name ?? ''} />
              </label>
              <button className="eq-btn eq-btn--primary">Save organisation</button>
            </form>
            <Link href="/account/teacher">Teacher Profile</Link>
          </> : <form action={activateTeacher}><button className="eq-btn eq-btn--outline">Enable Teacher Space</button></form>}
        </section>
      </div>
    </div>
  </>;
}
