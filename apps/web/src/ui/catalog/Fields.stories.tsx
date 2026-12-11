import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as comboBoxStories from '../ComboBox/ComboBox.stories';
import * as fileDropZoneStories from '../FileDropZone/FileDropZone.stories';
import * as fileRowStories from '../FileRow/FileRow.stories';
import * as formStories from '../Form/Form.stories';
import * as numberFieldStories from '../NumberField/NumberField.stories';
import * as reorderableListStories from '../ReorderableList/ReorderableList.stories';
import * as searchFieldStories from '../SearchField/SearchField.stories';
import * as textAreaStories from '../TextArea/TextArea.stories';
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
    const { BoardDesktop: FileRow } = composeStories(fileRowStories, options);
    const { BoardDesktop: TextField } = composeStories(
      textFieldStories,
      options,
    );
    const { BoardDesktop: TextArea } = composeStories(textAreaStories, options);
    const { BoardDesktop: SearchField } = composeStories(
      searchFieldStories,
      options,
    );
    const { BoardDesktop: ComboBox } = composeStories(comboBoxStories, options);
    const { BoardDesktop: ReorderableList } = composeStories(
      reorderableListStories,
      options,
    );
    const { BoardDesktop: NumberField } = composeStories(
      numberFieldStories,
      options,
    );
    const { BoardDesktop: FileDropZone } = composeStories(
      fileDropZoneStories,
      options,
    );
    const { BoardDesktop: Form } = composeStories(formStories, options);
    return (
      <CatalogPage title={title} locale={locale}>
        <CatalogSection name="TextField">
          <TextField />
        </CatalogSection>
        <CatalogSection name="TextArea">
          <TextArea />
        </CatalogSection>
        <CatalogSection name="SearchField">
          <SearchField />
        </CatalogSection>
        <CatalogSection name="ComboBox">
          <ComboBox />
        </CatalogSection>
        <CatalogSection name="NumberField">
          <NumberField />
        </CatalogSection>
        <CatalogSection name="FileDropZone">
          <FileDropZone />
        </CatalogSection>
        <CatalogSection name="FileRow">
          <FileRow />
        </CatalogSection>
        <CatalogSection name="ReorderableList">
          <ReorderableList />
        </CatalogSection>
        <CatalogSection name="Form">
          <Form />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
