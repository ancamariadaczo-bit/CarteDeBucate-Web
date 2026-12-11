import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { sampleFor } from '../storySamples';
import { FileRow } from './FileRow';

type Sample = {
  name: string;
  longName: string;
  doneText: string;
  stop: string;
  remove: string;
  /** The names of the board's rows. */
  board: { sending: string; sent: string; longName: string };
};

/**
 * Sample text for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and where a long name is cut.
 */
const samples: Record<'ro-RO' | 'en-US', Sample> = {
  'ro-RO': {
    name: 'ciorbă-de-perișoare.jpg',
    longName:
      'fotografie-ciorbă-de-perișoare-cu-smântână-și-leuștean-de-la-bunica-din-țară.jpg',
    doneText: '2,4 MB · trimis',
    stop: 'Oprește trimiterea',
    remove: 'Elimină fișierul',
    board: { sending: 'Se trimite', sent: 'Trimis', longName: 'Nume lung' },
  },
  'en-US': {
    name: 'meatball-soup.jpg',
    longName:
      'photo-of-grandmothers-meatball-soup-with-sour-cream-and-lovage-from-the-countryside.jpg',
    doneText: '2.4 MB · sent',
    stop: 'Stop sending',
    remove: 'Remove the file',
    board: { sending: 'Sending', sent: 'Sent', longName: 'Long name' },
  },
};

/** Colours as the browser reports them, for the look checks below. */
const colours = {
  ink: 'rgb(17, 17, 17)',
  grey: 'rgb(90, 90, 90)',
  line: 'rgb(222, 222, 222)',
};

const meta = {
  title: 'Blocks/FileRow',
  component: FileRow,
  args: { name: '', removeLabel: '', onRemove: fn() },
  tags: ['!dev'],
} satisfies Meta<typeof FileRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The name and spoken close label a story row shows, in the chosen language. */
function sampleArgs(text: Sample, { isSent = false, isLong = false } = {}) {
  return {
    name: isLong ? text.longName : text.name,
    removeLabel: isSent ? text.remove : text.stop,
  };
}

/** A single row is shown at a list's width, so a long name is cut as on a screen. */
const listWidthClasses = 'w-96';

function ListWidth({ children }: { children: ReactNode }) {
  return <div className={listWidthClasses}>{children}</div>;
}

function rowOf(canvasElement: HTMLElement) {
  const row = canvasElement.querySelector('.border-b');
  if (!(row instanceof HTMLElement)) throw new Error('No file row.');
  return row;
}

export const Sending: Story = {
  args: { progress: 45 },
  render: (args, { globals }) => (
    <ListWidth>
      <FileRow {...args} {...sampleArgs(sampleFor(samples, { globals }))} />
    </ListWidth>
  ),
  play: async ({ canvasElement, args, globals }) => {
    const canvas = within(canvasElement);
    const row = rowOf(canvasElement);
    await expect(row.getBoundingClientRect().height).toBe(64);
    await expect(getComputedStyle(row).borderBottomColor).toBe(colours.line);

    const progressBar = canvas.getByRole('progressbar', {
      name: sampleFor(samples, { globals }).name,
    });
    await expect(progressBar).toHaveAttribute('aria-valuenow', '45');

    const bar = progressBar.querySelector('.rounded-bar');
    if (!(bar instanceof HTMLElement)) throw new Error('No bar.');
    await expect(bar.getBoundingClientRect().height).toBe(4);
    await expect(getComputedStyle(bar).backgroundColor).toBe(colours.line);
    const done = bar.firstElementChild as HTMLElement;
    await expect(getComputedStyle(done).backgroundColor).toBe(colours.ink);
    await expect(
      done.getBoundingClientRect().width / bar.getBoundingClientRect().width,
    ).toBeCloseTo(0.45, 2);

    const percentage = canvas.getByText(/45/);
    await expect(getComputedStyle(percentage).color).toBe(colours.grey);
    await expect(getComputedStyle(percentage).fontVariantNumeric).toBe(
      'tabular-nums',
    );

    const stop = canvas.getByRole('button', {
      name: sampleFor(samples, { globals }).stop,
    });
    await expect(stop.getBoundingClientRect().width).toBe(46);
    await userEvent.click(stop);
    await expect(args.onRemove).toHaveBeenCalledOnce();
  },
};

