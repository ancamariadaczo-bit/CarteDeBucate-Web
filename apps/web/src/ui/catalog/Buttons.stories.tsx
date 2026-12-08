import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as buttonStories from '../Button/Button.stories';
import * as linkStories from '../Link/Link.stories';
import { CatalogPage, CatalogSection, inLocale } from './CatalogPage';

const title = { ro: 'Butoane', en: 'Buttons' };

const meta = {
  title: 'Catalog/Buttons',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta;

export default meta;

/**
 * Every block of the group with all its states, drawn by each block's own
 * board story so the catalog and the tests show the same thing.
 */
export const Buttons: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const locale: unknown = globals.locale;
    const options = { initialGlobals: { locale } };
    const { BoardDesktop: Button } = composeStories(buttonStories, options);
    const { BoardDesktop: Link } = composeStories(linkStories, options);
    return (
      <CatalogPage title={inLocale(title, locale)}>
        <CatalogSection name="Button">
          <Button />
        </CatalogSection>
        <CatalogSection name="Link">
          <Link />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
