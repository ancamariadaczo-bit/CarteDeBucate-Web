import type { ReactNode } from 'react';

const catalogClasses = {
  page: 'flex flex-col gap-12 p-4 desk:p-8',
  title: 'text-title text-ink',
  section: 'flex flex-col gap-2',
  sectionName: 'border-b border-line pb-2 text-label text-grey uppercase',
};

/** The Storybook parameters every catalog page shares: the whole canvas, no controls. */
export const catalogParameters = {
  layout: 'fullscreen',
  controls: { disable: true },
};

/**
 * Reads the language from the Storybook toolbar. Each block's board story is
 * composed with these options, so the catalog draws every state with the
 * block's own story, the same one its tests run.
 */
export function catalogLocale(globals: { locale?: unknown }) {
  const locale = globals.locale;
  return { locale, options: { initialGlobals: { locale } } };
}

/**
 * A catalog page in Storybook: one group of similar blocks, each in its own
 * section, so a person browses every state of the group on one page. The
 * title is shown in the language chosen in the toolbar.
 */
export function CatalogPage({
  title,
  locale,
  children,
}: {
  title: { ro: string; en: string };
  locale: unknown;
  children: ReactNode;
}) {
  return (
    <div className={catalogClasses.page}>
      <h1 className={catalogClasses.title}>
        {locale === 'en-US' ? title.en : title.ro}
      </h1>
      {children}
    </div>
  );
}

/** One block on a catalog page, under its name as it is in the code. */
export function CatalogSection({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <section className={catalogClasses.section} aria-label={name}>
      <h2 className={catalogClasses.sectionName}>{name}</h2>
      {children}
    </section>
  );
}
