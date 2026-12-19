export type PanelName = 'messages' | 'settings';

// What the window shows. A locked window lets the clicks through, so it has nothing to click on.
export interface View {
  panel: PanelName;
  isLocked: boolean;
}

export type ViewAction =
  { type: 'showPanel'; panel: PanelName } | { type: 'setLocked'; isLocked: boolean };

export function viewReducer(view: View, action: ViewAction): View {
  switch (action.type) {
    case 'showPanel':
      return { ...view, panel: action.panel };
    case 'setLocked':
      return { panel: action.isLocked ? 'messages' : view.panel, isLocked: action.isLocked };
  }
}
