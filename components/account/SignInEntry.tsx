'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { signIn, signInWithGoogle } from '@/app/(auth)/actions';
import { PasswordField } from '@/app/(auth)/fields';

export default function SignInEntry({ google }: { google: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <Link href="/sign-in" className="eq-btn eq-btn--secondary" onClick={event => {
      if (window.matchMedia('(min-width: 48rem)').matches && dialog.current?.showModal) {
        event.preventDefault();
        dialog.current.showModal();
      }
    }}>Sign in</Link>
    <dialog ref={dialog} className="eq-card eq-account-dialog" aria-labelledby="account-sign-in-heading">
      <div className="eq-stack">
        <h2 className="eq-subheading" id="account-sign-in-heading">Sign in</h2>
        <form className="eq-stack" action={signIn}>
          <label className="eq-field">Email<input className="eq-control" name="email" type="email" autoComplete="email" required /></label>
          <PasswordField current />
          <button className="eq-btn eq-btn--primary">Sign in</button>
        </form>
        {google && <form action={signInWithGoogle}><button className="eq-btn eq-btn--secondary">Continue with Google</button></form>}
        <Link href="/forgot-password">Forgot your password?</Link>
        <Link href="/register">Create a local test account</Link>
        <form method="dialog"><button className="eq-btn eq-btn--secondary">Close</button></form>
      </div>
    </dialog>
  </>;
}
