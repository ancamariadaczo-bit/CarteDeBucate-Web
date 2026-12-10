import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
  Button,
  Form,
  type FormProps,
  ProblemMessage,
  Stack,
  TextField,
} from '..';

/**
 * Sample words for the stories only. The app takes its words from the
 * translations and its messages from the API, never from here. The Romanian
 * words use ă â î ș ț and are longer, so we can see how the messages wrap.
 */
const samples = {
  'ro-RO': {
    email: 'Adresă de e-mail',
    emailValue: 'ana.popescu@exemplu.ro',
    password: 'Parolă',
    passwordValue: 'ciorbă-de-perișoare',
    showPassword: 'Arată parola',
    hidePassword: 'Ascunde parola',
    send: 'Intră în cont',
    emailTaken:
      'Există deja un cont cu această adresă. Intră în cont sau alege alta.',
    passwordWeak: 'Parola trebuie să aibă cel puțin 8 caractere.',
    problem: 'Nu ne-am putut conecta la server. Încearcă din nou.',
    tryAgain: 'Încearcă din nou',
  },
  'en-US': {
    email: 'Email address',
    emailValue: 'ana.popescu@example.com',
    password: 'Password',
    passwordValue: 'meatball-soup',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    send: 'Sign in',
    emailTaken:
      'There is already an account with this address. Sign in or choose another.',
    passwordWeak: 'The password needs at least 8 characters.',
    problem: 'We could not reach the server. Try again.',
    tryAgain: 'Try again',
  },
};

type Sample = (typeof samples)['ro-RO'];

function sampleFor({ globals }: Pick<StoryContext, 'globals'>) {
  return globals.locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

/** The messages the API would send for a sign-up with a taken address. */
function apiMistakes(text: Sample) {
  return { email: text.emailTaken, password: text.passwordWeak };
}

/** A sign-in form built from the blocks, the way a screen will build one. */
function SignInFields({ text, filled }: { text: Sample; filled?: boolean }) {
  return (
    <Stack gap={6}>
      <TextField
        type="email"
        name="email"
        label={text.email}
        defaultValue={filled ? text.emailValue : undefined}
        autoComplete="email"
        isRequired
      />
      <TextField
        type="password"
        name="password"
        label={text.password}
        defaultValue={filled ? text.passwordValue : undefined}
        showPasswordLabel={text.showPassword}
        hidePasswordLabel={text.hidePassword}
        autoComplete="current-password"
        isRequired
      />
      <Button type="submit" variant="main">
        {text.send}
      </Button>
    </Stack>
  );
}

/** The stories stay out of the sidebar but still run as tests on every change. */
const meta = {
  title: 'Blocks/Form',
  component: Form,
  args: { onSubmit: fn(), children: null },
  parameters: { layout: 'padded' },
  tags: ['!dev'],
  render: (args, context) => (
    <Form {...args}>
      <SignInFields text={sampleFor(context)} />
    </Form>
  ),
} satisfies Meta<typeof Form>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Sending hands the typed values to onSubmit and stays on the page. */
export const Empty: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByRole('textbox'),
      samples['ro-RO'].emailValue,
    );
    await userEvent.type(
      canvas.getByLabelText(samples['ro-RO'].password),
      samples['ro-RO'].passwordValue,
    );
    await userEvent.click(canvas.getByRole('button', { name: /Intră/ }));
    await expect(args.onSubmit).toHaveBeenCalledTimes(1);
    const values = args.onSubmit.mock.calls[0]?.[0] as FormData;
    await expect(values.get('email')).toBe(samples['ro-RO'].emailValue);
    await expect(values.get('password')).toBe(samples['ro-RO'].passwordValue);
  },
};

/**
 * A required field left empty: the browser shows no bubble of its own and
 * does not stop the sending, so the API's message is the only one the person
 * sees.
 */
export const RequiredLeftEmpty: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByRole('textbox');
    await expect(email).toHaveAttribute('aria-required', 'true');
    await expect(email).not.toHaveAttribute('required');
    await userEvent.click(canvas.getByRole('button', { name: /Intră/ }));
    await expect(args.onSubmit).toHaveBeenCalledTimes(1);
    await expect(email).not.toHaveAttribute('aria-invalid');
  },
};

/**
 * The API refused the values: each message shows under its field, and leaves
 * once the person has changed that field and moved on from it.
 */
export const ApiMistakes: Story = {
  args: { validationErrors: apiMistakes(samples['ro-RO']) },
  render: (args, context) => (
    <Form {...args} validationErrors={apiMistakes(sampleFor(context))}>
      <SignInFields text={sampleFor(context)} filled />
    </Form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByRole('textbox');
    const password = canvas.getByLabelText(samples['ro-RO'].password);
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(password).toHaveAttribute('aria-invalid', 'true');
    await expect(
      canvas.getByText(samples['ro-RO'].emailTaken),
    ).toBeInTheDocument();
    await userEvent.type(email, 'x');
    await userEvent.tab();
    await expect(email).not.toHaveAttribute('aria-invalid');
    await expect(
      canvas.queryByText(samples['ro-RO'].emailTaken),
    ).not.toBeInTheDocument();
    await expect(password).toHaveAttribute('aria-invalid', 'true');
  },
};

/**
 * A message that belongs to no field: the screen shows it in a ProblemMessage
 * above the form, and the fields stay as they were.
 */
export const ProblemAbove: Story = {
  render: (args, context) => {
    const text = sampleFor(context);
    return (
      <Stack gap={6}>
        <ProblemMessage actionLabel={text.tryAgain} onAction={fn()}>
          {text.problem}
        </ProblemMessage>
        <Form {...args}>
          <SignInFields text={text} filled />
        </Form>
      </Stack>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toBeInTheDocument();
    await expect(canvas.getByRole('textbox')).not.toHaveAttribute(
      'aria-invalid',
    );
  },
};

const boardClasses = {
  board: 'grid gap-8 p-4 desk:grid-cols-3 desk:p-8',
};

/** Every state side by side, for the picture check. */
const board: Story = {
  render: (args, context) => {
    const text = sampleFor(context);
    const formArgs: FormProps = { ...args, validationErrors: undefined };
    return (
      <div className={boardClasses.board}>
        <Form {...formArgs}>
          <SignInFields text={text} />
        </Form>
        <Form {...formArgs} validationErrors={apiMistakes(text)}>
          <SignInFields text={text} filled />
        </Form>
        <Stack gap={6}>
          <ProblemMessage actionLabel={text.tryAgain} onAction={fn()}>
            {text.problem}
          </ProblemMessage>
          <Form {...formArgs}>
            <SignInFields text={text} filled />
          </Form>
        </Stack>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('textbox')).toHaveLength(3);
    await expect(canvas.getAllByRole('alert')).toHaveLength(1);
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
