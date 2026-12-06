/**
 * The Foundations page of Storybook. It is never part of the app, so its
 * words are not translated. It reads tokens.json itself, so it cannot drift
 * from it. Colours, type and radii are drawn through the theme's CSS
 * variables; sizes are drawn from their px values.
 */
import {
  banned,
  builtIns,
  motionRules,
  prefixes,
  spacingSteps,
  tokens,
  uses,
} from '@cdb/tokens';
import type { CSSProperties, ReactNode } from 'react';

/**
 * Every Romanian letter outside ASCII, and the fractions recipes use. ș and ț
 * must show a comma below, not a cedilla; any letter in another font means a
 * font file is missing it.
 */
export const glyphTestLine = 'ă â î ș ț Ă Â Î Ș Ț ½ ¼ ¾';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 py-8">
      <h2 className="text-title">{title}</h2>
      {children}
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <table className="text-small">
      <thead>
        <tr className="border-b border-ink text-left">
          {head.map((cell) =>
            /** A header cell with no text fails the accessibility check; the swatch column has none. */
            cell === '' ? (
              <td key={cell} />
            ) : (
              <th key={cell} className="py-2 pr-6 text-label uppercase">
                {cell}
              </th>
            ),
          )}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index} className="border-b border-line align-middle">
            {row.map((cell, column) => (
              <td key={column} className="py-3 pr-6">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Moves when the pointer is over it, with the row's duration and curve.
 * Behind motion-safe:, so with reduced motion on it stands still.
 */
function Mover({ style }: { style: CSSProperties }) {
  return (
    <div className="group w-32 py-1">
      <div
        className="size-6 bg-ink transition motion-safe:group-hover:translate-x-24"
        style={style}
      />
    </div>
  );
}

function Box({ style }: { style: CSSProperties }) {
  return <div className="border border-ink" style={style} />;
}

export function StyleGuide() {
  return (
    <main className="px-4 py-8 desk:px-14">
      <h1 className="text-display">Foundations</h1>

      <Section title="Colour">
        <Table
          head={['', 'Token', 'Value', 'Use']}
          rows={Object.entries(tokens.color).map(([name, hex]) => [
            <Box
              key={name}
              style={{
                width: 'var(--spacing-control)',
                height: 'var(--spacing-control)',
                backgroundColor: `var(--color-${name})`,
              }}
            />,
            `bg-${name}`,
            hex,
            uses[`color.${name}`],
          ])}
        />
      </Section>

      <Section title="Type">
        <p className="text-body">
          {`font-sans: ${tokens.font.family.join(', ')}. Weights: ${Object.entries(
            tokens.font.weight,
          )
            .map(([name, weight]) => `font-${name} ${String(weight)}`)
            .join(', ')}.`}
        </p>
        <Table
          head={['Test line', 'Weight']}
          rows={Object.entries(tokens.font.weight).map(([name, weight]) => [
            <span
              key={name}
              className="text-reading"
              style={{ fontWeight: `var(--font-weight-${name})` }}
            >
              {glyphTestLine}
            </span>,
            `font-${name} ${String(weight)}`,
          ])}
        />
        <Table
          head={[
            'Sample',
            'Token',
            'Size',
            'Line height',
            'Weight',
            'Letter spacing',
            'Use',
          ]}
          rows={Object.entries(tokens.text).map(([name, style]) => [
            <span
              key={name}
              style={{
                fontSize: `var(--text-${name})`,
                lineHeight: `var(--text-${name}--line-height)`,
                letterSpacing: `var(--text-${name}--letter-spacing)`,
                fontWeight: `var(--text-${name}--font-weight)`,
              }}
            >
              Ciorbă de perișoare
            </span>,
            `text-${name}`,
            `${String(style.size)} px`,
            String(style.lineHeight),
            String(style.weight),
            `${String(style.letterSpacing)}em`,
            uses[`text.${name}`],
          ])}
        />
      </Section>

      <Section title="Spacing">
        <p className="text-body">
          {`Unit ${String(tokens.space.unit)} px: a class number is px ÷ ${String(tokens.space.unit)}, and any step is allowed. The design's steps:`}
        </p>
        <Table
          head={['', 'px', 'Class number']}
          rows={spacingSteps.map((px) => [
            <div
              key={px}
              className="h-2 bg-ink"
              style={{
                width: `calc(var(--spacing) * ${String(px / tokens.space.unit)})`,
              }}
            />,
            String(px),
            String(px / tokens.space.unit),
          ])}
        />
      </Section>

      <Section title="Sizes">
        <Table
          head={['', 'Token', 'Value', 'Use']}
          rows={Object.entries(tokens.size).map(([name, px]) => [
            <div
              key={name}
              className="h-2 bg-ink"
              style={{ width: `${String(px)}px` }}
            />,
            name,
            `${String(px)} px`,
            uses[`size.${name}`],
          ])}
        />
      </Section>

      <Section title="Radius">
        <Table
          head={['', 'Token', 'Value', 'Use']}
          rows={Object.entries(tokens.radius).map(([name, px]) => [
            <Box
              key={name}
              style={{
                width: 'var(--spacing-row)',
                height: 'var(--spacing-control)',
                borderRadius: `var(--radius-${name})`,
              }}
            />,
            `rounded-${name}`,
            `${String(px)} px`,
            uses[`radius.${name}`],
          ])}
        />
      </Section>

      <Section title="Breakpoint">
        <Table
          head={['Token', 'Prefix', 'Value', 'Use']}
          rows={Object.entries(tokens.breakpoint).map(([name, px]) => [
            name,
            `${name}:`,
            `${String(px)} px`,
            uses[`breakpoint.${name}`],
          ])}
        />
      </Section>

      <Section title="Motion">
        <p className="text-body">
          Point at a square to see its duration or curve. With reduced motion
          on, nothing moves and the loops stand still.
        </p>
        <Table
          head={['', 'Token', 'Value', 'Use']}
          rows={[
            ...Object.entries(tokens.motion.duration).map(([name, ms]) => [
              <Mover
                key={name}
                style={{
                  transitionDuration: `var(--transition-duration-${name})`,
                }}
              />,
              `duration-${name}`,
              `${String(ms)} ms`,
              uses[`motion.duration.${name}`],
            ]),
            ...Object.entries(tokens.motion.ease).map(([name, curve]) => [
              <Mover
                key={name}
                style={{
                  transitionDuration: 'var(--transition-duration-slow)',
                  transitionTimingFunction: `var(--ease-${name})`,
                }}
              />,
              `ease-${name}`,
              curve,
              uses[`motion.ease.${name}`],
            ]),
            [
              <div
                key="turn"
                className="size-6 border-2 border-ink animate-turn"
              />,
              'animate-turn',
              `${String(tokens.motion.loop.turn.duration)} ms, linear`,
              uses['motion.loop.turn'],
            ],
            [
              <div key="breathe" className="flex gap-2">
                {['stagger-0', 'stagger-1', 'stagger-2'].map((stagger) => (
                  <div
                    key={stagger}
                    className={`size-6 bg-ink animate-breathe ${stagger}`}
                  />
                ))}
              </div>,
              'animate-breathe stagger-*',
              `${String(tokens.motion.loop.breathe.duration)} ms, ${String(tokens.motion.stagger)} ms apart`,
              uses['motion.loop.breathe'],
            ],
            ...Object.entries(tokens.motion.hold).map(([name, ms]) => [
              '',
              `hold.${name}`,
              `${String(ms)} ms`,
              uses[`motion.hold.${name}`],
            ]),
          ]}
        />
        <ul className="flex list-disc flex-col gap-2 pl-6 text-body">
          {motionRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </Section>

      <Section title="Lines, focus and Tailwind's own classes">
        <Table
          head={['Classes', 'Value', 'Use']}
          rows={builtIns.map((row) => [row.classes, row.value, row.use])}
        />
      </Section>

      <Section title="Prefixes">
        <Table
          head={['Prefix', 'Use']}
          rows={prefixes.map((row) => [row.prefix, row.use])}
        />
      </Section>

      <Section title="Not allowed">
        <ul className="flex list-disc flex-col gap-2 pl-6 text-body">
          {banned.map((habit) => (
            <li key={habit}>{habit}</li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
