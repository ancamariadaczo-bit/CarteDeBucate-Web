import {
  Button as AriaButton,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
} from 'react-aria-components';
import { Icon } from '../Icon/Icon';

/**
 * The trigger looks like the outline Button in every state. The popover and
 * its items are the list that Menu and ComboBox reuse. An item under the
 * pointer or reached with the arrow keys is filled with paper-hover, never
 * with tint, because tint marks the chosen item.
 */
const selectClasses = {
  field: 'flex flex-col items-start gap-1.5',
  label: 'text-small font-medium text-ink',
  labelDisabled: 'text-small font-medium text-off-text',
  trigger:
    'inline-flex items-center gap-2 h-target pl-4.5 pr-3.5 rounded-pill border border-ink bg-paper text-label uppercase text-ink whitespace-nowrap transition-colors outline-ink outline-offset-2 hover:bg-paper-hover pressed:bg-paper-pressed focus-visible:outline-2 disabled:border-line disabled:text-off-text',
};

/**
 * The list is shared by Select, Menu and ComboBox, so its classes stay in one
 * place. The popover fades in while it rises 8 px, and fades out faster.
 */
export const listClasses = {
  popover:
    'p-1.5 rounded-message border border-ink bg-paper transition duration-base ease-enter entering:opacity-0 motion-safe:entering:translate-y-2 exiting:opacity-0 exiting:duration-fast exiting:ease-leave',
  list: 'outline-none',
  item: 'flex items-center justify-between gap-3 min-h-target px-3.5 rounded-item text-message text-ink outline-none transition-colors hover:bg-paper-hover focus:bg-paper-hover selected:bg-tint selected:font-medium',
};

export interface SelectItem {
  id: string;
  /** The words shown for the item, already translated. */
  text: string;
}

export interface SelectProps {
  /** The name of the choice, already translated, for example "Stare". */
  label: string;
  /** Screen readers still hear the label, but it is not shown. */
  isLabelHidden?: boolean;
  items: SelectItem[];
  /** The id of the chosen item. One item is always chosen. */
  value: string;
  onChange?: (id: string) => void;
  isDisabled?: boolean;
}

/**
 * A pill that shows the chosen item and opens a list of the others, such as
 * the status of a recipe.
 */
export function Select({
  label,
  isLabelHidden = false,
  items,
  value,
  onChange,
  isDisabled,
}: SelectProps) {
  return (
    <AriaSelect
      aria-label={isLabelHidden ? label : undefined}
      value={value}
      onChange={(id) => {
        if (id !== null) onChange?.(String(id));
      }}
      isDisabled={isDisabled}
      className={selectClasses.field}
    >
      {!isLabelHidden && (
        <Label
          className={
            isDisabled ? selectClasses.labelDisabled : selectClasses.label
          }
        >
          {label}
        </Label>
      )}
      <AriaButton className={selectClasses.trigger}>
        <SelectValue />
        <Icon name="chevron-down" size={16} />
      </AriaButton>
      <Popover
        offset={2}
        placement="bottom start"
        className={listClasses.popover}
      >
        <ListBox items={items} className={listClasses.list}>
          {(item) => (
            <ListBoxItem textValue={item.text} className={listClasses.item}>
              {({ isSelected }) => (
                <>
                  {item.text}
                  {isSelected && <Icon name="check" size={18} />}
                </>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
}
