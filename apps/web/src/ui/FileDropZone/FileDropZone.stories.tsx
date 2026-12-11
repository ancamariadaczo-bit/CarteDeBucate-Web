import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { FileDropZone, type FileDropZoneProps } from '..';
import { sampleFor } from '../storySamples';

type Sample = Pick<
  FileDropZoneProps,
  'label' | 'hint' | 'buttonLabel' | 'dropLabel'
> & { mistake: string };

/**
 * Sample words for the stories only. The app takes its words from the
 * translations, never from here. The Romanian lines use ă â î ș ț and long
 * words, so we can see how the zone wraps on a phone.
 */
const samples: Record<'ro-RO' | 'en-US', Sample> = {
  'ro-RO': {
    label: 'Trage fotografia rețetei aici',
    hint: 'JPG, PNG sau WebP, cel mult 10 MB',
    buttonLabel: 'Alege o fotografie',
    dropLabel: 'Lasă fotografia aici',
    mistake: 'Fișierul este prea mare. Alege o fotografie de cel mult 10 MB.',
  },
  'en-US': {
    label: 'Drag the recipe photo here',
    hint: 'JPG, PNG or WebP, up to 10 MB',
    buttonLabel: 'Choose a photo',
    dropLabel: 'Let go of the photo here',
    mistake: 'This file is too large. Choose a photo of 10 MB or less.',
  },
};

const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];

/** Colours as the browser reports them, for the look checks below. */
const looks = {
  ink: 'rgb(17, 17, 17)',
  red: 'rgb(179, 38, 30)',
  paper: 'rgb(255, 255, 255)',
  tint: 'rgb(237, 237, 237)',
  line: 'rgb(222, 222, 222)',
};

function photo(name = 'sarmale.jpg', type = 'image/jpeg') {
  return new File(['photo'], name, { type });
}

/**
 * Plays a file being dragged onto the zone the way the browser reports it,
 * because Playwright's pointer cannot carry a file from outside the page.
 */
function dragOnto(target: Element, files: File[], ending: 'hold' | 'drop') {
  const dataTransfer = new DataTransfer();
  /**
   * A DataTransfer made by a page differs from one the browser fills from the
   * computer in two ways that React Aria reads: effectAllowed stays at none,
   * which means nothing may be dropped, and its files have no file system
   * entry, so they are skipped. The test sets what a real drag reports.
   */
  Object.defineProperty(dataTransfer, 'effectAllowed', { value: 'all' });
  Object.defineProperty(dataTransfer, 'items', {
    value: files.map((file) => ({
      kind: 'file',
      type: file.type,
      getAsFile: () => file,
      webkitGetAsEntry: () => ({ isFile: true }),
    })),
  });
  const box = target.getBoundingClientRect();
  const at = {
    bubbles: true,
    cancelable: true,
    dataTransfer,
    clientX: box.x + box.width / 2,
    clientY: box.y + box.height / 2,
  };
  target.dispatchEvent(new DragEvent('dragenter', at));
  target.dispatchEvent(new DragEvent('dragover', at));
  if (ending === 'drop') {
    target.dispatchEvent(new DragEvent('drop', at));
  }
}

/** The zone is the box around the sentence, which React Aria names the zone by. */
function zoneOf(canvasElement: HTMLElement, sentence: string) {
  const zone = within(canvasElement).getByText(sentence).parentElement;
  if (zone === null) {
    throw new Error('The sentence has no zone around it.');
  }
  return zone;
}

