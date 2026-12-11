import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as checkboxStories from '../Checkbox/Checkbox.stories';
import * as menuStories from '../Menu/Menu.stories';
import * as selectStories from '../Select/Select.stories';
import * as switchStories from '../Switch/Switch.stories';
import * as tabsStories from '../Tabs/Tabs.stories';
import * as toggleGroupStories from '../ToggleGroup/ToggleGroup.stories';
import {
  CatalogPage,
  CatalogSection,
  catalogLocale,
  catalogParameters,
} from './CatalogPage';

const title = { ro: 'Alegeri', en: 'Choices' };

const meta = {
  title: 'Catalog/Choices',
  parameters: catalogParameters,
} satisfies Meta;

export default meta;

export const Choices: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const { locale, options } = catalogLocale(globals);
    const { BoardDesktop: Checkbox } = composeStories(checkboxStories, options);
    const { BoardDesktop: Menu } = composeStories(menuStories, options);
    const { BoardDesktop: Select } = composeStories(selectStories, options);
    const { BoardDesktop: Switch } = composeStories(switchStories, options);
    const { BoardDesktop: Tabs } = composeStories(tabsStories, options);
    const { BoardDesktop: ToggleGroup } = composeStories(
      toggleGroupStories,
      options,
    );
    return (
      <CatalogPage title={title} locale={locale}>
        <CatalogSection name="Checkbox">
          <Checkbox />
        </CatalogSection>
        <CatalogSection name="Menu">
          <Menu />
        </CatalogSection>
        <CatalogSection name="Select">
          <Select />
        </CatalogSection>
        <CatalogSection name="Switch">
          <Switch />
        </CatalogSection>
        <CatalogSection name="Tabs">
          <Tabs />
        </CatalogSection>
        <CatalogSection name="ToggleGroup">
          <ToggleGroup />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
