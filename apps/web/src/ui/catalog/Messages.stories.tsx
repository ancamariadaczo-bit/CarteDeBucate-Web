import {
  composeStories,
  type Meta,
  type StoryObj,
} from '@storybook/react-vite';
import * as loadingShapesStories from '../LoadingShapes/LoadingShapes.stories';
import * as problemMessageStories from '../ProblemMessage/ProblemMessage.stories';
import * as statusLabelStories from '../StatusLabel/StatusLabel.stories';
import * as toastStories from '../Toast/Toast.stories';
import {
  CatalogPage,
  CatalogSection,
  catalogLocale,
  catalogParameters,
} from './CatalogPage';

const title = { ro: 'Mesaje', en: 'Messages' };

const meta = {
  title: 'Catalog/Messages',
  parameters: catalogParameters,
} satisfies Meta;

export default meta;

export const Messages: StoryObj<typeof meta> = {
  render: (_args, { globals }) => {
    const { locale, options } = catalogLocale(globals);
    const { BoardDesktop: LoadingShapes } = composeStories(
      loadingShapesStories,
      options,
    );
    const { BoardDesktop: ProblemMessage } = composeStories(
      problemMessageStories,
      options,
    );
    const { BoardDesktop: StatusLabel } = composeStories(
      statusLabelStories,
      options,
    );
    const { BoardDesktop: Toast } = composeStories(toastStories, options);
    return (
      <CatalogPage title={title} locale={locale}>
        <CatalogSection name="LoadingShapes">
          <LoadingShapes />
        </CatalogSection>
        <CatalogSection name="ProblemMessage">
          <ProblemMessage />
        </CatalogSection>
        <CatalogSection name="StatusLabel">
          <StatusLabel />
        </CatalogSection>
        <CatalogSection name="Toast">
          <Toast />
        </CatalogSection>
      </CatalogPage>
    );
  },
};
