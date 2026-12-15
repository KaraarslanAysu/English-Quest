'use client';

import { useSyncExternalStore } from 'react';
import { signOut } from '@/app/(auth)/actions';

const sections = [
  { href: '#profile', label: 'Profile' },
  { href: '#security', label: 'Security' },
  { href: '#teacher-space', label: 'Teacher Space' },
];

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener('popstate', onChange);
  };
}

function activeSection() {
  const hash = window.location.hash;
  return sections.some(section => section.href === hash) ? hash : '#profile';
}

export default function SettingsNavigation() {
  const active = useSyncExternalStore(subscribe, activeSection, () => '#profile');
  return <nav className="eq-card eq-settings-nav" aria-label="Settings sections">
    {sections.map(section => <a key={section.href} href={section.href}
      aria-current={active === section.href ? 'location' : undefined}>{section.label}</a>)}
    <form action={signOut}><button className="eq-btn eq-btn--outline eq-btn--sm">Sign out</button></form>
  </nav>;
}
