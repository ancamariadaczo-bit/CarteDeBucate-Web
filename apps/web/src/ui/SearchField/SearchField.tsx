import {
  Button as AriaButton,
  Input,
  Label,
  SearchField as AriaSearchField,
} from 'react-aria-components';
import { Icon } from '../Icon/Icon';

/**
 * The edge grows from 1 to 2 px in use, so the padding shrinks by the same
 * pixel and the text does not move. The clear button's press area is 44, the
 * smallest press target, and holds the 36 circle the design draws.
 */
const searchFieldClasses = {
  field: 'flex flex-col gap-1.5',
  label: 'text-small font-medium text-ink',
  box: 'flex items-center h-control pl-4.5 pr-0.5 gap-2.5 rounded-pill border border-ink bg-paper text-ink transition-colors focus-within:border-2 focus-within:pl-4.25 focus-within:pr-0.25',
  input:
    'flex-1 min-w-0 h-full text-field text-ink placeholder:text-off-text outline-none',
  clear:
    'group flex items-center justify-center size-target shrink-0 text-ink outline-none',
  circle:
    'flex items-center justify-center size-9 rounded-full transition-colors group-hover:bg-paper-hover',
  reserved: 'size-target shrink-0',
};

export interface SearchFieldProps {
  /** The name of the field, already translated. Shown above the box unless isLabelHidden. */
  label: string;
  /** The top bar shows no label; it is then only spoken. */
  isLabelHidden?: boolean;
  /** Spoken name of the clear button, for example "Șterge căutarea". */
  clearLabel: string;
  value?: string;
  onChange?: (value: string) => void;
  /** Called with the text when Enter is pressed. */
  onSubmit?: (value: string) => void;
  placeholder?: string;
}

/**
 * A search box. The clear button shows only once something is typed; while
 * the box is empty its place stays reserved, so the text never moves. Escape
 * empties the field too.
 */
export function SearchField({
  label,
  isLabelHidden,
  clearLabel,
  value,
  onChange,
  onSubmit,
  placeholder,
}: SearchFieldProps) {
  return (
    <AriaSearchField
      aria-label={isLabelHidden ? label : undefined}
      value={value}
      onChange={onChange}
      onSubmit={onSubmit}
      className={searchFieldClasses.field}
    >
      {({ isEmpty }) => (
        <>
          {!isLabelHidden && (
            <Label className={searchFieldClasses.label}>{label}</Label>
          )}
          <div className={searchFieldClasses.box}>
            <Icon name="search" size={18} />
            <Input
              placeholder={placeholder}
              className={searchFieldClasses.input}
            />
            {isEmpty ? (
              <span className={searchFieldClasses.reserved} />
            ) : (
              <AriaButton
                aria-label={clearLabel}
                className={searchFieldClasses.clear}
              >
                <span className={searchFieldClasses.circle}>
                  <Icon name="close" size={18} />
                </span>
              </AriaButton>
            )}
          </div>
        </>
      )}
    </AriaSearchField>
  );
}