const meta = {
  title: 'Blocks/FileDropZone',
  tags: ['!dev'],
  component: FileDropZone,
  parameters: { layout: 'padded' },
  args: {
    ...samples['ro-RO'],
    acceptedFileTypes: photoTypes,
    onSelect: fn(),
  },
  render: (args, context) => {
    const { label, hint, buttonLabel, dropLabel } = sampleFor(samples, context);
    return (
      <FileDropZone
        {...args}
        label={label}
        hint={hint}
        buttonLabel={buttonLabel}
        dropLabel={dropLabel}
      />
    );
  },
} satisfies Meta<typeof FileDropZone>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Waiting: Story = {
  play: async ({ canvasElement, context }) => {
    const text = sampleFor(samples, context);
    const canvas = within(canvasElement);
    const zone = zoneOf(canvasElement, text.label);
    const style = getComputedStyle(zone);
    await expect(style.borderTopStyle).toBe('dashed');
    await expect(style.borderTopWidth).toBe('1px');
    await expect(style.borderTopColor).toBe(looks.ink);
    await expect(style.backgroundColor).toBe(looks.paper);
    await expect(style.borderTopLeftRadius).toBe('14px');
    await expect(zone.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      196,
    );
    await expect(canvas.getByText(text.hint)).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: text.buttonLabel }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: text.label }),
    ).toBeInTheDocument();
  },
};

export const FileHeldOver: Story = {
  play: async ({ canvasElement, context }) => {
    const text = sampleFor(samples, context);
    const canvas = within(canvasElement);
    const zone = zoneOf(canvasElement, text.label);
    dragOnto(zone, [photo()], 'hold');
    await waitFor(() => expect(canvas.getByText(text.dropLabel)).toBeVisible());
    const style = getComputedStyle(zone);
    await expect(style.borderTopStyle).toBe('solid');
    await expect(style.borderTopWidth).toBe('2px');
    await expect(style.borderTopColor).toBe(looks.ink);
    await waitFor(() => expect(style.backgroundColor).toBe(looks.tint));
    await expect(canvas.queryByText(text.hint)).toBeNull();
    await expect(
      canvas.queryByRole('button', { name: text.buttonLabel }),
    ).toBeNull();
  },
};

export const FileDropped: Story = {
  play: async ({ args, canvasElement, context }) => {
    const text = sampleFor(samples, context);
    const dropped = photo();
    dragOnto(zoneOf(canvasElement, text.label), [dropped], 'drop');
    await waitFor(() => expect(args.onSelect).toHaveBeenCalledWith([dropped]));
    await expect(within(canvasElement).getByText(text.label)).toBeVisible();
  },
};

/** Without allowsMultiple only the first of several dropped photos is kept. */
export const SeveralDroppedKeepsOne: Story = {
  play: async ({ args, canvasElement, context }) => {
    const first = photo('sarmale.jpg');
    dragOnto(
      zoneOf(canvasElement, sampleFor(samples, context).label),
      [first, photo('ciorba.png', 'image/png')],
      'drop',
    );
    await waitFor(() => expect(args.onSelect).toHaveBeenCalledWith([first]));
  },
};

export const SeveralDropped: Story = {
  args: { allowsMultiple: true },
  play: async ({ args, canvasElement, context }) => {
    const both = [photo('sarmale.jpg'), photo('ciorba.png', 'image/png')];
    dragOnto(
      zoneOf(canvasElement, sampleFor(samples, context).label),
      both,
      'drop',
    );
    await waitFor(() => expect(args.onSelect).toHaveBeenCalledWith(both));
  },
};

/** A file of another type does not light the zone up and is not passed on. */
export const OtherTypeRefused: Story = {
  play: async ({ args, canvasElement, context }) => {
    const text = sampleFor(samples, context);
    const zone = zoneOf(canvasElement, text.label);
    dragOnto(zone, [photo('reteta.pdf', 'application/pdf')], 'hold');
    await expect(within(canvasElement).getByText(text.label)).toBeVisible();
    await expect(getComputedStyle(zone).borderTopStyle).toBe('dashed');
    dragOnto(zone, [photo('reteta.pdf', 'application/pdf')], 'drop');
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(args.onSelect).not.toHaveBeenCalled();
  },
};

/** A family such as image/* takes any photo type and still refuses the rest. */
export const FamilyOfTypes: Story = {
  args: { acceptedFileTypes: ['image/*'], allowsMultiple: true },
  play: async ({ args, canvasElement, context }) => {
    const zone = zoneOf(canvasElement, sampleFor(samples, context).label);
    const gif = photo('clatite.gif', 'image/gif');
    dragOnto(zone, [gif, photo('reteta.pdf', 'application/pdf')], 'drop');
    await waitFor(() => expect(args.onSelect).toHaveBeenCalledWith([gif]));
  },
};

