'use client';

import { useId, useRef } from 'react';
import { switchWorkspace } from '@/app/account/actions';
import type { Workspace } from '@/lib/auth/workspace';

export default function WorkspaceSwitchDialog({ target, className }: { target: Workspace; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const title = useId();
  const description = useId();
  const space = target === 'teacher' ? 'Teacher Space' : 'Player Space';

  return <>
    <button ref={trigger} className={className} type="button" aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>Switch to {space}</button>
    <dialog ref={dialog} className="eq-card eq-account-dialog eq-workspace-dialog" data-space={target}
      aria-labelledby={title} aria-describedby={description} onClose={() => trigger.current?.focus()}>
      <div className="eq-stack">
        <h2 className="eq-subheading" id={title}>Switch to {space}?</h2>
        <p id={description}>Your profiles, permissions and saved content will stay the same.</p>
        <div className="eq-profile-actions">
          <form method="dialog"><button type="submit" className="eq-btn eq-btn--outline">Cancel</button></form>
          <form action={switchWorkspace.bind(null, target)} onSubmit={() => dialog.current?.close()}>
            <button type="submit" className="eq-btn eq-workspace-confirm">Switch space</button>
          </form>
        </div>
      </div>
    </dialog>
  </>;
}
