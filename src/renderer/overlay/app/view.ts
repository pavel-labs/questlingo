// What the window shows. A locked window lets the clicks through, so it has nothing to click on.
export interface View {
  panel: 'messages' | 'settings';
  isLocked: boolean;
}

export type ViewAction =
  { type: 'toggleSettings' } | { type: 'showMessages' } | { type: 'setLocked'; isLocked: boolean };

export function viewReducer(view: View, action: ViewAction): View {
  switch (action.type) {
    case 'toggleSettings':
      return { ...view, panel: view.panel === 'settings' ? 'messages' : 'settings' };
    case 'showMessages':
      return { ...view, panel: 'messages' };
    case 'setLocked':
      return { panel: action.isLocked ? 'messages' : view.panel, isLocked: action.isLocked };
  }
}
