import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { SearchField, type SearchFieldProps } from './SearchField';

/**
 * Sample text for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and how a long search fits the box.
 */
const samples = {
  label: { ro: 'Caută rețete', en: 'Search recipes' },
  placeholder: { ro: 'Caută o rețetă', en: 'Search for a recipe' },
  clear: { ro: 'Șterge căutarea', en: 'Clear the search' },
  text: { ro: 'ciorbă de perișoare', en: 'meatball soup' },
  longText: {
    ro: 'sarmale în foi de varză acră cu mămăligă și smântână',
    en: 'stuffed sour cabbage rolls with polenta and sour cream',
  },
};

type Sample = keyof typeof samples;

function sample(name: Sample, locale: unknown) {
  return samples[name][locale === 'en-US' ? 'en' : 'ro'];
}

/** Colours and sizes as the browser reports them, for the look checks below. */
const looks = {
  ink: 'rgb(17, 17, 17)',
  paperHover: 'rgb(243, 243, 243)',
  transparent: 'rgba(0, 0, 0, 0)',
};

/**
 * The block takes no starting text, so a story that opens with text in the
 * box holds the value itself, as a screen would.
 */
function Searching({
  startText = '',
  onChange,
  ...props
}: SearchFieldProps & { startText?: string }) {
  const [text, setText] = useState(startText);
  return (
    <SearchField
      {...props}
      value={text}
      onChange={(next) => {
        setText(next);
        onChange?.(next);
      }}
    />
  );
}

/** The stories stay out of the sidebar but still run as tests on every change. */
const meta = {
  title: 'Blocks/SearchField',
  component: SearchField,
  args: {
    label: samples.label.ro,
    clearLabel: samples.clear.ro,
    placeholder: samples.placeholder.ro,
    onChange: fn(),
    onSubmit: fn(),
  },
  tags: ['!dev'],
} satisfies Meta<typeof SearchField>;

export default meta;

type Story = StoryObj<typeof meta>;

function searchStory(
  args: Partial<SearchFieldProps> & { startText?: Sample },
): Story {
  const { startText, ...fieldArgs } = args;
  return {
    args: fieldArgs,
    render: (storyArgs, { globals }) => (
      <Searching
        {...storyArgs}
        label={sample('label', globals.locale)}
        clearLabel={sample('clear', globals.locale)}
        placeholder={sample('placeholder', globals.locale)}
        startText={startText && sample(startText, globals.locale)}
      />
    ),
  };
}

function clearButtonOf(canvasElement: HTMLElement) {
  return within(canvasElement).queryByRole('button', {
    name: samples.clear.ro,
  });
}

/** The box with its edge: the parent of the input. */
function boxOf(input: HTMLElement) {
  return input.parentElement as HTMLElement;
}

/** Empty: no clear button, but its place is kept, so typing moves nothing. */
export const Empty: Story = {
  ...searchStory({}),
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('searchbox', {
      name: samples.label.ro,
    });
    const box = boxOf(input);
    await expect(box.getBoundingClientRect().height).toBe(46);
    await expect(clearButtonOf(canvasElement)).toBeNull();
    const widthBefore = input.getBoundingClientRect().width;
    await userEvent.type(input, 'ciorbă');
    await expect(args.onChange).toHaveBeenLastCalledWith('ciorbă');
    await expect(clearButtonOf(canvasElement)).not.toBeNull();
    await expect(input.getBoundingClientRect().width).toBe(widthBefore);
  },
};

/** With text: the clear button shows, a 44 press area around a 36 circle. */
export const WithText: Story = {
  ...searchStory({ startText: 'text' }),
  play: async ({ canvasElement }) => {
    const clear = clearButtonOf(canvasElement);
    if (!clear) throw new Error('No clear button.');
    await expect(clear.getBoundingClientRect().width).toBe(44);
    const circle = clear.firstElementChild as HTMLElement;
    await expect(circle.getBoundingClientRect().width).toBe(36);
  },
};

export const LongText: Story = searchStory({ startText: 'longText' });

/** In use: the edge grows to 2 px and the text stays where it was. */
export const InUse: Story = {
  ...searchStory({ startText: 'text' }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('searchbox');
    const box = boxOf(input);
    const left = input.getBoundingClientRect().left;
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await waitFor(() =>
      expect(getComputedStyle(box).borderTopWidth).toBe('2px'),
    );
    await expect(getComputedStyle(box).paddingLeft).toBe('17px');
    await expect(getComputedStyle(input).outlineStyle).toBe('none');
    await expect(input.getBoundingClientRect().left).toBe(left);
  },
};

