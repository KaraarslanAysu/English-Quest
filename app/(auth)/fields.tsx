'use client';

import { minimumPasswordLength } from '@/lib/auth/password';

import { useId, useState } from 'react';
import './field.css';

export function PasswordField({ confirm = false, current = false, name, label, required = true, showRequirement = false }:
  { confirm?: boolean; current?: boolean; name?: string; label?: string; required?: boolean; showRequirement?: boolean }) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  const fieldLabel = label ?? (confirm ? 'Confirm password' : 'Password');
  return <div className="eq-field">
    <label htmlFor={id}>{fieldLabel}</label>
    <div className="eq-password-control">
      <input id={id} name={name ?? (confirm ? 'confirmPassword' : 'password')}
        type={visible ? 'text' : 'password'} className="eq-control" required={required}
        aria-describedby={showRequirement ? id + '-requirements' : undefined}
        minLength={current ? undefined : minimumPasswordLength} autoComplete={current ? 'current-password' : 'new-password'} />
      <button type="button" className="eq-password-toggle" onClick={() => setVisible(!visible)}
        aria-label={(visible ? 'Hide ' : 'Show ') + fieldLabel.toLowerCase()} aria-controls={id}>
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
          <circle cx="12" cy="12" r="2.5" />
          {visible && <path d="m3 3 18 18" />}
        </svg>
      </button>
    </div>
    {showRequirement && <p id={id + '-requirements'} className="eq-auth-field-note">Use at least {minimumPasswordLength} characters.</p>}
  </div>;
}
