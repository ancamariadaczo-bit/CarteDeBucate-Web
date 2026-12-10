import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Photo } from '..';
import samplePhoto from './sample-photo.jpg';

/**
 * Sample words for the stories only. The app takes its words from the
 * translations, never from here. The Romanian title is longer and uses
 * ă â î ș ț, so we can see a title wrap beside the photo.
 */
const samples = {
  'ro-RO': {
    alt: 'Ciorbă de perișoare într-o farfurie adâncă',
    title: 'Ciorbă de perișoare cu leuștean, ca la bunica acasă',
    drawing: 'Desen',
    withPhoto: 'Cu fotografie',
    noPhoto: 'Fără fotografie',
    failed: 'Fotografia nu se încarcă',
    phone: 'Telefon',
    desktop: 'Calculator',
  },
  'en-US': {
    alt: 'Meatball soup in a deep plate',
    title: 'Meatball soup with lovage, the way grandma made it',
    drawing: 'Drawing',
    withPhoto: 'With a photo',
    noPhoto: 'No photo',
    failed: 'The photo fails to load',
    phone: 'Phone',
    desktop: 'Desktop',
  },
};

type Sample = (typeof samples)['ro-RO'];

function sampleFor({ globals }: StoryContext) {
  return globals.locale === 'en-US' ? samples['en-US'] : samples['ro-RO'];
}

/**
 * An image address that can never load, so the browser reports an error
 * without going to the network.
 */
const brokenPhoto = 'data:image/jpeg;base64,AAAA';

/**
 * Stands in for the list drawing until the Drawing block exists. A screen
 * gives the real drawing as the fallback.
 */
const drawingStandInClasses =
  'flex size-row-photo shrink-0 items-center justify-center rounded-full bg-tint text-small text-grey';

function DrawingStandIn({ text }: { text: Sample }) {
  return (
    <span data-testid="fallback" className={drawingStandInClasses}>
      {text.drawing}
    </span>
  );
}

const meta = {
  title: 'Blocks/Photo',
  tags: ['!dev'],
  component: Photo,
  render: (args, context) => (
    <Photo
      {...args}
      alt={sampleFor(context).alt}
      fallback={<DrawingStandIn text={sampleFor(context)} />}
    />
  ),
} satisfies Meta<typeof Photo>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The size and shape the design gives a photo in a list row. */
async function expectRoundListPhoto(photo: HTMLElement) {
  const { width, height } = photo.getBoundingClientRect();
  await expect(width).toBe(60);
  await expect(height).toBe(60);
  await expect(getComputedStyle(photo).borderRadius).not.toBe('0px');
}

export const WithPhoto: Story = {
  args: { src: samplePhoto, alt: samples['ro-RO'].alt, fallback: null },
  play: async ({ canvas }) => {
    const photo = canvas.getByRole('img');
    await waitFor(() =>
      expect((photo as HTMLImageElement).complete).toBe(true),
    );
    await expectRoundListPhoto(photo);
    await expect(getComputedStyle(photo).objectFit).toBe('cover');
  },
};

export const NoPhoto: Story = {
  args: { alt: samples['ro-RO'].alt, fallback: null },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvas.getByTestId('fallback')).toBeVisible();
  },
};

export const PhotoFailsToLoad: Story = {
  args: { src: brokenPhoto, alt: samples['ro-RO'].alt, fallback: null },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByTestId('fallback')).toBeVisible());
    await expect(canvas.queryByRole('img')).toBeNull();
  },
};

const boardRowClasses =
  'flex items-center gap-4 min-h-row border-b border-line';

function BoardRow({
  label,
  src,
  text,
}: {
  label: string;
  src?: string;
  text: Sample;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-label text-grey uppercase">{label}</p>
      <div className={boardRowClasses}>
        <Photo
          src={src}
          alt={text.alt}
          fallback={<DrawingStandIn text={text} />}
        />
        <p className="text-row-title text-ink">{text.title}</p>
      </div>
    </div>
  );
}

function Board({ title, text }: { title: string; text: Sample }) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-label text-grey uppercase">{title}</p>
      <BoardRow label={text.withPhoto} src={samplePhoto} text={text} />
      <BoardRow label={text.noPhoto} text={text} />
      <BoardRow label={text.failed} src={brokenPhoto} text={text} />
    </div>
  );
}

/** Every state at both widths, for the picture check and the catalog. */
const board: Story = {
  args: WithPhoto.args,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: (_args, context) => {
    const text = sampleFor(context);
    return (
      <div className="flex flex-col items-start gap-11 p-6 desk:flex-row">
        <div className="w-97.5">
          <Board title={text.phone} text={text} />
        </div>
        <div className="w-160">
          <Board title={text.desktop} text={text} />
        </div>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getAllByTestId('fallback')).toHaveLength(4),
    );
    const photos = canvas.getAllByRole('img');
    await expect(photos).toHaveLength(2);
    for (const photo of photos) {
      await waitFor(() =>
        expect((photo as HTMLImageElement).complete).toBe(true),
      );
      await expectRoundListPhoto(photo);
    }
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
