'use client';

import { useState } from 'react';
import { avatarFor, avatars } from '@/lib/auth/avatars';

export function Avatar({ id, large = false }: { id: string; large?: boolean }) {
  const avatar = avatarFor(id);
  const shapes = {
    default: <><path d="M37 9a17 17 0 1 0 16 24A19 19 0 0 1 37 9Z" fill="#7953aa" /><path d="M48 13v10m-5-5h10M15 30v6m-3-3h6" stroke="#573883" /></>,
    comet: <><path d="m13 43 23-22m-13 29 18-17m-23 5 10-10" stroke="#5484a3" /><circle cx="42" cy="21" r="11" fill="#3c6586" /><circle cx="46" cy="17" r="3" fill="#b9ddf2" /></>,
    spark: <><path d="M32 9c2 14 8 20 22 23-14 3-20 9-22 23-3-14-9-20-23-23 14-3 20-9 23-23Z" fill="#96600c" /><path d="M49 10v10m-5-5h10" stroke="#795018" /></>,
    bloom: <><path d="M32 53V29m0 14c-11 0-17-5-17-12 8 0 13 3 17 9m0 6c10-1 16-6 17-13-8 0-14 4-17 10" stroke="#34715c" /><path d="M32 9c7-8 16 4 9 10 5 8-7 14-10 7-8 4-14-7-7-11-3-5 4-11 8-6Z" fill="#4d8268" /><circle cx="32" cy="18" r="3" fill="#fff1bc" /></>,
  };
  return <span aria-hidden="true" className={'eq-avatar eq-avatar--' + avatar.tone + (large ? ' eq-avatar--large' : '')}>
    <svg viewBox="0 0 64 64" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {shapes[avatar.id]}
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
