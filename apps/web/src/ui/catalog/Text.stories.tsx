import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as headingStories from '../Heading/Heading.stories';
import * as textStories from '../Text/Text.stories';
import * as dividerStories from '../Divider/Divider.stories';
import * as iconStories from '../Icon/Icon.stories';
import { CatalogPage, CatalogSection, inLocale } from './CatalogPage';

const title = { ro: 'Text și semne', en: 'Text and marks' };

const meta = {
  title: 'Catalog/Text',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta;

export default meta;

/**
 * Every block of the group with all its states, drawn by each block's own
 * board story so the catalog and the tests show the same thing.
 */
export const Text: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const locale: unknown = globals.locale;
    const options = { initialGlobals: { locale } };
    const { BoardDesktop: Heading } = composeStories(headingStories, options);
    const { Board: Text } = composeStories(textStories, options);
    const { AllKinds: Divider } = composeStories(dividerStories, options);
    const { BoardDesktop: Icon } = composeStories(iconStories, options);
    return (
      <CatalogPage title={inLocale(title, locale)}>
        <CatalogSection name="Heading">
          <Heading />
        </CatalogSection>
        <CatalogSection name="Text">
          <Text />
        </CatalogSection>
        <CatalogSection name="Divider">
          <Divider />
        </CatalogSection>
        <CatalogSection name="Icon">
          <Icon />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
