export type Workspace = 'player' | 'teacher';

export function activeWorkspace(preference: unknown, teacher: boolean): Workspace {
  return teacher && preference === 'teacher' ? 'teacher' : 'player';
}

export function profilePath(workspace: Workspace) {
  return workspace === 'teacher' ? '/account/teacher' : '/account/player';
}

export function workspacePath(workspace: Workspace) {
  return workspace === 'teacher' ? profilePath(workspace) : '/';
}
