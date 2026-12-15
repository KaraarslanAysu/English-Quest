'use client';

import { useState } from 'react';
import { register } from './actions';
import { PasswordField } from './fields';

export default function RegistrationForm() {
  const [accountType, setAccountType] = useState<'player' | 'teacher'>('player');
  return <form className="eq-stack" action={register}>
    <fieldset className="eq-auth-kind">
      <legend>Account type</legend>
      <label className="eq-auth-choice">
        <input type="radio" name="accountType" value="player" checked={accountType === 'player'}
          onChange={() => setAccountType('player')} />
        <span><strong>Player</strong><small>Explore games and set up your profile.</small></span>
      </label>
      <label className="eq-auth-choice">
        <input type="radio" name="accountType" value="teacher" checked={accountType === 'teacher'}
          onChange={() => setAccountType('teacher')} />
        <span><strong>Teacher</strong><small>Set up a profile with access to Teacher Space.</small></span>
      </label>
    </fieldset>
    <label className="eq-field">Display name<input className="eq-control" name="displayName" maxLength={40} autoComplete="nickname" required /></label>
    {accountType === 'teacher' && <label className="eq-field">School or organisation (optional)
      <input className="eq-control" name="organisation" maxLength={100} autoComplete="organization" />
    </label>}
    <label className="eq-field">Email<input className="eq-control" name="email" type="email" autoComplete="email" required /></label>
    <PasswordField /><PasswordField confirm />
    <button className="eq-btn eq-btn--primary">Create account</button>
  </form>;
}
