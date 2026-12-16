'use client';

import { useId, useRef } from 'react';
import { deleteLocalAccount } from '@/app/account/actions';
import { PasswordField } from '@/app/(auth)/fields';

export default function DeleteAccountDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const title = useId();
  return <section className="eq-account-danger" aria-labelledby={title + '-section'}>
    <div><h3 className="eq-subheading" id={title + '-section'}>Delete local test account</h3>
    <p>Permanently delete this account and its profiles.</p></div>
    <button ref={trigger} type="button" className="eq-btn eq-btn--outline" onClick={() => dialog.current?.showModal()}>
      Delete account…
    </button>
    <dialog ref={dialog} className="eq-card eq-account-dialog" aria-labelledby={title}
      onClose={() => trigger.current?.focus()}>
      <div className="eq-stack">
        <h2 className="eq-subheading" id={title}>Confirm account deletion</h2>
        <p>This action is permanent. Type DELETE and enter your current password to confirm.</p>
        <form method="dialog"><button className="eq-btn eq-btn--outline">Cancel</button></form>
        <form className="eq-stack" action={deleteLocalAccount}>
          <label className="eq-field">Confirmation<input className="eq-control" name="confirmation" required /></label>
          <PasswordField name="currentPassword" label="Current password" current />
          <button className="eq-btn eq-account-danger-button">Permanently delete account</button>
        </form>
      </div>
    </dialog>
  </section>;
}
