import { avatarFor, avatars } from '@/lib/auth/avatars';

export function Avatar({ id }: { id: string }) {
  const avatar = avatarFor(id);
  return <span aria-hidden="true" className={'eq-avatar eq-avatar--' + avatar.tone}>{avatar.symbol}</span>;
}

export function AvatarPicker({ selected = 'default' }: { selected?: string }) {
  return <fieldset className="eq-field">
    <legend>Avatar</legend>
    <div className="eq-avatar-options">
      {avatars.map(avatar => <label key={avatar.id}>
        <input type="radio" name="avatar" value={avatar.id} defaultChecked={selected === avatar.id} />
        <Avatar id={avatar.id} /> {avatar.label}
      </label>)}
    </div>
  </fieldset>;
}
