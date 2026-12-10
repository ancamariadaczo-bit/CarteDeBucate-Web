import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Divider, type DividerProps } from '..';

const meta = {
  title: 'Blocks/Divider',
  tags: ['!dev'],
  component: Divider,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Divider>;

export default meta;

type Story = StoryObj<typeof meta>;

type Sample = {
  section: string;
  rows: [string, string, string];
  phone: string;
  desktop: string;
};

/** Sample words for the stories only. The app takes its words from the translations, never from here. */
const samples: Record<'ro-RO' | 'en-US', Sample> = {
  'ro-RO': {
    section: 'Ingrediente',
    rows: [
      '2 linguri de ulei de măsline extravirgin',
      'o legătură de pătrunjel și mărar tocate',
      'brânză sărată de burduf, rasă mărunt',
    ],
    phone: 'Telefon',
    desktop: 'Calculator',
  },
  'en-US': {
    section: 'Ingredients',
    rows: [
      '2 tablespoons of extra virgin olive oil',
      'a bunch of parsley and dill, chopped',
      'salty sheep cheese, finely grated',
    ],
    phone: 'Phone',
    desktop: 'Desktop',
  },
};

function sampleFor({ globals }: StoryContext) {
  return globals.locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

/**
 * The browser reports a line's colour as rgb numbers, so these are the ink
 * colour #111111 and the line colour #DEDEDE from the design tokens, written
 * the way the browser gives them back.
 */
const inkInBrowser = 'rgb(17, 17, 17)';
const lineInBrowser = 'rgb(222, 222, 222)';

async function expectOneLine(canvasElement: HTMLElement, colour: string) {
  const dividers = canvasElement.querySelectorAll('hr');
  await expect(dividers).toHaveLength(1);
  const style = getComputedStyle(dividers[0] as HTMLHRElement);
  await expect(style.borderTopWidth).toBe('1px');
  await expect(style.borderTopColor).toBe(colour);
  await expect(style.borderBottomWidth).toBe('0px');
}

function Lines({
  kind,
  above,
  below,
}: DividerProps & { above: string; below: string }) {
  return (
    <div className="flex flex-col gap-3.5 text-body text-ink">
      <p>{above}</p>
      <Divider kind={kind} />
      <p>{below}</p>
    </div>
  );
}

export const Structure: Story = {
  args: { kind: 'structure' },
  render: (args, context) => (
    <Lines
      kind={args.kind}
      above={sampleFor(context).section}
      below={sampleFor(context).rows[0]}
    />
  ),
  play: ({ canvasElement }) => expectOneLine(canvasElement, inkInBrowser),
};

export const Row: Story = {
  args: { kind: 'row' },
  render: (args, context) => (
    <Lines
      kind={args.kind}
      above={sampleFor(context).rows[0]}
      below={sampleFor(context).rows[1]}
    />
  ),
  play: ({ canvasElement }) => expectOneLine(canvasElement, lineInBrowser),
};

function Board({ title, text }: { title: string; text: Sample }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-label text-grey uppercase">{title}</p>
      <div className="flex flex-col gap-3.5 text-body text-ink">
        <p className="text-heading">{text.section}</p>
        <Divider kind="structure" />
        {text.rows.map((row, index) => (
          <div key={row} className="flex flex-col gap-3.5">
            {index > 0 && <Divider kind="row" />}
            <p>{row}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export const AllKinds: Story = {
  args: { kind: 'structure' },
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
