import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as alertDialogStories from '../AlertDialog/AlertDialog.stories';
import * as dialogStories from '../Dialog/Dialog.stories';
import {
  CatalogPage,
  CatalogSection,
  catalogLocale,
  catalogParameters,
} from './CatalogPage';

/**
 * Only one dialog can be open at a time and it covers the page, so the catalog
 * shows the buttons that open each one, at their own width, for a person to
 * try: the dangerous question, the main one and the dialog.
 */
const dialogsClasses = { triggers: 'flex flex-wrap gap-4' };

const title = { ro: 'Ferestre de dialog', en: 'Dialogs' };

const meta = {
  title: 'Catalog/Dialogs',
  parameters: catalogParameters,
} satisfies Meta;

export default meta;

export const Dialogs: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const { locale, options } = catalogLocale(globals);
    const {
      OpensAndCancels: DangerousQuestion,
      OpensMainQuestion: MainQuestion,
    } = composeStories(alertDialogStories, options);
    const { OpensDialog } = composeStories(dialogStories, options);
    return (
      <CatalogPage title={title} locale={locale}>
        <CatalogSection name="AlertDialog">
          <div className={dialogsClasses.triggers}>
            <DangerousQuestion />
            <MainQuestion />
          </div>
        </CatalogSection>
        <CatalogSection name="Dialog">
          <div className={dialogsClasses.triggers}>
            <OpensDialog />
          </div>
        </CatalogSection>
      </CatalogPage>
    );
  },
};