export const Sent: Story = {
  args: { doneText: samples['ro-RO'].doneText },
  render: (args, { globals }) => (
    <ListWidth>
      <FileRow
        {...sampleArgs(sampleFor(samples, { globals }), { isSent: true })}
        doneText={sampleFor(samples, { globals }).doneText}
        onRemove={args.onRemove}
      />
    </ListWidth>
  ),
  play: async ({ canvasElement, args, globals }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('progressbar')).toBeNull();
    const doneText = canvas.getByText(sampleFor(samples, { globals }).doneText);
    await expect(getComputedStyle(doneText).color).toBe(colours.grey);
    await expect(getComputedStyle(doneText).fontSize).toBe('14px');

    await userEvent.tab();
    const remove = canvas.getByRole('button', {
      name: sampleFor(samples, { globals }).remove,
    });
    await expect(remove).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onRemove).toHaveBeenCalledOnce();
  },
};

/** A name too long for the row is cut with an ellipsis, and the button keeps its size. */
export const LongName: Story = {
  args: { progress: 80 },
  render: (args, { globals }) => (
    <ListWidth>
      <FileRow
        {...args}
        {...sampleArgs(sampleFor(samples, { globals }), { isLong: true })}
      />
    </ListWidth>
  ),
  play: async ({ canvasElement, globals }) => {
    const name = within(canvasElement).getByText(
      sampleFor(samples, { globals }).longName,
    );
    await expect(getComputedStyle(name).textOverflow).toBe('ellipsis');
    await expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
    await expect(
      within(canvasElement).getByRole('button').getBoundingClientRect().width,
    ).toBe(46);
    const icon = canvasElement.querySelector('svg');
    await expect(icon?.getBoundingClientRect().width).toBe(22);
  },
};

const boardClasses = {
  page: 'flex flex-col gap-10 p-4 desk:p-8',
  row: 'flex flex-col gap-3 desk:flex-row desk:gap-8',
  rowName: 'w-40 shrink-0 text-label text-grey uppercase desk:pt-3',
  rows: 'flex flex-col desk:w-120',
};

function BoardRow({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section className={boardClasses.row} aria-label={name}>
      <p className={boardClasses.rowName}>{name}</p>
      <div className={boardClasses.rows}>{children}</div>
    </section>
  );
}

/**
 * Every state of the file row, for the catalog page and the picture check:
 * sending at the start, halfway and nearly done, sent, and names too long for
 * the row. On a phone the row takes the whole width.
 */
const board: Story = {
  args: { progress: 0 },
  parameters: { controls: { disable: true } },
  render: (_args, { globals }) => {
    const text = sampleFor(samples, { globals });
    const onRemove = () => {};
    return (
      <div className={boardClasses.page}>
        <BoardRow name={text.board.sending}>
          <FileRow {...sampleArgs(text)} progress={0} onRemove={onRemove} />
          <FileRow {...sampleArgs(text)} progress={45} onRemove={onRemove} />
          <FileRow {...sampleArgs(text)} progress={95} onRemove={onRemove} />
        </BoardRow>
        <BoardRow name={text.board.sent}>
          <FileRow
            {...sampleArgs(text, { isSent: true })}
            doneText={text.doneText}
            onRemove={onRemove}
          />
        </BoardRow>
        <BoardRow name={text.board.longName}>
          <FileRow
            {...sampleArgs(text, { isLong: true })}
            progress={60}
            onRemove={onRemove}
          />
          <FileRow
            {...sampleArgs(text, { isLong: true, isSent: true })}
            doneText={text.doneText}
            onRemove={onRemove}
          />
        </BoardRow>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('progressbar')).toHaveLength(4);
    const barWidths = [...canvasElement.querySelectorAll('.rounded-bar')].map(
      (bar) => bar.getBoundingClientRect().width,
    );
    await expect(new Set(barWidths).size).toBe(1);
    for (const button of canvas.getAllByRole('button')) {
      await expect(button.getBoundingClientRect().width).toBe(46);
    }
  },
};

/** The board at the phone width, where long names are cut sooner. */
export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
};

/** The board at the desktop width. */
export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
