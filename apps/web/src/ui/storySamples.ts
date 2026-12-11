import type { StoryContext } from '@storybook/react-vite';

/**
 * Picks a story's sample words in the language chosen in the Storybook
 * toolbar. Any language other than English falls back to Romanian, the
 * toolbar's default.
 */
export function sampleFor<T>(
  samples: Record<'ro-RO' | 'en-US', T>,
  { globals }: Pick<StoryContext, 'globals'>,
): T {
  return globals.locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}
