import type { StorybookConfig } from '@storybook/react-vite';
import { LOCAL_HTTPS_PLUGIN } from '../dev/local-https';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  core: { disableTelemetry: true },
  // Storybook loads vite.config.ts, but needs neither the certificate nor the /api forward.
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
