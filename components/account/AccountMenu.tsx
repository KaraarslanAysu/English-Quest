'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { signOut } from '@/app/(auth)/actions';
import { profilePath, type Workspace } from '@/lib/auth/workspace';
import { Avatar } from './Avatar';
import WorkspaceSwitchDialog from './WorkspaceSwitchDialog';

export default function AccountMenu({ name, avatar, teacher, workspace }: { name: string; avatar: string; teacher: boolean; workspace: Workspace }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const control = useRef<HTMLElement>(null);

  const teacherSpace = workspace === 'teacher';

  function close(restoreFocus = false) {
    if (menu.current) menu.current.open = false;
    if (restoreFocus) control.current?.focus();
  }

  return <details ref={menu} className="eq-account-menu"
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget) && !event.currentTarget.querySelector('dialog[open]')) close();
    }}
    onKeyDown={event => {
      if (event.key === 'Escape' && event.currentTarget.open && !event.currentTarget.querySelector('dialog[open]')) {
        event.preventDefault();
        close(true);
      }
    }}>
    <summary ref={control} className="eq-account-menu-trigger">
      <Avatar id={avatar} />
      <span className="eq-account-menu-identity">
        <span title={name}>{name}</span>
        <small>{teacherSpace ? 'Teacher Space' : 'Player Space'}</small>
      </span><span className="eq-account-chevron" aria-hidden="true" />
    </summary>
    <div className="eq-account-menu-panel">
      <Link href="/#games" onClick={() => close()}>Games</Link>
      <Link href={profilePath(workspace)} onClick={() => close()}>My profile</Link>
      {teacher
        ? <WorkspaceSwitchDialog key={workspace} target={teacherSpace ? 'player' : 'teacher'} />
        : <Link href="/account/settings#teacher-space" onClick={() => close()}>Enable Teacher Space</Link>}
      <Link href="/account/settings" onClick={() => close()}>Account settings</Link>
      <form action={signOut}><button>Sign out</button></form>
    </div>
  </details>;
}
