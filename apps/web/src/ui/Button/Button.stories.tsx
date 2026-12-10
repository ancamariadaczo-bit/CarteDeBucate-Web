import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button, type ButtonProps } from './Button';

/**
 * Sample text for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and how wide the buttons grow.
 */
const samples = {
  save: { ro: 'Salvează rețeta', en: 'Save the recipe' },
  newRecipe: { ro: 'Rețetă nouă', en: 'New recipe' },
  remove: { ro: 'Șterge rețeta', en: 'Delete the recipe' },
  cancel: { ro: 'Renunță', en: 'Cancel' },
  print: {
    ro: 'Tipărește lista de cumpărături',
    en: 'Print the shopping list',
  },
  source: { ro: 'Deschide pagina sursă', en: 'Open the source page' },
  signIn: { ro: 'Intră în cont', en: 'Sign in' },
  signingIn: { ro: 'Se intră în cont', en: 'Signing in' },
  fetchRecipes: { ro: 'Adu rețetele', en: 'Fetch the recipes' },
  fetchingRecipes: { ro: 'Se aduc rețetele', en: 'Fetching the recipes' },
  saving: { ro: 'Se salvează rețeta', en: 'Saving the recipe' },
  adding: { ro: 'Se adaugă rețeta', en: 'Adding the recipe' },
};

type Sample = keyof typeof samples;

function sample(name: Sample, locale: unknown) {
  return samples[name][locale === 'en-US' ? 'en' : 'ro'];
}

const variants = [
  { variant: 'main', text: 'save' },
  { variant: 'outline', text: 'newRecipe' },
  { variant: 'danger', text: 'remove' },
  { variant: 'plain', text: 'cancel' },
] as const satisfies {
  variant: NonNullable<ButtonProps['variant']>;
  text: Sample;
}[];

/** Colours as the browser reports them, for the look checks below. */
const colours = {
  ink: 'rgb(17, 17, 17)',
  paper: 'rgb(255, 255, 255)',
  inkHover: 'rgb(46, 46, 46)',
  inkPressed: 'rgb(0, 0, 0)',
  off: 'rgb(242, 242, 242)',
  offText: 'rgb(138, 138, 138)',
};

const meta = {
  title: 'Blocks/Button',
  tags: ['!dev'],
  component: Button,
  args: { onPress: fn() },
  argTypes: {
    variant: {
      control: 'select',
      options: ['main', 'outline', 'plain', 'danger'],
    },
    size: {
      control: 'select',
      options: ['default', 'large', 'large-on-phone'],
    },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

function textStory(
  text: Sample,
  args: Omit<ButtonProps, 'children' | 'onPress'>,
): Story {
  return {
    args: { ...args, children: samples[text].ro },
    render: (storyArgs, { globals }) => (
      <Button {...storyArgs}>{sample(text, globals.locale)}</Button>
    ),
  };
}

/** A waiting button, with the words and the spoken waiting text in the chosen language. */
function pendingStory(
  text: Sample,
  pendingText: Sample,
  args: Omit<ButtonProps, 'children' | 'onPress' | 'pendingLabel'>,
): Story {
  return {
    args: {
      ...args,
      isPending: true,
      pendingLabel: samples[pendingText].ro,
      children: samples[text].ro,
    },
    render: (storyArgs, { globals }) => (
      <Button {...storyArgs} pendingLabel={sample(pendingText, globals.locale)}>
        {sample(text, globals.locale)}
      </Button>
    ),
  };
}

export const Main: Story = {
  ...textStory('save', { variant: 'main' }),
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button.getBoundingClientRect().height).toBe(46);
    await userEvent.click(button);
    await expect(args.onPress).toHaveBeenCalledOnce();
  },
};

export const Outline: Story = textStory('newRecipe', { variant: 'outline' });

export const Danger: Story = textStory('remove', { variant: 'danger' });

export const Plain: Story = textStory('cancel', { variant: 'plain' });

export const PointerOver: Story = {
  ...textStory('save', { variant: 'main' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await userEvent.hover(button);
    await waitFor(() =>
      expect(getComputedStyle(button).backgroundColor).toBe(colours.inkHover),
    );
  },
};

export const Pressed: Story = {
  ...textStory('save', { variant: 'main' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await userEvent.pointer({ keys: '[MouseLeft>]', target: button });
    await waitFor(() =>
      expect(getComputedStyle(button).backgroundColor).toBe(colours.inkPressed),
    );
  },
};

export const Focused: Story = {
  ...textStory('newRecipe', { variant: 'outline' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineWidth).toBe('2px');
    await expect(getComputedStyle(button).outlineColor).toBe(colours.ink);
  },
};

export const Disabled: Story = {
  ...textStory('save', { variant: 'main', isDisabled: true }),
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(getComputedStyle(button).backgroundColor).toBe(colours.off);
    await expect(getComputedStyle(button).color).toBe(colours.offText);
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

export const WithIcon: Story = {
  ...textStory('newRecipe', { variant: 'outline', icon: 'plus' }),
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector('svg');
    await expect(icon?.getBoundingClientRect().width).toBe(16);
  },
};

export const Large: Story = {
  ...textStory('save', { variant: 'main', size: 'large', icon: 'check' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button.getBoundingClientRect().height).toBe(58);
  },
};

/** Large on the phone width, default from the desktop width up. */
export const LargeOnPhone: Story = {
  ...textStory('save', { variant: 'main', size: 'large-on-phone' }),
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button.getBoundingClientRect().height).toBe(58);
  },
};

