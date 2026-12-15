import { Suspense } from 'react';
import { accountSession } from '@/lib/auth/profile';
import OnboardingForm from '@/components/account/OnboardingForm';

export default function Onboarding(props: { searchParams: Promise<{ status?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><OnboardingContent {...props} /></Suspense>;
}

async function OnboardingContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { user } = await accountSession();
  const name = user.user_metadata.display_name;
  const organisation = user.user_metadata.organisation_name;
  return <section className="eq-card eq-account-card eq-onboarding eq-stack">
    <header className="eq-auth-heading">
      <h1 className="eq-heading">Set up your profile</h1>
      <p>Pick a display name and an avatar for your account.</p>
    </header>
    {(await searchParams).status && <p role="alert">Your profile could not be saved. Check the fields and retry.</p>}
    <OnboardingForm name={typeof name === 'string' ? name.slice(0, 40) : ''}
      organisation={typeof organisation === 'string' ? organisation.slice(0, 100) : ''}
      teacherByDefault={user.user_metadata.onboarding_choice === 'teacher'} />
  </section>;
}
