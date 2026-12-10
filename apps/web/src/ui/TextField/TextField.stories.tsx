import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { TextField, type TextFieldProps } from './TextField';

/**
 * Sample text for Storybook only; the app passes its own translated text.
 * Romanian comes first and uses ă â î ș ț and long words, so we can see the
 * letters and how the help and mistake lines wrap.
 */
const samples = {
  email: { ro: 'Adresă de e-mail', en: 'Email address' },
  emailValue: { ro: 'ana.popescu@exemplu.ro', en: 'ana.popescu@example.com' },
  emailHint: { ro: 'nume@exemplu.ro', en: 'name@example.com' },
  emailHelp: {
    ro: 'Îți trimitem aici linkul de confirmare și, la nevoie, resetarea parolei.',
    en: 'We send the confirmation link here and, when needed, the password reset.',
  },
  emailMistake: {
    ro: 'Adresa nu pare corectă. Verifică dacă are „@” și un domeniu.',
    en: 'This address does not look right. Check it has an "@" and a domain.',
  },
  password: { ro: 'Parolă', en: 'Password' },
  passwordValue: { ro: 'ciorbă-de-perișoare', en: 'meatball-soup' },
  showPassword: { ro: 'Arată parola', en: 'Show password' },
  hidePassword: { ro: 'Ascunde parola', en: 'Hide password' },
  passwordMistake: {
    ro: 'Parola trebuie să aibă cel puțin 8 caractere.',
    en: 'The password needs at least 8 characters.',
  },
  title: { ro: 'Titlul rețetei', en: 'Recipe title' },
  titleValue: {
    ro: 'Sarmale în foi de varză acră',
    en: 'Stuffed sour cabbage rolls',
  },
  source: { ro: 'Pagina sursă', en: 'Source page' },
  sourceValue: {
    ro: 'https://exemplu.ro/retete/mamaliga',
    en: 'https://example.com/recipes/polenta',
  },
};

type Sample = keyof typeof samples;

function sample(name: Sample, locale: unknown) {
  return samples[name][locale === 'en-US' ? 'en' : 'ro'];
}

/** Colours and sizes as the browser reports them, for the look checks below. */
const looks = {
  ink: 'rgb(17, 17, 17)',
  red: 'rgb(179, 38, 30)',
  off: 'rgb(242, 242, 242)',
  offText: 'rgb(138, 138, 138)',
  line: 'rgb(222, 222, 222)',
  paperHover: 'rgb(243, 243, 243)',
};

/** The stories stay out of the sidebar but still run as tests on every change. */
const meta = {
  title: 'Blocks/TextField',
  component: TextField,
  args: {
    type: 'email',
    label: samples.email.ro,
    onChange: fn(),
  },
  tags: ['!dev'],
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Words a story takes from the samples, so the language switch changes them. */
type Words = Partial<
  Record<
    | 'label'
    | 'defaultValue'
    | 'placeholder'
    | 'description'
    | 'errorMessage'
    | 'showPasswordLabel'
    | 'hidePasswordLabel',
    Sample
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

/**
 * The words come from the samples in the chosen language and the rest from
 * args. TypeScript cannot follow the password props through this merge, so
 * the merged props are cast once here.
 */
function fieldStory(
  sampleNames: Words,
  args: Omit<Partial<TextFieldProps>, 'type'> & Pick<TextFieldProps, 'type'>,
): Story {
  return {
    args: { ...args, ...words(sampleNames, 'ro-RO') } as Story['args'],
    render: (storyArgs, { globals }) => {
      const props = {
        ...storyArgs,
        ...words(sampleNames, globals.locale),
      } as TextFieldProps;
      return <TextField {...props} />;
    },
  };
}

const passwordWords = {
  label: 'password',
  showPasswordLabel: 'showPassword',
  hidePasswordLabel: 'hidePassword',
} as const satisfies Words;

export const Empty: Story = {
  ...fieldStory(
    { label: 'email', placeholder: 'emailHint' },
    { type: 'email' },
  ),
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('textbox');
    await expect(input.getBoundingClientRect().height).toBe(48);
    await expect(input.getAttribute('type')).toBe('email');
    await userEvent.type(input, 'ana');
    await expect(args.onChange).toHaveBeenLastCalledWith('ana');
  },
};

export const Filled: Story = fieldStory(
  { label: 'title', defaultValue: 'titleValue' },
  { type: 'text' },
);

export const Url: Story = {
  ...fieldStory(
    { label: 'source', defaultValue: 'sourceValue' },
    { type: 'url' },
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox');
    await expect(input.getAttribute('type')).toBe('url');
  },
};

export const WithHelp: Story = fieldStory(
  { label: 'email', placeholder: 'emailHint', description: 'emailHelp' },
  { type: 'email' },
);

/** In use: the edge grows to 2 px and the text stays where it was. */
export const InUse: Story = {
  ...fieldStory(
    { label: 'title', defaultValue: 'titleValue' },
    { type: 'text' },
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox');
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await waitFor(() =>
      expect(getComputedStyle(input).borderTopWidth).toBe('2px'),
    );
    await expect(getComputedStyle(input).paddingLeft).toBe('13px');
    await expect(getComputedStyle(input).outlineStyle).toBe('none');
  },
};

