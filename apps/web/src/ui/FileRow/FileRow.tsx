import { Label, ProgressBar } from 'react-aria-components';
import { Icon } from '../Icon/Icon';
import { IconButton } from '../IconButton/IconButton';

const fileRowClasses = {
  row: 'flex items-center gap-3.5 h-16 border-b border-line text-ink',
  icon: 'flex shrink-0',
  middle: 'flex flex-1 items-center gap-3.5 min-w-0',
  column: 'flex flex-1 flex-col gap-1.5 min-w-0',
  name: 'text-message font-medium truncate',
  bar: 'block h-1 rounded-bar bg-line overflow-hidden',
  barDone: 'block h-full bg-ink',
  /**
   * The percentage keeps one width from 0 % to 100 %, so the bars of a list
   * of files line up and do not change length while the number grows.
   */
  percentage: 'w-11 shrink-0 text-right text-small text-grey tabular-nums',
  doneText: 'text-small text-grey truncate',
  remove: 'flex shrink-0',
};

/**
 * A row shows a file either while it is sent or once it is sent, never both,
 * so the two props exclude each other.
 */
type FileRowState =
  | {
      /** How much is sent, from 0 to 100. */
      progress: number;
      doneText?: never;
    }
  | {
      /** The size and the word for sent, already translated, for example "2,4 MB · trimis". */
      doneText: string;
      progress?: never;
    };

export type FileRowProps = FileRowState & {
  /** The file's name, shown on one line and cut with an ellipsis when too long. */
  name: string;
  /** What a screen reader says for the close button, for example "Oprește trimiterea". */
  removeLabel: string;
  /** Stops sending the file, or removes it once sent. */
  onRemove: () => void;
};

/**
 * One file being sent, or already sent, in a list of files. While it is sent
 * the row is a progress bar named after the file, so a screen reader reads the
 * name and the percentage together.
 */
export function FileRow({
  name,
  progress,
  doneText,
  removeLabel,
  onRemove,
}: FileRowProps) {
  return (
    <div className={fileRowClasses.row}>
      <span className={fileRowClasses.icon}>
        <Icon name="file" size={22} />
      </span>
      {doneText === undefined ? (
        <ProgressBar value={progress} className={fileRowClasses.middle}>
          {({ percentage = 0, valueText }) => (
            <>
              <span className={fileRowClasses.column}>
                <Label elementType="span" className={fileRowClasses.name}>
                  {name}
                </Label>
                <span className={fileRowClasses.bar}>
                  <span
                    className={fileRowClasses.barDone}
                    style={{ width: `${String(percentage)}%` }}
                  />
                </span>
              </span>
              <span className={fileRowClasses.percentage}>{valueText}</span>
            </>
          )}
        </ProgressBar>
      ) : (
        <span className={fileRowClasses.column}>
          <span className={fileRowClasses.name}>{name}</span>
          <span className={fileRowClasses.doneText}>{doneText}</span>
        </span>
      )}
      <span className={fileRowClasses.remove}>
        <IconButton icon="close" label={removeLabel} onPress={onRemove} />
      </span>
    </div>
  );
}
