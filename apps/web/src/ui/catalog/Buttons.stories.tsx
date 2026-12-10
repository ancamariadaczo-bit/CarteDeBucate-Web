import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as buttonStories from '../Button/Button.stories';
import * as iconButtonStories from '../IconButton/IconButton.stories';
import * as linkStories from '../Link/Link.stories';
import {
  CatalogPage,
  CatalogSection,
  catalogLocale,
  catalogParameters,
} from './CatalogPage';

const title = { ro: 'Butoane', en: 'Buttons' };

const meta = {
  title: 'Catalog/Buttons',
  parameters: catalogParameters,
} satisfies Meta;

export default meta;

export const Buttons: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const { locale, options } = catalogLocale(globals);
    const { BoardDesktop: Button } = composeStories(buttonStories, options);
    const { BoardDesktop: IconButton } = composeStories(
      iconButtonStories,
      options,
    );
    const { BoardDesktop: Link } = composeStories(linkStories, options);
    return (
      <CatalogPage title={title} locale={locale}>
        <CatalogSection name="Button">
          <Button />
        </CatalogSection>
        <CatalogSection name="IconButton">
          <IconButton />
        </CatalogSection>
        <CatalogSection name="Link">
          <Link />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
