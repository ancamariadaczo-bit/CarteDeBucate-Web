import type { ReactNode } from 'react';

const catalogClasses = {
  page: 'flex flex-col gap-12 p-4 desk:p-8',
  title: 'text-title text-ink',
  section: 'flex flex-col gap-2',
  sectionName: 'border-b border-line pb-2 text-label text-grey uppercase',
};

/**
 * A catalog page in Storybook: one group of similar blocks, each in its own
 * section, so a person browses every state of the group on one page.
 */
export function CatalogPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={catalogClasses.page}>
      <h1 className={catalogClasses.title}>{title}</h1>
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

/** Picks the Romanian or English line for the language in the toolbar. */
export function inLocale(text: { ro: string; en: string }, locale: unknown) {
  return locale === 'en-US' ? text.en : text.ro;
}
