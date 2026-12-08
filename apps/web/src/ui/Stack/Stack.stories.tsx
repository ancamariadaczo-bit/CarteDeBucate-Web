import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Stack, type StackProps } from '..';

/**
 * Sample words for the stories only. The app takes its words from the
 * translations, never from here. The Romanian lines use ă â î ș ț and long
 * words, so we can see how they wrap inside a narrow column.
 */
const samples = {
  'ro-RO': {
    lines: [
      '2 linguri de ulei de măsline extravirgin',
      'o legătură de pătrunjel și mărar tocate',
      'brânză sărată de burduf, rasă mărunt',
    ],
    phone: 'Telefon',
    desktop: 'Calculator',
  },
  'en-US': {
    lines: [
      '2 tablespoons of extra virgin olive oil',
      'a bunch of parsley and dill, chopped',
      'salty sheep cheese, finely grated',
    ],
    phone: 'Phone',
    desktop: 'Desktop',
  },
};

type Sample = (typeof samples)['ro-RO'];

function sampleFor({ globals }: StoryContext) {
  return globals.locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

const everyGap: StackProps['gap'][] = [1, 2, 3, 4, 6, 8, 11, 14];

/** The spacing unit of the design: a gap step of 1 is 4 px. */
const unitInPixels = 4;

/** A framed line, so the space between the lines of a stack is easy to see. */
const sampleLineClasses =
  'rounded-field border border-line px-3 py-2 text-body text-ink';

function Lines({ gap, text }: { gap: StackProps['gap']; text: Sample }) {
  return (
    <Stack gap={gap}>
      {text.lines.map((line) => (
        <p key={line} className={sampleLineClasses}>
          {line}
        </p>
      ))}
    </Stack>
  );
}

/**
 * Checks that every stack inside the element puts exactly its gap between its
 * lines, measured in the browser. Each stack sits in a wrapper that names the
 * gap it was given, because Stack itself takes no other props.
 */
async function expectGapsMatch(canvasElement: HTMLElement) {
  const wrappers = canvasElement.querySelectorAll<HTMLElement>('[data-gap]');
  await expect(wrappers.length).toBeGreaterThan(0);
  for (const wrapper of wrappers) {
    const stack = wrapper.firstElementChild as HTMLElement;
    const lines = [...stack.children];
    const expected = Number(wrapper.dataset.gap) * unitInPixels;
    await expect(lines).toHaveLength(3);
    for (let index = 1; index < lines.length; index++) {
      const above = (lines[index - 1] as HTMLElement).getBoundingClientRect();
      const below = (lines[index] as HTMLElement).getBoundingClientRect();
      await expect(below.top - above.bottom).toBe(expected);
      await expect(below.left).toBe(above.left);
    }
  }
}

/**
 * The stories stay out of the sidebar but still run as tests on every change.
 * The block is shown on its group's catalog page.
 */
const meta = {
  title: 'Blocks/Stack',
  component: Stack,
  args: { gap: 4, children: null },
  argTypes: { gap: { control: 'select', options: everyGap } },
  parameters: { layout: 'padded' },
  render: (args, context) => (
    <div data-gap={args.gap} className="max-w-97.5">
      <Lines gap={args.gap} text={sampleFor(context)} />
    </div>
  ),
  play: ({ canvasElement }) => expectGapsMatch(canvasElement),
  tags: ['!dev'],
} satisfies Meta<typeof Stack>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

function Board({ title, text }: { title: string; text: Sample }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-label text-grey uppercase">{title}</p>
      <div className="flex flex-wrap gap-8">
        {everyGap.map((gap) => (
          <div key={gap} className="flex w-72 flex-col gap-2">
            <p className="text-small text-grey">{`${String(gap * unitInPixels)} px`}</p>
            <div data-gap={gap}>
              <Lines gap={gap} text={text} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Stack has no states, so the board shows every gap step. It looks the same
 * at both widths, because a stack never changes with the screen; the phone
 * column shows how the long lines wrap.
 */
export const AllGaps: Story = {
  parameters: { layout: 'fullscreen' },
  render: (_args, context) => {
    const text = sampleFor(context);
    return (
      <div className="flex items-start gap-11 p-6">
        <div className="w-97.5">
          <Board title={text.phone} text={text} />
        </div>
        <div className="w-320">
          <Board title={text.desktop} text={text} />
        </div>
      </div>
    );
  },
};
