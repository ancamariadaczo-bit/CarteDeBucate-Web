import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as pageFrameStories from '../PageFrame/PageFrame.stories';
import { CatalogPage, CatalogSection, inLocale } from './CatalogPage';

const title = { ro: 'Așezare în pagină', en: 'Layout' };

const meta = {
  title: 'Catalog/Layout',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta;

export default meta;

/**
 * Every block of the group with all its states, drawn by each block's own
 * board story so the catalog and the tests show the same thing.
 */
export const Layout: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const locale: unknown = globals.locale;
    const options = { initialGlobals: { locale } };
    const { BoardDesktop: PageFrame } = composeStories(
      pageFrameStories,
      options,
    );
    return (
      <CatalogPage title={inLocale(title, locale)}>
        <CatalogSection name="PageFrame">
          <PageFrame />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
