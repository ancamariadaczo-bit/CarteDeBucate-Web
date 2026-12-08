import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as problemMessageStories from '../ProblemMessage/ProblemMessage.stories';
import * as statusLabelStories from '../StatusLabel/StatusLabel.stories';
import * as toastStories from '../Toast/Toast.stories';
import { CatalogPage, CatalogSection, inLocale } from './CatalogPage';

const title = { ro: 'Mesaje', en: 'Messages' };

const meta = {
  title: 'Catalog/Messages',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta;

export default meta;

/**
 * Every block of the group with all its states, drawn by each block's own
 * board story so the catalog and the tests show the same thing.
 */
export const Messages: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const locale: unknown = globals.locale;
    const options = { initialGlobals: { locale } };
    const { BoardDesktop: ProblemMessage } = composeStories(
      problemMessageStories,
      options,
    );
    const { BoardDesktop: StatusLabel } = composeStories(
      statusLabelStories,
      options,
    );
    const { BoardDesktop: Toast } = composeStories(toastStories, options);
    return (
      <CatalogPage title={inLocale(title, locale)}>
        <CatalogSection name="ProblemMessage">
          <ProblemMessage />
        </CatalogSection>
        <CatalogSection name="StatusLabel">
          <StatusLabel />
        </CatalogSection>
        <CatalogSection name="Toast">
          <Toast />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
