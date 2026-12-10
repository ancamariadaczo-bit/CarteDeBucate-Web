import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { TextArea, type TextAreaProps } from './TextArea';

type Sample = {
  ingredients: string;
  ingredientsValue: string;
  ingredientsHint: string;
  ingredientsHelp: string;
  ingredientsMistake: string;
  steps: string;
  stepsValue: string;
  notes: string;
  notesValue: string;
};

/**
 * Sample words for the stories only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and how the lines wrap.
 */
const samples: Record<'ro-RO' | 'en-US', Sample> = {
  'ro-RO': {
    ingredients: 'Ingrediente',
    ingredientsValue:
      '1 varză murată de mărime medie\n500 g carne tocată de porc\n100 g orez\n2 cepe mari\no legătură de mărar și cimbru uscat',
    ingredientsHint: 'Câte un ingredient pe rând',
    ingredientsHelp:
      'Scrie fiecare ingredient pe rândul lui, cu cantitatea la început.',
    ingredientsMistake: 'Adaugă cel puțin un ingredient înainte să salvezi.',
    steps: 'Pași',
    stepsValue:
      'Călește ceapa tocată mărunt în puțin ulei, apoi amestec-o cu carnea, orezul și condimentele. Umple foile de varză și așază sarmalele strâns în oală.',
    notes: 'Note',
    notesValue: 'Bunica punea și o felie de afumătură deasupra.',
  },
  'en-US': {
    ingredients: 'Ingredients',
    ingredientsValue:
      '1 medium sour cabbage\n500 g minced pork\n100 g rice\n2 large onions\na bunch of dill and dried thyme',
    ingredientsHint: 'One ingredient per line',
    ingredientsHelp:
      'Write each ingredient on its own line, with the amount first.',
    ingredientsMistake: 'Add at least one ingredient before you save.',
    steps: 'Steps',
    stepsValue:
      'Fry the finely chopped onion in a little oil, then mix it with the meat, the rice and the spices. Fill the cabbage leaves and pack the rolls tightly in the pot.',
    notes: 'Notes',
    notesValue: 'Grandma also put a slice of smoked bacon on top.',
  },
};

type SampleName = keyof Sample;

function sample(name: SampleName, locale: unknown) {
  return samples[locale === 'en-US' ? 'en-US' : 'ro-RO'][name];
}

/** Colours and sizes as the browser reports them, for the look checks below. */
const looks = {
  red: 'rgb(179, 38, 30)',
  off: 'rgb(242, 242, 242)',
  offText: 'rgb(138, 138, 138)',
  line: 'rgb(222, 222, 222)',
};

/** The stories stay out of the sidebar but still run as tests on every change. */
const meta = {
  title: 'Blocks/TextArea',
  component: TextArea,
  args: {
    label: samples['ro-RO'].ingredients,
    onChange: fn(),
  },
  tags: ['!dev'],
} satisfies Meta<typeof TextArea>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Words a story takes from the samples, so the language switch changes them. */
type Words = Partial<
  Record<
    'label' | 'defaultValue' | 'placeholder' | 'description' | 'errorMessage',
    SampleName
  >
>;

function words(sampleNames: Words, locale: unknown) {
  return Object.fromEntries(
    Object.entries(sampleNames).map(([prop, name]) => [
      prop,
      sample(name, locale),
    ]),
  );
}

/** The words come from the samples in the chosen language and the rest from args. */
function areaStory(
  sampleNames: Words,
  args: Pick<TextAreaProps, 'rows' | 'isDisabled'> = {},
): Story {
  return {
    args: { ...args, ...words(sampleNames, 'ro-RO') },
    render: (storyArgs, { globals }) => (
      <TextArea {...storyArgs} {...words(sampleNames, globals.locale)} />
    ),
  };
}

