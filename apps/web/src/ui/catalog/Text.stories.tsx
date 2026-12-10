import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as headingStories from '../Heading/Heading.stories';
import * as textStories from '../Text/Text.stories';
import * as dividerStories from '../Divider/Divider.stories';
import * as iconStories from '../Icon/Icon.stories';
import * as photoStories from '../Photo/Photo.stories';
import {
  CatalogPage,
  CatalogSection,
  catalogLocale,
  catalogParameters,
} from './CatalogPage';

const title = { ro: 'Text și semne', en: 'Text and marks' };

const meta = {
  title: 'Catalog/Text',
  parameters: catalogParameters,
} satisfies Meta;

export default meta;

export const Text: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const { locale, options } = catalogLocale(globals);
    const { BoardDesktop: Heading } = composeStories(headingStories, options);
    const { Board: Text } = composeStories(textStories, options);
    const { AllKinds: Divider } = composeStories(dividerStories, options);
    const { BoardDesktop: Icon } = composeStories(iconStories, options);
    const { BoardDesktop: Photo } = composeStories(photoStories, options);
    return (
      <CatalogPage title={title} locale={locale}>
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
        <CatalogSection name="Photo">
          <Photo />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