/** The same button from the desktop width up is the default size. */
export const LargeOnDesktop: Story = {
  ...textStory('save', { variant: 'main', size: 'large-on-phone' }),
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button.getBoundingClientRect().height).toBe(46);
    await expect(getComputedStyle(button).fontSize).toBe('15px');
  },
};

/** The ring as the browser reports it while it turns, inside a named progress bar. */
async function expectTurningRing(button: HTMLElement, pendingLabel: string) {
  await expect(
    within(button).getByRole('progressbar', { name: pendingLabel }),
  ).toBeTruthy();
  const ring = button.querySelector('svg');
  await expect(ring?.getBoundingClientRect().width).toBe(16);
  await expect(ring?.getAttribute('aria-hidden')).toBe('true');
  await expect(getComputedStyle(ring as Element).animationDuration).toBe(
    '0.9s',
  );
}

export const PendingMain: Story = {
  ...pendingStory('signIn', 'signingIn', { variant: 'main' }),
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button');
    await expectTurningRing(button, samples.signingIn.ro);
    await expect(getComputedStyle(button).backgroundColor).toBe(colours.ink);
    await expect(getComputedStyle(button).color).toBe(colours.paper);
    await userEvent.click(button);
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

export const PendingOutline: Story = {
  ...pendingStory('fetchRecipes', 'fetchingRecipes', { variant: 'outline' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await expectTurningRing(button, samples.fetchingRecipes.ro);
    await expect(getComputedStyle(button).color).toBe(colours.ink);
  },
};

/** The ring takes the place of the icon, so the button shows one sign only. */
export const PendingWithIcon: Story = {
  ...pendingStory('newRecipe', 'adding', { variant: 'outline', icon: 'plus' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button.querySelectorAll('svg')).toHaveLength(1);
    await expectTurningRing(button, samples.adding.ro);
  },
};

/** A main button on the phone that waits keeps its large height. */
export const PendingLarge: Story = {
  ...pendingStory('save', 'saving', { variant: 'main', size: 'large' }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button.getBoundingClientRect().height).toBe(58);
    await expectTurningRing(button, samples.saving.ro);
  },
};

export const AsLink: Story = {
  ...textStory('newRecipe', {
    variant: 'main',
    icon: 'plus',
    href: '#reteta-noua',
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link');
    await expect(link.getBoundingClientRect().height).toBe(46);
  },
};

export const ExternalLink: Story = textStory('source', {
  variant: 'plain',
  href: 'https://example.com/reteta',
  isExternal: true,
});

const boardClasses = {
  board: 'flex flex-col gap-6 p-4 desk:p-8',
  row: 'flex flex-wrap items-center gap-4',
};

/** Every look, size and kind side by side, for the picture check. */
const board: Story = {
  args: Main.args,
  render: (_args, { globals }) => (
    <div className={boardClasses.board}>
      {variants.map(({ variant, text }) => (
        <div key={variant} className={boardClasses.row}>
          <Button variant={variant}>{sample(text, globals.locale)}</Button>
          <Button variant={variant} isDisabled>
            {sample(text, globals.locale)}
          </Button>
        </div>
      ))}
      <div className={boardClasses.row}>
        <Button variant="outline" icon="plus">
          {sample('newRecipe', globals.locale)}
        </Button>
        <Button variant="main" size="large" icon="check">
          {sample('save', globals.locale)}
        </Button>
        <Button variant="main" size="large-on-phone">
          {sample('save', globals.locale)}
        </Button>
      </div>
      <div className={boardClasses.row}>
        <Button variant="main" icon="plus" href="#reteta-noua">
          {sample('newRecipe', globals.locale)}
        </Button>
        <Button variant="outline" icon="print">
          {sample('print', globals.locale)}
        </Button>
      </div>
      <div className={boardClasses.row}>
        <Button variant="main">{sample('signIn', globals.locale)}</Button>
        <Button
          variant="main"
          isPending
          pendingLabel={sample('signingIn', globals.locale)}
        >
          {sample('signIn', globals.locale)}
        </Button>
        <Button variant="outline">
          {sample('fetchRecipes', globals.locale)}
        </Button>
        <Button
          variant="outline"
          isPending
          pendingLabel={sample('fetchingRecipes', globals.locale)}
        >
          {sample('fetchRecipes', globals.locale)}
        </Button>
        <Button
          variant="main"
          size="large"
          icon="check"
          isPending
          pendingLabel={sample('saving', globals.locale)}
        >
          {sample('save', globals.locale)}
        </Button>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('button')).toHaveLength(17);
    await expect(canvas.getAllByRole('link')).toHaveLength(1);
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