export const Empty: Story = {
  ...areaStory({ label: 'ingredients', placeholder: 'ingredientsHint' }),
  play: async ({ canvasElement, args }) => {
    const box = within(canvasElement).getByRole('textbox');
    await expect(box.tagName).toBe('TEXTAREA');
    await expect(box).toHaveAttribute('rows', '4');
    await expect(box.getBoundingClientRect().height).toBeGreaterThanOrEqual(96);
    await userEvent.type(box, 'ou{Enter}lapte');
    await expect(args.onChange).toHaveBeenLastCalledWith('ou\nlapte');
  },
};

export const Filled: Story = areaStory({
  label: 'ingredients',
  defaultValue: 'ingredientsValue',
});

export const WithHelp: Story = areaStory({
  label: 'ingredients',
  placeholder: 'ingredientsHint',
  description: 'ingredientsHelp',
});

/** A short note needs fewer lines; the box still keeps its 96 px floor. */
export const FewerRows: Story = {
  ...areaStory({ label: 'notes', defaultValue: 'notesValue' }, { rows: 2 }),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('textbox');
    await expect(box).toHaveAttribute('rows', '2');
    await expect(box.getBoundingClientRect().height).toBe(96);
  },
};

/** In use: the edge grows to 2 px and the text stays where it was. */
export const InUse: Story = {
  ...areaStory({ label: 'steps', defaultValue: 'stepsValue' }),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('textbox');
    await userEvent.tab();
    await expect(box).toHaveFocus();
    await waitFor(() =>
      expect(getComputedStyle(box).borderTopWidth).toBe('2px'),
    );
    await expect(getComputedStyle(box).paddingTop).toBe('11px');
    await expect(getComputedStyle(box).paddingLeft).toBe('13px');
    await expect(getComputedStyle(box).outlineStyle).toBe('none');
  },
};

export const Mistake: Story = {
  ...areaStory({
    label: 'ingredients',
    placeholder: 'ingredientsHint',
    description: 'ingredientsHelp',
    errorMessage: 'ingredientsMistake',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole('textbox');
    await expect(box).toHaveAttribute('aria-invalid', 'true');
    await expect(getComputedStyle(box).borderTopWidth).toBe('2px');
    await expect(getComputedStyle(box).borderTopColor).toBe(looks.red);
    await expect(getComputedStyle(box).paddingTop).toBe('11px');
    await expect(
      canvas.queryByText(samples['ro-RO'].ingredientsHelp),
    ).not.toBeInTheDocument();
  },
};

export const Disabled: Story = {
  ...areaStory(
    { label: 'notes', defaultValue: 'notesValue' },
    { isDisabled: true },
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('textbox');
    await expect(box).toBeDisabled();
    await expect(getComputedStyle(box).backgroundColor).toBe(looks.off);
    await expect(getComputedStyle(box).borderTopColor).toBe(looks.line);
    await expect(getComputedStyle(box).color).toBe(looks.offText);
  },
};

const boardClasses = {
  board: 'grid gap-8 p-4 desk:grid-cols-2 desk:p-8',
};

/** Every state side by side, for the picture check. */
const board: Story = {
  render: (_args, { globals }) => {
    const say = (name: SampleName) => sample(name, globals.locale);
    return (
      <div className={boardClasses.board}>
        <TextArea
          label={say('ingredients')}
          placeholder={say('ingredientsHint')}
        />
        <TextArea
          label={say('ingredients')}
          defaultValue={say('ingredientsValue')}
        />
        <TextArea
          label={say('ingredients')}
          placeholder={say('ingredientsHint')}
          description={say('ingredientsHelp')}
        />
        <TextArea
          label={say('ingredients')}
          placeholder={say('ingredientsHint')}
          errorMessage={say('ingredientsMistake')}
        />
        <TextArea label={say('steps')} defaultValue={say('stepsValue')} />
        <TextArea
          label={say('notes')}
          defaultValue={say('notesValue')}
          rows={2}
        />
        <TextArea
          label={say('notes')}
          defaultValue={say('notesValue')}
          isDisabled
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('textbox')).toHaveLength(7);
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
