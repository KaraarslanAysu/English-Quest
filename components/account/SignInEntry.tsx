'use client';

import Link from 'next/link';
import AuthBrand from './AuthBrand';
import '@/app/(auth)/auth.css';
import { useRef } from 'react';
import { signIn, signInWithGoogle } from '@/app/(auth)/actions';
import { PasswordField } from '@/app/(auth)/fields';

export default function SignInEntry({ google }: { google: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  return <>
    <Link ref={trigger} href="/sign-in" className="eq-btn eq-btn--outline eq-btn--sm" onClick={event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (window.matchMedia('(min-width: 48rem)').matches && dialog.current?.showModal) {
        event.preventDefault();
        dialog.current.showModal();
        requestAnimationFrame(() => {
          if (dialog.current?.open) dialog.current.querySelector<HTMLInputElement>('input[type=email]')?.focus();
        });
      }
    }}>Sign in</Link>
    <dialog ref={dialog} onClose={() => trigger.current?.focus()}
      className="eq-card eq-account-dialog" aria-labelledby="account-sign-in-heading">
      <div className="eq-stack">
        <AuthBrand>
          <form method="dialog">
            <button type="submit" className="eq-account-close" aria-label="Close sign-in">
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </form>
        </AuthBrand>
        <header className="eq-auth-heading">
          <span className="eq-auth-local">Local test</span>
          <h2 className="eq-heading" id="account-sign-in-heading">Sign in</h2>
          <p>Access your profile and jump back into your games.</p>
        </header>
        <form className="eq-stack" action={signIn}>
          <label className="eq-field">Email<input className="eq-control" name="email" type="email" autoComplete="email" required /></label>
          <PasswordField current />
          <button className="eq-btn eq-btn--primary">Sign in</button>
        </form>
        {google && <form action={signInWithGoogle}><button className="eq-btn eq-btn--outline eq-btn--block">Continue with Google</button></form>}
        <div className="eq-account-dialog-links">
          <Link href="/forgot-password">Forgot your password?</Link>
          <Link href="/register">Create a test account</Link>
        </div>
      </div>
    </dialog>
  </>;
}
