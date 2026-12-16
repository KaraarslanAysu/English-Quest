'use client';

import { useId, useRef, useState } from 'react';
import { avatarFor, avatarGroup, avatarGroups, avatars } from '@/lib/auth/avatars';

const icons = { default: '☾', comet: '◇', spark: '✦', bloom: '✿' };

export function Avatar({ id, large = false }: { id: string; large?: boolean }) {
  const avatar = avatarFor(id);
  const group = avatarGroup(avatar.id);
  const index = avatars.findIndex(item => item.id === avatar.id) - (group === 'animals' ? 16 : 4);
  return <span aria-hidden="true" className={'eq-avatar eq-avatar--' + avatar.tone + (large ? ' eq-avatar--large' : '')}>
    {group === 'icons' ? <span className="eq-avatar-symbol">{icons[avatar.id as keyof typeof icons]}</span>
      : <span className={'eq-avatar-art eq-avatar-art--' + group} style={{
        backgroundPosition: (index % 4) * 100 / 3 + '% ' + Math.floor(index / 4) * 50 + '%',
      }} />}
  </span>;
}

export function AvatarPicker({ selected = 'default' }: { selected?: string }) {
  const [picked, setPicked] = useState(selected);
  const [draft, setDraft] = useState(selected);
  const [group, setGroup] = useState(avatarGroup(selected));
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const title = useId();
  return <div className="eq-avatar-picker">
    <input type="hidden" name="avatar" value={picked} />
    <button ref={trigger} type="button" className="eq-avatar-picker-trigger"
      onClick={() => { setDraft(picked); setGroup(avatarGroup(picked)); dialog.current?.showModal(); }}>
      <Avatar id={picked} large /><span>Choose an avatar</span>
    </button>
    <dialog ref={dialog} className="eq-card eq-avatar-dialog" aria-labelledby={title}
      onClose={() => trigger.current?.focus()}>
      <div className="eq-avatar-dialog-header">
        <h2 className="eq-subheading" id={title}>Choose an avatar</h2>
        <button type="button" className="eq-account-close" aria-label="Close avatar selection"
          onClick={() => dialog.current?.close()}>×</button>
      </div>
      <div className="eq-avatar-categories" aria-label="Avatar categories">
        {avatarGroups.map(item => <button key={item.id} type="button" aria-pressed={group === item.id}
          onClick={() => setGroup(item.id)}>{item.label}</button>)}
      </div>
      <div className="eq-avatar-grid" role="group" aria-label={group + ' avatars'}>
        {avatars.filter(avatar => avatarGroup(avatar.id) === group).map(avatar =>
          <button key={avatar.id} type="button" aria-label={avatar.label} aria-pressed={draft === avatar.id}
            onClick={() => setDraft(avatar.id)}><Avatar id={avatar.id} /></button>)}
      </div>
      <div className="eq-avatar-dialog-footer">
        <span className="eq-avatar-preview"><Avatar id={draft} /> {avatarFor(draft).label}</span>
        <button type="button" className="eq-btn eq-btn--outline" onClick={() => dialog.current?.close()}>Cancel</button>
        <button type="button" className="eq-btn eq-btn--primary"
          onClick={() => { setPicked(draft); dialog.current?.close(); }}>Use this avatar</button>
      </div>
    </dialog>
  </div>;
}
