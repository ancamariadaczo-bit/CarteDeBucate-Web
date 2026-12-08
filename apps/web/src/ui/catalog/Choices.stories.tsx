import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as checkboxStories from '../Checkbox/Checkbox.stories';
import { CatalogPage, CatalogSection, inLocale } from './CatalogPage';

const title = { ro: 'Alegeri', en: 'Choices' };

const meta = {
  title: 'Catalog/Choices',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta;

export default meta;

/**
 * Every block of the group with all its states, drawn by each block's own
 * board story so the catalog and the tests show the same thing.
 */
export const Choices: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const locale: unknown = globals.locale;
    const options = { initialGlobals: { locale } };
    const { BoardDesktop: Checkbox } = composeStories(checkboxStories, options);
    return (
      <CatalogPage title={inLocale(title, locale)}>
        <CatalogSection name="Checkbox">
          <Checkbox />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
