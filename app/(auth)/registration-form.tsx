'use client';

import { useState } from 'react';
import { register } from './actions';
import { PasswordField } from './fields';

export default function RegistrationForm() {
  const [accountType, setAccountType] = useState<'player' | 'teacher'>('player');
  return <form className="eq-stack eq-register-form" action={register}>
    <fieldset className="eq-auth-kind">
      <legend>Account type</legend>
      <label className="eq-auth-choice">
        <input type="radio" name="accountType" value="player" checked={accountType === 'player'}
          onChange={() => setAccountType('player')} />
        <span className="eq-auth-choice-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 7h8a4 4 0 0 1 3.9 3.2l1 4.7a2.1 2.1 0 0 1-3.5 2l-2.7-2.4H9.3l-2.7 2.4a2.1 2.1 0 0 1-3.5-2l1-4.7A4 4 0 0 1 8 7Z" />
            <path d="M8 9.5v4m-2-2h4M16 10h.01M18 12h.01" />
          </svg>
        </span>
        <span className="eq-auth-choice-copy"><strong>Player</strong><small>Explore games and set up your profile.</small></span>
      </label>
      <label className="eq-auth-choice">
        <input type="radio" name="accountType" value="teacher" checked={accountType === 'teacher'}
          onChange={() => setAccountType('teacher')} />
        <span className="eq-auth-choice-icon eq-auth-choice-icon--teacher" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 5h16v11H4zM8 20h8m-4-4v4M8 9h8m-8 3h5" />
          </svg>
        </span>
        <span className="eq-auth-choice-copy"><strong>Teacher</strong><small>Set up a profile with access to Teacher Space.</small></span>
      </label>
    </fieldset>
    <label className="eq-field">Display name<input className="eq-control eq-auth-name-control" name="displayName" maxLength={40} autoComplete="nickname" required /></label>
    {accountType === 'teacher' && <label className="eq-field">School or organisation (optional)
      <input className="eq-control" name="organisation" maxLength={100} autoComplete="organization" />
    </label>}
    <label className="eq-field">Email<input className="eq-control eq-auth-email-control" name="email" type="email" placeholder="Enter your email" autoComplete="email" required /></label>
    <div className="eq-register-passwords"><PasswordField showRequirement /><PasswordField confirm /></div>
    <button className="eq-btn eq-btn--primary">Create account</button>
  </form>;
}
