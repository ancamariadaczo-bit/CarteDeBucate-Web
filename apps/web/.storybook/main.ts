import type { StorybookConfig } from '@storybook/react-vite';
import { LOCAL_HTTPS_PLUGIN } from '../dev/local-https.ts';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-vitest', '@storybook/addon-a11y'],
  core: { disableTelemetry: true },
  /** Storybook loads vite.config.ts, but needs neither the certificate nor the /api forward. */
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    plugins: viteConfig.plugins?.filter(
      (plugin) =>
        !(
          plugin &&
          typeof plugin === 'object' &&
          'name' in plugin &&
          plugin.name === LOCAL_HTTPS_PLUGIN
        ),
    ),
  }),
};

export default config;
