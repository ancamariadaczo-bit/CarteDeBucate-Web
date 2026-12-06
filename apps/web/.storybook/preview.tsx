import type { Preview } from '@storybook/react-vite';
import { I18nProvider } from '../src/ui';
import '../src/styles.css';

const preview: Preview = {
  globalTypes: {
    locale: {
      description: 'Language',
      toolbar: {
        icon: 'globe',
        items: [
          { value: 'ro-RO', title: 'Română' },
          { value: 'en-US', title: 'English' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: 'ro-RO' },
  decorators: [
    (Story, { globals }) => (
      <I18nProvider locale={globals.locale as string}>
        <Story />
      </I18nProvider>
    ),
  ],
  parameters: {
    viewport: {
      options: {
        phone: {
          name: 'Phone',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
        desktop: {
          name: 'Desktop',
          styles: { width: '1280px', height: '800px' },
          type: 'desktop',
        },
      },
    },
    /** An accessibility problem fails the story's test, not only a warning in the panel. */
    a11y: { test: 'error' },
  },
};

export default preview;
