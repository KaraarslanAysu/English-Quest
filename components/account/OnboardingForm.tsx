'use client';

import { useState } from 'react';
import { onboard } from '@/app/account/actions';
import { AvatarPicker } from './Avatar';

export default function OnboardingForm({ name, organisation, teacherByDefault }:
  { name: string; organisation: string; teacherByDefault: boolean }) {
  const [teacher, setTeacher] = useState(teacherByDefault);
  const [school, setSchool] = useState(organisation);
  return <form className="eq-stack" action={onboard}>
    <label className="eq-field">Display name<input className="eq-control" name="displayName"
      defaultValue={name} maxLength={40} autoComplete="nickname" required /></label>
    <fieldset className="eq-onboarding-type">
      <legend>Account type</legend>
      <label><input type="radio" name="teacher" value="no" checked={!teacher} onChange={() => setTeacher(false)} /> Player</label>
      <label><input type="radio" name="teacher" value="yes" checked={teacher} onChange={() => setTeacher(true)} /> Teacher</label>
    </fieldset>
    {teacher && <label className="eq-field">School or organisation (optional)
      <input className="eq-control" name="organisation" value={school} onChange={event => setSchool(event.target.value)}
        maxLength={100} autoComplete="organization" />
    </label>}
    <AvatarPicker />
    <button className="eq-btn eq-btn--primary">Continue</button>
  </form>;
}
