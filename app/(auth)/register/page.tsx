import { register } from '../actions';
import { googleAvailable } from '@/lib/auth/provider';
import { signInWithGoogle } from '../actions';
import { PasswordField } from '../fields';

export default async function Register({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  return <>
    <h1 className="eq-heading">Create a test account</h1>
    {status === 'invalid' && <p role="alert">Check the name fields and confirm your password.</p>}
    {status === 'unavailable' && <p role="alert">Registration requires email confirmation on this test server.</p>}
    <form className="eq-stack" action={register}>
      <label className="eq-field">Account type<select className="eq-control" name="accountType"><option value="player">Player</option><option value="teacher">Teacher</option></select></label>
      <label className="eq-field">Display name<input className="eq-control" name="displayName" maxLength={40} required /></label>
      <label className="eq-field">School or organisation (optional for teachers)<input className="eq-control" name="organisation" maxLength={100} /></label>
      <label className="eq-field">Email<input className="eq-control" name="email" type="email" autoComplete="email" required /></label>
      <PasswordField /><PasswordField confirm />
      <button className="eq-btn eq-btn--primary">Create account</button>
    </form>
    {await googleAvailable() && <form action={signInWithGoogle}><button className="eq-btn eq-btn--secondary">Continue with Google</button></form>}
  </>;
}
