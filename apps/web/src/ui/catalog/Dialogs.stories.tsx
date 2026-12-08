import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as alertDialogStories from '../AlertDialog/AlertDialog.stories';
import { CatalogPage, CatalogSection, inLocale } from './CatalogPage';

/**
 * Only one dialog can be open at a time and it covers the page, so the catalog
 * shows the button that opens it, at its own width, for a person to try.
 */
const dialogsClasses = { trigger: 'flex' };

const title = { ro: 'Ferestre de dialog', en: 'Dialogs' };

const meta = {
  title: 'Catalog/Dialogs',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta;

export default meta;

/**
 * Every block of the group with all its states, drawn by each block's own
 * board story so the catalog and the tests show the same thing.
 */
export const Dialogs: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const locale: unknown = globals.locale;
    const options = { initialGlobals: { locale } };
    const { OpensAndCancels: AlertDialog } = composeStories(
      alertDialogStories,
      options,
    );
    return (
      <CatalogPage title={inLocale(title, locale)}>
        <CatalogSection name="AlertDialog">
          <div className={dialogsClasses.trigger}>
            <AlertDialog />
          </div>
        </CatalogSection>
      </CatalogPage>
    );
  },
};