/** The picker cannot be opened from a test, so the photo is put into its input. */
export const FileChosen: Story = {
  play: async ({ args, canvasElement }) => {
    const input = canvasElement.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) {
      throw new Error('The zone has no file input.');
    }
    await expect(input.accept).toBe(photoTypes.join());
    const chosen = photo();
    await userEvent.upload(input, chosen);
    await expect(args.onSelect).toHaveBeenCalledWith([chosen]);
  },
};

export const Focused: Story = {
  play: async ({ canvasElement, context }) => {
    const text = sampleFor(samples, context);
    const zone = zoneOf(canvasElement, text.label);
    await userEvent.tab();
    await expect(
      within(canvasElement).getByRole('button', { name: text.label }),
    ).toHaveFocus();
    await expect(getComputedStyle(zone).outlineWidth).toBe('2px');
    await expect(getComputedStyle(zone).outlineColor).toBe(looks.ink);
    await userEvent.tab();
    await expect(
      within(canvasElement).getByRole('button', { name: text.buttonLabel }),
    ).toHaveFocus();
  },
};

export const Mistake: Story = {
  render: (args, context) => {
    const { mistake, ...words } = sampleFor(samples, context);
    return <FileDropZone {...args} {...words} errorMessage={mistake} />;
  },
  play: async ({ canvasElement, context }) => {
    const text = sampleFor(samples, context);
    const canvas = within(canvasElement);
    const zone = zoneOf(canvasElement, text.label);
    const style = getComputedStyle(zone);
    await expect(style.borderTopStyle).toBe('solid');
    await expect(style.borderTopWidth).toBe('2px');
    await expect(style.borderTopColor).toBe(looks.red);
    const message = canvas.getByRole('alert');
    await expect(message).toHaveTextContent(text.mistake);
    await expect(getComputedStyle(message).color).toBe(looks.red);
    await expect(canvas.queryByText(text.hint)).toBeNull();
    await expect(
      canvas.getByRole('button', { name: text.buttonLabel }),
    ).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { isDisabled: true },
  play: async ({ args, canvasElement, context }) => {
    const text = sampleFor(samples, context);
    const zone = zoneOf(canvasElement, text.label);
    const style = getComputedStyle(zone);
    await expect(style.backgroundColor).toBe(looks.paper);
    await expect(style.borderTopColor).toBe(looks.line);
    await expect(
      within(canvasElement).getByRole('button', { name: text.buttonLabel }),
    ).toBeDisabled();
    dragOnto(zone, [photo()], 'drop');
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(args.onSelect).not.toHaveBeenCalled();
  },
};

const boardClasses = {
  board: 'grid gap-6 p-4 desk:grid-cols-2 desk:p-8',
};

/**
 * Every state side by side, for the picture check. The zone in the middle
 * shows a file held over it once the play has run, because only a drag can
 * light it up.
 */
const board: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: (_args, context) => {
    const { mistake, ...words } = sampleFor(samples, context);
    return (
      <div className={boardClasses.board}>
        <FileDropZone
          {...words}
          acceptedFileTypes={photoTypes}
          onSelect={() => {}}
        />
        <FileDropZone
          {...words}
          acceptedFileTypes={photoTypes}
          onSelect={() => {}}
        />
        <FileDropZone
          {...words}
          errorMessage={mistake}
          acceptedFileTypes={photoTypes}
          onSelect={() => {}}
        />
        <FileDropZone
          {...words}
          acceptedFileTypes={photoTypes}
          onSelect={() => {}}
          isDisabled
        />
      </div>
    );
  },
  play: async ({ canvasElement, context }) => {
    const text = sampleFor(samples, context);
    const second = within(canvasElement).getAllByText(text.label)[1];
    if (second?.parentElement) {
      dragOnto(second.parentElement, [photo()], 'hold');
    }
    await waitFor(() =>
      expect(within(canvasElement).getByText(text.dropLabel)).toBeVisible(),
    );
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
