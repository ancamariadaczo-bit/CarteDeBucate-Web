import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as pageFrameStories from '../PageFrame/PageFrame.stories';
import * as rowStories from '../Row/Row.stories';
import * as stackStories from '../Stack/Stack.stories';
import {
  CatalogPage,
  CatalogSection,
  catalogLocale,
  catalogParameters,
} from './CatalogPage';

const title = { ro: 'Așezare în pagină', en: 'Layout' };

const meta = {
  title: 'Catalog/Layout',
  parameters: catalogParameters,
} satisfies Meta;

export default meta;

export const Layout: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const { locale, options } = catalogLocale(globals);
    const { BoardDesktop: PageFrame } = composeStories(
      pageFrameStories,
      options,
    );
    const { AllGaps: Stack } = composeStories(stackStories, options);
    const { AllStates: Row } = composeStories(rowStories, options);
    return (
      <CatalogPage title={title} locale={locale}>
        <CatalogSection name="PageFrame">
          <PageFrame />
        </CatalogSection>
        <CatalogSection name="Stack">
          <Stack />
        </CatalogSection>
        <CatalogSection name="Row">
          <Row />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
