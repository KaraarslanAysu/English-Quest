'use client';

import { useRef } from 'react';
import { activateTeacher } from '@/app/account/actions';

export default function TeacherActivationDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  return <>
    <button ref={trigger} className="eq-btn eq-btn--outline" type="button"
      onClick={() => dialog.current?.showModal()}>Enable Teacher Space</button>
    <dialog ref={dialog} className="eq-card eq-account-dialog" aria-labelledby="teacher-activation-title"
      onClose={() => trigger.current?.focus()}>
      <div className="eq-stack">
        <h2 className="eq-subheading" id="teacher-activation-title">Enable Teacher Space?</h2>
        <p>This adds a Teacher Profile to your existing account. You can switch spaces whenever you like.</p>
        <div className="eq-profile-actions">
          <form method="dialog"><button className="eq-btn eq-btn--outline">Cancel</button></form>
          <form action={activateTeacher}><button className="eq-btn eq-btn--primary">Confirm activation</button></form>
        </div>
      </div>
    </dialog>
  </>;
}
