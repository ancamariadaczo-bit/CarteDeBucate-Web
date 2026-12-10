import {
  ToggleButton,
  ToggleButtonGroup,
  type Key,
} from 'react-aria-components';

/** The pill around the segments. When not available its edge turns grey. */
const groupClasses =
  'inline-flex p-0.75 rounded-pill border border-ink disabled:border-line';

/**
 * The chosen fill is written after pointer over and pressed and wins over them,
 * so the chosen segment stays ink under the pointer. A chosen segment that cannot be changed
 * keeps its fill shape in the grey of things that are not available, with the
 * text still paper, as the design page asks of every choice filled when on.
 */
const segmentClasses =
  'inline-flex items-center h-segment px-4.5 rounded-pill whitespace-nowrap text-small font-medium text-ink bg-transparent transition-colors outline-ink outline-offset-2 focus-visible:outline-2 hover:bg-paper-hover pressed:bg-paper-pressed selected:bg-ink selected:text-paper disabled:text-off-text selected:disabled:bg-off-text selected:disabled:text-paper';

export interface ToggleGroupItem {
  id: string;
  /** The words on the segment, already translated. */
  text: string;
}

export interface ToggleGroupProps {
  /** The name a screen reader speaks for the whole choice; it is not shown. */
  label: string;
  items: ToggleGroupItem[];
  /** The id of the chosen item. One item is always chosen. */
  selectedKey: string;
  onSelectionChange: (id: string) => void;
  isDisabled?: boolean;
}

/**
 * A two-way choice, such as the language. Pressing the chosen segment again
 * keeps it chosen, so the choice is never empty, and React Aria then reports
 * the same id again, which is not a change and is not passed on.
 */
export function ToggleGroup({
  label,
  items,
  selectedKey,
  onSelectionChange,
  isDisabled,
}: ToggleGroupProps) {
  const reportChosen = (keys: Set<Key>) => {
    const [id] = keys;
    if (id !== undefined && id !== selectedKey) onSelectionChange(String(id));
  };

  return (
    <ToggleButtonGroup
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[selectedKey]}
      onSelectionChange={reportChosen}
      isDisabled={isDisabled}
      className={groupClasses}
    >
      {items.map((item) => (
        <ToggleButton key={item.id} id={item.id} className={segmentClasses}>
          {item.text}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
