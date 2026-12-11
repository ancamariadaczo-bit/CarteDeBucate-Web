import { useContext } from 'react';
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  ComboBoxStateContext,
  FieldError,
  Group,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Text as AriaText,
  useFilter,
} from 'react-aria-components';
import { Icon } from '../Icon/Icon';
import { listClasses } from '../Select/Select';

/**
 * The box looks like a TextField. Its edge grows from 1 to 2 px in use and in
 * a mistake, so the padding shrinks by the same pixel and the text does not
 * move. The chevron button's press area is 44, the smallest press target.
 */
const comboBoxClasses = {
  field: 'flex flex-col gap-1.5',
  label: 'text-small font-medium text-ink',
  labelDisabled: 'text-small font-medium text-off-text',
  box: 'flex items-center h-field pl-3.5 pr-0.5 rounded-field border border-ink bg-paper transition-colors focus-within:border-2 focus-within:pl-3.25 focus-within:pr-0.25 invalid:border-2 invalid:border-red invalid:pl-3.25 invalid:pr-0.25 disabled:bg-off disabled:border-line',
  input:
    'flex-1 min-w-0 h-full text-field text-ink placeholder:text-off-text outline-none disabled:text-off-text',
  chevron:
    'flex items-center justify-center size-target shrink-0 rounded-full text-ink transition-colors hover:bg-paper-hover outline-none disabled:text-off-text',
  description: 'text-small text-grey',
  error: 'text-small text-red',
  popover: `${listClasses.popover} w-(--trigger-width)`,
  empty: 'flex items-center min-h-target px-3.5 text-message text-grey',
  match: 'font-medium',
};

export interface ComboBoxItem {
  id: string;
  /** The words shown for the item, already translated. */
  text: string;
}

export interface ComboBoxProps {
  /** The name shown above the box, already translated. */
  label: string;
  items: ComboBoxItem[];
  /** The line the list shows when no item matches what was typed, already translated. */
  emptyText: string;
  /** Shown under the box and marks the field as a mistake while set. */
  errorMessage?: string;
  /** Help text under the box. It gives way to a mistake while one shows. */
  description?: string;
  /** The id of the chosen item, or null while none is chosen. */
  value?: string | null;
  onChange?: (id: string | null) => void;
  /** The text in the box. Leave it out and the box keeps its own text. */
  inputValue?: string;
  onInputChange?: (value: string) => void;
  placeholder?: string;
  isDisabled?: boolean;
}

/**
 * A text box that suggests items as the person types, such as an ingredient.
 * The list shows the items that contain the typed letters, ignoring case and
 * accents, so "incerc" finds "Încercată". The chevron opens the whole list.
 */
export function ComboBox({
  label,
  items,
  emptyText,
  errorMessage,
  description,
  value,
  onChange,
  inputValue,
  onInputChange,
  placeholder,
  isDisabled,
}: ComboBoxProps) {
  const { contains } = useFilter({ sensitivity: 'base' });

  return (
    <AriaComboBox
      defaultItems={items}
      defaultFilter={contains}
      allowsEmptyCollection
      value={value}
      onChange={(id) => {
        onChange?.(id === null ? null : String(id));
      }}
      inputValue={inputValue}
      onInputChange={onInputChange}
      isDisabled={isDisabled}
      isInvalid={errorMessage === undefined ? undefined : true}
      className={comboBoxClasses.field}
    >
      {({ isInvalid }) => (
        <>
          <Label
            className={
              isDisabled ? comboBoxClasses.labelDisabled : comboBoxClasses.label
            }
          >
            {label}
          </Label>
          <Group className={comboBoxClasses.box}>
            <Input
              placeholder={placeholder}
              className={comboBoxClasses.input}
            />
            <AriaButton className={comboBoxClasses.chevron}>
              <Icon name="chevron-down" size={18} />
            </AriaButton>
          </Group>
          {description && !isInvalid && (
            <AriaText
              slot="description"
              className={comboBoxClasses.description}
            >
              {description}
            </AriaText>
          )}
          <FieldError className={comboBoxClasses.error}>
            {errorMessage}
          </FieldError>
          <Popover offset={6} className={comboBoxClasses.popover}>
            <ListBox<ComboBoxItem>
              className={listClasses.list}
              renderEmptyState={() => (
                <p className={comboBoxClasses.empty}>{emptyText}</p>
              )}
            >
              {(item) => (
                <ListBoxItem textValue={item.text} className={listClasses.item}>
                  {({ isSelected }) => (
                    <>
                      <MatchedText text={item.text} contains={contains} />
                      {isSelected && <Icon name="check" size={18} />}
                    </>
                  )}
                </ListBoxItem>
              )}
            </ListBox>
          </Popover>
        </>
      )}
    </AriaComboBox>
  );
}

interface MatchedTextProps {
  text: string;
  contains: (string: string, substring: string) => boolean;
}

/**
 * Writes the letters that match what was typed in medium weight. It uses the
 * same comparison as the filter, so "incerc" marks "Încerc" in "Încercată".
 * When the box only shows the chosen item, as after opening the whole list
 * with the chevron, nothing is marked, because nothing was typed.
 */
function MatchedText({ text, contains }: MatchedTextProps) {
  const state = useContext(ComboBoxStateContext);
  const typed = state?.inputValue ?? '';
  const chosenText = state?.selectedItems[0]?.textValue;
  if (typed === '' || typed === chosenText) return text;

  for (let start = 0; start + typed.length <= text.length; start++) {
    const end = start + typed.length;
    if (contains(text.slice(start, end), typed)) {
      return (
        <span>
          {text.slice(0, start)}
          <span className={comboBoxClasses.match}>
            {text.slice(start, end)}
          </span>
          {text.slice(end)}
        </span>
      );
    }
  }
  return text;
}
