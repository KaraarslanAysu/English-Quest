'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { signOut } from '@/app/(auth)/actions';
import { Avatar } from './Avatar';

export default function AccountMenu({ name, avatar, teacher }: { name: string; avatar: string; teacher: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const control = useRef<HTMLElement>(null);

  function close(restoreFocus = false) {
    if (menu.current) menu.current.open = false;
    if (restoreFocus) control.current?.focus();
  }

  return <details ref={menu} className="eq-account-menu"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
    onKeyDown={event => { if (event.key === 'Escape' && menu.current?.open) { event.preventDefault(); close(true); } }}>
    <summary ref={control} className="eq-account-menu-trigger">
      <Avatar id={avatar} /><span title={name}>{name}</span><span className="eq-account-chevron" aria-hidden="true" />
    </summary>
    <div className="eq-account-menu-panel">
      <Link href="/hub" onClick={() => close()}>Game Hub</Link>
      <Link href="/account/player" onClick={() => close()}>Player Profile</Link>
      {teacher && <Link href="/account/teacher" onClick={() => close()}>Teacher Profile</Link>}
      <Link href="/account/settings" onClick={() => close()}>Account settings</Link>
      <form action={signOut}><button>Sign out</button></form>
    </div>
  </details>;
}
