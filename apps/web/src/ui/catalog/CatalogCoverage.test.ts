import { describe, expect, it } from 'vitest';

/**
 * The source of every block's stories file and of every catalog page, read as
 * text, so the test sees what a person forgot to write without rendering.
 */
const blockStories = import.meta.glob<string>('../*/*.stories.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const catalogPages = Object.values(
  import.meta.glob<string>('./*.stories.tsx', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
).join('\n');

/** Vite names the catalog's own pages from this folder, as ./Buttons.stories.tsx. */
const blocks = Object.entries(blockStories)
  .filter(([path]) => path.startsWith('../'))
  .map(([path, source]) => ({
    name: path.split('/')[1] ?? path,
    source,
  }));

describe('catalog', () => {
  it('finds the blocks', () => {
    expect(blocks.length).toBeGreaterThan(0);
  });

  it.each(blocks)(
    '$name keeps its own stories out of the sidebar',
    ({ source }) => {
      expect(source).toContain("tags: ['!dev']");
    },
  );

  it.each(blocks)('$name has a section on a catalog page', ({ name }) => {
    expect(catalogPages).toContain(`<CatalogSection name="${name}">`);
  });
});
