'use client';

import { useState } from 'react';
import { avatarFor, avatars } from '@/lib/auth/avatars';

const hairstyles = {
  waves: 'M12 38C7 17 20 7 32 7c17 0 24 12 21 29l4 15H43l3-22c-7 0-12-5-16-11-3 7-8 12-15 13l6 20H8Z',
  sweep: 'M13 29C9 10 23 5 34 8c14 0 20 10 17 22-4 0-10-4-16-11-5 5-13 9-22 10Z',
  curls: 'M12 31c-7-7-3-14 3-16-1-6 7-8 12-6 4-5 12-3 14 1 7-2 14 3 12 9 6 3 5 11 0 14L47 24c-9 4-21 4-30 0Z',
  bob: 'M11 45V28C11 15 20 8 32 8s21 7 21 20v17l-9 2 3-17c-8-1-15-6-18-11-4 6-7 9-13 11l4 17Z',
  crop: 'M14 28c-1-13 8-20 18-20 13 0 20 8 18 20l-5-6-26 1Z',
  wrap: 'M9 49V30C9 14 20 6 32 6c15 0 23 12 23 25v18l-15 5H20Zm9-21v6c0 11 7 17 14 17s14-7 14-17v-6c-5-7-11-10-14-10s-10 3-14 10Z',
};

export function Avatar({ id, large = false }: { id: string; large?: boolean }) {
  const avatar = avatarFor(id);
  const glasses = avatar.id === 'comet' || avatar.id === 'sage' || avatar.id === 'cedar';
  return <span aria-hidden="true" className={'eq-avatar eq-avatar--' + avatar.tone + (large ? ' eq-avatar--large' : '')}>
    <svg viewBox="0 0 64 64" fill="none" focusable="false">
      <path d="M5 64c2-13 11-18 27-18s25 5 27 18" fill={avatar.shirt} />
      <path d="M26 41h12v10c-3 4-9 4-12 0Z" fill={avatar.skin} />
      <path d="M16 26c0-12 7-17 16-17s16 5 16 17v9c0 10-7 16-16 16s-16-6-16-16Z" fill={avatar.skin} />
      <path d={hairstyles[avatar.cut]} fill={avatar.hair} fillRule="evenodd" />
      <g fill="#30232b"><circle cx="26" cy="33" r="1.5" /><circle cx="38" cy="33" r="1.5" /></g>
      <path d="M28 42c2 2 6 2 8 0" stroke="#573343" strokeWidth="1.4" strokeLinecap="round" />
      {glasses && <g stroke="#32314c" strokeWidth="1.2"><rect x="21" y="29.5" width="10" height="7" rx="3" /><rect x="33" y="29.5" width="10" height="7" rx="3" /><path d="M31 32h2" /></g>}
    </svg>
  </span>;
}

export function AvatarPicker({ selected = 'default' }: { selected?: string }) {
  const [picked, setPicked] = useState(selected);
  return <fieldset className="eq-field">
    <legend>Choose an avatar</legend>
    <div className="eq-avatar-options">
      {avatars.map(avatar => <label key={avatar.id}>
        <input type="radio" name="avatar" value={avatar.id} checked={picked === avatar.id} onChange={() => setPicked(avatar.id)} />
        <Avatar id={avatar.id} /><span>{avatar.label}</span>
      </label>)}
    </div>
  </fieldset>;
}
