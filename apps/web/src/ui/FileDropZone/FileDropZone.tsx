import {
  DropZone,
  FileTrigger,
  isFileDropItem,
  type DropItem,
  type FileDropItem,
} from 'react-aria-components';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';

/**
 * The edge grows from 1 to 2 px while a file is held over the zone or a
 * mistake shows. The content is centred and the box keeps its minimum height,
 * so nothing inside moves. React Aria puts a hidden button inside the zone for
 * dropping and pasting with the keyboard, so keyboard focus shows the common
 * ring on the whole zone. The design page draws no zone that is not available,
 * so its edge turns grey like a field's that is not available, and the button
 * shows its own look.
 */
const fileDropZoneClasses = {
  zone: 'flex flex-col items-center justify-center gap-3 min-h-49 p-6 rounded-message bg-paper text-center text-ink transition-colors outline-ink outline-offset-2 focus-visible:outline-2 drop-target:border-2 drop-target:border-solid drop-target:border-ink drop-target:bg-tint',
  waitingEdge: 'border border-dashed border-ink disabled:border-line',
  mistakeEdge: 'border-2 border-solid border-red',
  sentence: 'text-body font-medium',
  hint: 'text-small text-grey',
  mistake: 'text-small text-red',
};

export interface FileDropZoneProps {
  /** The sentence in the middle, already translated, for example "Trage fotografia aici". */
  label: string;
  /** A line under the sentence, for example the types and the largest size. */
  hint: string;
  /** The text on the button that opens the file picker, for example "Alege o fotografie". */
  buttonLabel: string;
  /** The sentence while a file is held over the zone, for example "Lasă aici". */
  dropLabel: string;
  /** Takes the place of the hint and turns the edge red while set. */
  errorMessage?: string;
  /**
   * The types the screen takes, either exact, such as image/jpeg, or a whole
   * family, such as image/*. A dropped file of another type is refused, and
   * the picker offers only these. The screen still checks what it receives,
   * and so does the backend.
   */
  acceptedFileTypes: readonly string[];
  allowsMultiple?: boolean;
  /** Called with the dropped or chosen files; at most one without allowsMultiple. */
  onSelect: (files: File[]) => void;
  isDisabled?: boolean;
}

function isFamily(accepted: string) {
  return accepted.endsWith('/*');
}

/**
 * While a file is held over the zone, the browser lets React Aria ask only
 * whether one exact type is there, never list them. So a zone that takes a
 * family such as image/* lights up for any file, and the type is checked
 * when the file is dropped.
 */
function matchesType(accepted: string, type: string) {
  return isFamily(accepted)
    ? type.startsWith(accepted.slice(0, -1))
    : type === accepted;
}

/**
 * A place to drop a file, with a button to choose one, because a phone
 * cannot drag.
 */
export function FileDropZone({
  label,
  hint,
  buttonLabel,
  dropLabel,
  errorMessage,
  acceptedFileTypes,
  allowsMultiple = false,
  onSelect,
  isDisabled,
}: FileDropZoneProps) {
  const hasMistake = errorMessage !== undefined;

  function isAccepted(item: DropItem): item is FileDropItem {
    return (
      isFileDropItem(item) &&
      acceptedFileTypes.some((accepted) => matchesType(accepted, item.type))
    );
  }

  function receiveDrop(items: DropItem[]) {
    const accepted = items.filter(isAccepted);
    const kept = allowsMultiple ? accepted : accepted.slice(0, 1);
    if (kept.length === 0) {
      return;
    }
    void Promise.all(kept.map((item) => item.getFile())).then(onSelect);
  }

  return (
    <DropZone
      isDisabled={isDisabled}
      getDropOperation={(types) =>
        acceptedFileTypes.some(
          (accepted) => isFamily(accepted) || types.has(accepted),
        )
          ? 'copy'
          : 'cancel'
      }
      aria-label={label}
      onDrop={(event) => {
        receiveDrop(event.items);
      }}
      className={[
        fileDropZoneClasses.zone,
        hasMistake
          ? fileDropZoneClasses.mistakeEdge
          : fileDropZoneClasses.waitingEdge,
      ].join(' ')}
    >
      {({ isDropTarget }) => (
        <>
          <Icon name="upload" size={28} />
          <p className={fileDropZoneClasses.sentence}>
            {isDropTarget ? dropLabel : label}
          </p>
          {!isDropTarget && (
            <>
              {hasMistake ? (
                <p role="alert" className={fileDropZoneClasses.mistake}>
                  {errorMessage}
                </p>
              ) : (
                <p className={fileDropZoneClasses.hint}>{hint}</p>
              )}
              <FileTrigger
                acceptedFileTypes={acceptedFileTypes}
                allowsMultiple={allowsMultiple}
                onSelect={(files) => {
                  if (files !== null && files.length > 0) {
                    onSelect(Array.from(files));
                  }
                }}
              >
                <Button isDisabled={isDisabled}>{buttonLabel}</Button>
              </FileTrigger>
            </>
          )}
        </>
      )}
    </DropZone>
  );
}
