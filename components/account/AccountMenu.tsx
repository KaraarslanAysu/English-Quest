'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { signOut } from '@/app/(auth)/actions';
import { switchWorkspace } from '@/app/account/actions';
import { profilePath, type Workspace } from '@/lib/auth/workspace';
import { Avatar } from './Avatar';

export default function AccountMenu({ name, avatar, teacher, workspace }: { name: string; avatar: string; teacher: boolean; workspace: Workspace }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const control = useRef<HTMLElement>(null);

  const teacherSpace = workspace === 'teacher';

  function close(restoreFocus = false) {
    if (menu.current) menu.current.open = false;
    if (restoreFocus) control.current?.focus();
  }

  return <details ref={menu} className="eq-account-menu"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
    onKeyDown={event => { if (event.key === 'Escape' && menu.current?.open) { event.preventDefault(); close(true); } }}>
    <summary ref={control} className="eq-account-menu-trigger">
      <Avatar id={avatar} />
      <span className="eq-account-menu-identity">
        <span title={name}>{name}</span>
        <small>{teacherSpace ? 'Teacher Space' : 'Player Space'}</small>
      </span><span className="eq-account-chevron" aria-hidden="true" />
    </summary>
    <div className="eq-account-menu-panel">
      <Link href="/hub" onClick={() => close()}>Game Hub</Link>
      <Link href={profilePath(workspace)} onClick={() => close()}>My profile</Link>
      {teacher
        ? <form action={switchWorkspace.bind(null, teacherSpace ? 'player' : 'teacher')}>
          <button>{teacherSpace ? 'Switch to Player Space' : 'Switch to Teacher Space'}</button>
        </form>
        : <Link href="/account/settings#teacher-space" onClick={() => close()}>Enable Teacher Space</Link>}
      <Link href="/account/settings" onClick={() => close()}>Account settings</Link>
      <form action={signOut}><button>Sign out</button></form>
    </div>
  </details>;
}