export const Mistake: Story = {
  ...fieldStory(
    {
      label: 'email',
      defaultValue: 'emailValue',
      description: 'emailHelp',
      errorMessage: 'emailMistake',
    },
    { type: 'email' },
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(getComputedStyle(input).borderTopWidth).toBe('2px');
    await expect(getComputedStyle(input).borderTopColor).toBe(looks.red);
    await expect(
      canvas.queryByText(samples.emailHelp.ro),
    ).not.toBeInTheDocument();
  },
};

export const Disabled: Story = {
  ...fieldStory(
    { label: 'email', defaultValue: 'emailValue' },
    { type: 'email', isDisabled: true },
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox');
    await expect(input).toBeDisabled();
    await expect(getComputedStyle(input).backgroundColor).toBe(looks.off);
    await expect(getComputedStyle(input).borderTopColor).toBe(looks.line);
    await expect(getComputedStyle(input).color).toBe(looks.offText);
  },
};

export const Password: Story = {
  ...fieldStory(
    { ...passwordWords, defaultValue: 'passwordValue' },
    { type: 'password', autoComplete: 'current-password' },
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText(samples.password.ro);
    await expect(input.getAttribute('type')).toBe('password');
    const eye = canvas.getByRole('button', { name: samples.showPassword.ro });
    await expect(eye.getBoundingClientRect().width).toBe(44);
    await userEvent.click(eye);
    await expect(input.getAttribute('type')).toBe('text');
    await expect(
      canvas.getByRole('button', { name: samples.hidePassword.ro }),
    ).toBeInTheDocument();
  },
};

export const PasswordShown: Story = {
  ...fieldStory(
    { ...passwordWords, defaultValue: 'passwordValue' },
    { type: 'password' },
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button'));
    await expect(
      canvas.getByLabelText(samples.password.ro).getAttribute('type'),
    ).toBe('text');
  },
};

/** The edge of the password box thickens while its input is in use. */
export const PasswordInUse: Story = {
  ...fieldStory(passwordWords, { type: 'password' }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText(samples.password.ro);
    const box = input.parentElement as HTMLElement;
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await waitFor(() =>
      expect(getComputedStyle(box).borderTopWidth).toBe('2px'),
    );
    await expect(getComputedStyle(box).paddingLeft).toBe('13px');
  },
};

export const PasswordEyePointerOver: Story = {
  ...fieldStory(passwordWords, { type: 'password' }),
  play: async ({ canvasElement }) => {
    const eye = within(canvasElement).getByRole('button');
    await userEvent.hover(eye);
    await waitFor(() =>
      expect(getComputedStyle(eye).backgroundColor).toBe(looks.paperHover),
    );
  },
};

export const PasswordEyeFocused: Story = {
  ...fieldStory(passwordWords, { type: 'password' }),
  play: async ({ canvasElement }) => {
    const eye = within(canvasElement).getByRole('button');
    await userEvent.tab();
    await userEvent.tab();
    await expect(eye).toHaveFocus();
    await expect(getComputedStyle(eye).outlineWidth).toBe('2px');
    await expect(getComputedStyle(eye).outlineColor).toBe(looks.ink);
  },
};

export const PasswordMistake: Story = {
  ...fieldStory(
    {
      ...passwordWords,
      defaultValue: 'passwordValue',
      errorMessage: 'passwordMistake',
    },
    { type: 'password' },
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText(samples.password.ro);
    const box = input.parentElement as HTMLElement;
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(getComputedStyle(box).borderTopColor).toBe(looks.red);
  },
};

export const PasswordDisabled: Story = {
  ...fieldStory(
    { ...passwordWords, defaultValue: 'passwordValue' },
    { type: 'password', isDisabled: true },
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText(samples.password.ro);
    const box = input.parentElement as HTMLElement;
    await expect(getComputedStyle(box).backgroundColor).toBe(looks.off);
    const eye = canvas.getByRole('button');
    await expect(eye).toBeDisabled();
    await expect(getComputedStyle(eye).color).toBe(looks.offText);
  },
};

const boardClasses = {
  board: 'grid gap-8 p-4 desk:grid-cols-2 desk:p-8',
};

/** Every state side by side, for the picture check. */
const board: Story = {
  args: Empty.args,
  render: (_args, { globals }) => {
    const say = (name: Sample) => sample(name, globals.locale);
    const passwordNames = {
      label: say('password'),
      showPasswordLabel: say('showPassword'),
      hidePasswordLabel: say('hidePassword'),
    };
    return (
      <div className={boardClasses.board}>
        <TextField
          type="email"
          label={say('email')}
          placeholder={say('emailHint')}
        />
        <TextField
          type="text"
          label={say('title')}
          defaultValue={say('titleValue')}
        />
        <TextField
          type="email"
          label={say('email')}
          placeholder={say('emailHint')}
          description={say('emailHelp')}
        />
        <TextField
          type="email"
          label={say('email')}
          defaultValue={say('emailValue')}
          errorMessage={say('emailMistake')}
        />
        <TextField
          type="email"
          label={say('email')}
          defaultValue={say('emailValue')}
          isDisabled
        />
        <TextField
          type="url"
          label={say('source')}
          defaultValue={say('sourceValue')}
        />
        <TextField
          type="password"
          {...passwordNames}
          defaultValue={say('passwordValue')}
        />
        <TextField
          type="password"
          {...passwordNames}
          defaultValue={say('passwordValue')}
          errorMessage={say('passwordMistake')}
        />
        <TextField
          type="password"
          {...passwordNames}
          defaultValue={say('passwordValue')}
          isDisabled
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('textbox')).toHaveLength(6);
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
