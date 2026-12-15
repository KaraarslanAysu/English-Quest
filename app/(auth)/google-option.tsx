import { Suspense } from 'react';
import { googleAvailable } from '@/lib/auth/provider';
import { signInWithGoogle } from './actions';

async function GoogleOption() {
  if (!await googleAvailable()) return null;
  return <form action={signInWithGoogle}>
    <button className="eq-btn eq-btn--outline eq-btn--block">Continue with Google</button>
  </form>;
}

export default function GoogleSignInOption() {
  return <Suspense fallback={null}><GoogleOption /></Suspense>;
}
