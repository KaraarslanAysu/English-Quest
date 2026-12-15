import { Suspense } from 'react';
import { accountSession } from '@/lib/auth/profile';
import { AvatarPicker } from '@/components/account/Avatar';
import { onboard } from '../actions';

export default function Onboarding(props: { searchParams: Promise<{ status?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><OnboardingContent {...props} /></Suspense>;
}

async function OnboardingContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { user } = await accountSession();
  const name = user.user_metadata.display_name;
  const organisation = user.user_metadata.organisation_name;
  return <section className="eq-card eq-account-card eq-stack">
    <h1 className="eq-heading">Set up your profile</h1>
    {(await searchParams).status && <p role="alert">Your profile could not be saved. Check the fields and retry.</p>}
    <form className="eq-stack" action={onboard}>
      <label className="eq-field">Display name<input className="eq-control" name="displayName"
        defaultValue={typeof name === 'string' ? name.slice(0, 40) : ''} maxLength={40} required /></label>
      <label><input type="checkbox" name="teacher" value="yes"
        defaultChecked={user.user_metadata.onboarding_choice === 'teacher'} /> Enable Teacher Space</label>
      <label className="eq-field">School or organisation (optional for teachers)
        <input className="eq-control" name="organisation" maxLength={100}
          defaultValue={typeof organisation === 'string' ? organisation.slice(0, 100) : ''} />
      </label>
      <AvatarPicker />
      <button className="eq-btn eq-btn--primary">Continue</button>
    </form>
  </section>;
}
