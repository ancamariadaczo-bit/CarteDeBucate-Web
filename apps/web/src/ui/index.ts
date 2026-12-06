// The door to the building blocks. Screens import from here only; the lint
// keeps react-aria-components inside src/ui, so its providers pass through here.
export { I18nProvider, RouterProvider } from 'react-aria-components';
export { StatusLabel } from './StatusLabel/StatusLabel';
export type { StatusLabelProps } from './StatusLabel/StatusLabel';
