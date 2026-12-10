import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as reorderableListStories from '../ReorderableList/ReorderableList.stories';
import * as textFieldStories from '../TextField/TextField.stories';
import {
  CatalogPage,
  CatalogSection,
  catalogLocale,
  catalogParameters,
} from './CatalogPage';

const title = { ro: 'Câmpuri', en: 'Fields' };

const meta = {
  title: 'Catalog/Fields',
  parameters: catalogParameters,
} satisfies Meta;

export default meta;

export const Fields: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const { locale, options } = catalogLocale(globals);
    const { BoardDesktop: TextField } = composeStories(
      textFieldStories,
      options,
    );
    const { BoardDesktop: ReorderableList } = composeStories(
      reorderableListStories,
      options,
    );
    return (
      <CatalogPage title={title} locale={locale}>
        <CatalogSection name="TextField">
          <TextField />
        </CatalogSection>
        <CatalogSection name="ReorderableList">
          <ReorderableList />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
