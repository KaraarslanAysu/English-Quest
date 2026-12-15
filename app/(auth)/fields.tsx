'use client';

import { useState } from 'react';

export function PasswordField({ confirm = false, current = false }: { confirm?: boolean; current?: boolean }) {
  const [visible, setVisible] = useState(false);
  return <div className="eq-field">
    <label htmlFor={confirm ? 'confirmPassword' : 'password'}>{confirm ? 'Confirm password' : 'Password'}</label>
    <input id={confirm ? 'confirmPassword' : 'password'} name={confirm ? 'confirmPassword' : 'password'}
      type={visible ? 'text' : 'password'} className="eq-control" required
      minLength={current ? undefined : 12} autoComplete={current ? 'current-password' : 'new-password'} />
    <button type="button" className="eq-btn" onClick={() => setVisible(!visible)}>
      {visible ? 'Hide' : 'Show'} {confirm ? 'password confirmation' : 'password'}
    </button>
  </div>;
}