/** The top bar shows no label, but the field still has its spoken name. */
export const LabelHidden: Story = {
  ...searchStory({ isLabelHidden: true }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('searchbox', { name: samples.label.ro }),
    ).toBeInTheDocument();
    await expect(canvas.queryByText(samples.label.ro)).toBeNull();
  },
};

export const ClearPointerOver: Story = {
  ...searchStory({ startText: 'text' }),
  play: async ({ canvasElement }) => {
    const clear = clearButtonOf(canvasElement);
    if (!clear) throw new Error('No clear button.');
    const circle = clear.firstElementChild as HTMLElement;
    await expect(getComputedStyle(circle).backgroundColor).toBe(
      looks.transparent,
    );
    await userEvent.hover(clear);
    await waitFor(() =>
      expect(getComputedStyle(circle).backgroundColor).toBe(looks.paperHover),
    );
  },
};

/** Pressing the clear button empties the field and hides the button. */
export const Cleared: Story = {
  ...searchStory({ startText: 'text' }),
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('searchbox');
    const clear = clearButtonOf(canvasElement);
    if (!clear) throw new Error('No clear button.');
    await userEvent.click(clear);
    await expect(input).toHaveValue('');
    await expect(args.onChange).toHaveBeenLastCalledWith('');
    await expect(clearButtonOf(canvasElement)).toBeNull();
  },
};

export const EscapeEmpties: Story = {
  ...searchStory({ startText: 'text' }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('searchbox');
    await userEvent.click(input);
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveValue('');
  },
};

export const EnterSubmits: Story = {
  ...searchStory({ startText: 'text' }),
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('searchbox');
    await userEvent.click(input);
    await userEvent.keyboard('{Enter}');
    await expect(args.onSubmit).toHaveBeenCalledWith(samples.text.ro);
  },
};

/** The names of the board's rows, in both languages. */
const boardNames = {
  empty: { ro: 'Gol', en: 'Empty' },
  withText: { ro: 'Cu text', en: 'With text' },
  longText: { ro: 'Text lung', en: 'Long text' },
  topBar: {
    ro: 'În bara de sus, fără etichetă',
    en: 'In the top bar, no label',
  },
  tryIt: {
    ro: 'Încearcă: scrie, apasă Tab, Escape sau butonul de ștergere.',
    en: 'Try it: type, press Tab, Escape or the clear button.',
  },
};

function boardName(name: keyof typeof boardNames, locale: unknown) {
  return boardNames[name][locale === 'en-US' ? 'en' : 'ro'];
}

const boardClasses = {
  board: 'grid gap-8 p-4 desk:grid-cols-2 desk:p-8',
  cell: 'flex flex-col gap-2',
  name: 'text-small text-grey',
};

/** Every state side by side, for the picture check. */
const board: Story = {
  render: (_args, { globals }) => {
    const say = (name: Sample) => sample(name, globals.locale);
    const field = {
      label: say('label'),
      clearLabel: say('clear'),
      placeholder: say('placeholder'),
    };
    const cells = [
      { name: 'empty', startText: undefined, isLabelHidden: false },
      { name: 'withText', startText: say('text'), isLabelHidden: false },
      { name: 'longText', startText: say('longText'), isLabelHidden: false },
      { name: 'topBar', startText: say('text'), isLabelHidden: true },
      { name: 'tryIt', startText: undefined, isLabelHidden: false },
    ] as const;
    return (
      <div className={boardClasses.board}>
        {cells.map((cell) => (
          <div key={cell.name} className={boardClasses.cell}>
            <span className={boardClasses.name}>
              {boardName(cell.name, globals.locale)}
            </span>
            <Searching
              {...field}
              startText={cell.startText}
              isLabelHidden={cell.isLabelHidden}
            />
          </div>
        ))}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('searchbox')).toHaveLength(5);
    await expect(canvas.getAllByRole('button')).toHaveLength(3);
  },
};

export const BoardPhone: Story = {
  ...board,
  globals: { viewport: { value: 'phone' } },
};

export const BoardDesktop: Story = {
  ...board,
  globals: { viewport: { value: 'desktop' } },
};
