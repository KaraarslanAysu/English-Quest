export type Workspace = 'player' | 'teacher';

export function activeWorkspace(preference: unknown, teacher: boolean): Workspace {
  return teacher && preference !== 'player' ? 'teacher' : 'player';
}

export function profilePath(workspace: Workspace) {
  return workspace === 'teacher' ? '/account/teacher' : '/account/player';
}
