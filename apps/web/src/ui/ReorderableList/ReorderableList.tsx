import { useRef, type ReactNode } from 'react';
import {
  Button as AriaButton,
  DropIndicator,
  GridList,
  GridListItem,
  useDragAndDrop,
  type DropPosition,
  type DropTarget,
  type Key,
} from 'react-aria-components';
import { Icon } from '../Icon/Icon';

/**
 * Rows sit 10 apart. The drop line lives in an element of no height between
 * two rows, and its negative margins take back the two gaps the list adds
 * around it, so rows do not move while one is carried. The line starts where
 * the field starts, past the 44 grip and the 6 gap, with a dot at each end.
 */
const reorderableListClasses = {
  list: 'flex flex-col gap-2.5',
  row: 'flex items-center gap-1.5 rounded-field outline-ink outline-offset-2 focus-visible:outline-2',
  grip: 'flex shrink-0 items-center justify-center size-target rounded-full text-ink transition-colors outline-ink outline-offset-2 hover:bg-paper-hover pressed:bg-paper-pressed focus-visible:outline-2',
  gripCarried:
    'flex shrink-0 items-center justify-center size-target rounded-full text-off-text outline-ink outline-offset-2 focus-visible:outline-2',
  item: 'relative flex-1 min-w-0',
  itemCarried: 'opacity-0',
  oldPlace: 'absolute inset-0 rounded-field bg-tint',
  dropIndicator: '-my-1.25 h-0 outline-none',
  dropLine: 'relative -top-1 flex items-center h-2 pl-12.5',
  dropDot: 'size-2 shrink-0 rounded-full bg-ink',
  dropStroke: 'flex-1 h-0.5 bg-ink',
  carriedRow: 'flex items-center gap-1.5 bg-paper',
  carriedGrip:
    'flex shrink-0 items-center justify-center size-target rounded-full bg-paper-pressed text-ink',
  carriedField:
    'flex-1 min-w-0 flex items-center h-field px-3.25 rounded-field border-2 border-ink bg-paper text-field text-ink',
  carriedText: 'truncate',
};

/** Carries the row's id with a drag, so the carried row can find its width. */
const rowIdType = 'application/x-reorderable-row-id';

export interface ReorderableItem {
  id: string;
  /**
   * The row's words as plain text, already translated. React Aria speaks the
   * grip as "Glisați" or "Drag" followed by these words, announces the
   * places a row can land with them, and shows them in the carried row.
   */
  text: string;
}

export interface ReorderableListProps<T extends ReorderableItem> {
  /** The spoken name of the list, already translated. */
  label: string;
  items: T[];
  /** Draws the screen's own part of a row, such as a field, beside the grip. */
  renderItem: (item: T) => ReactNode;
  /** Called with every id in the new order once a row has landed. */
  onReorder: (ids: string[]) => void;
}

/**
 * Puts the moved rows before or after the row they landed by. React Aria
 * offers only places between rows here, never a place on a row.
 */
function newOrder(
  ids: string[],
  moved: Set<Key>,
  target: Key,
  position: DropPosition,
) {
  const staying = ids.filter((id) => !moved.has(id));
  const index =
    staying.indexOf(String(target)) + (position === 'after' ? 1 : 0);
  return [
    ...staying.slice(0, index),
    ...ids.filter((id) => moved.has(id)),
    ...staying.slice(index),
  ];
}

function DropLine({ target }: { target: DropTarget }) {
  return (
    <DropIndicator
      target={target}
      className={reorderableListClasses.dropIndicator}
    >
      {({ isDropTarget }) =>
        isDropTarget && (
          <div className={reorderableListClasses.dropLine} aria-hidden="true">
            <span className={reorderableListClasses.dropDot} />
            <span className={reorderableListClasses.dropStroke} />
            <span className={reorderableListClasses.dropDot} />
          </div>
        )
      }
    </DropIndicator>
  );
}

/**
 * The row under the pointer while it is carried. The browser takes a picture
 * of it when the drag starts, so it is drawn on its own, with the row's words
 * in the field's look. It takes the width of the row it was lifted from,
 * measured at that moment, so a width written inline is the only way to
 * match it; no design value is written here.
 */
function CarriedRow({ text, width }: { text: string; width?: number }) {
  return (
    <div className={reorderableListClasses.carriedRow} style={{ width }}>
      <span className={reorderableListClasses.carriedGrip}>
        <Icon name="grip" size={20} />
      </span>
      <span className={reorderableListClasses.carriedField}>
        <span className={reorderableListClasses.carriedText}>{text}</span>
      </span>
    </div>
  );
}

/**
 * A list whose rows can be put in another order, by dragging a row's grip or
 * with the keyboard: Tab to the grip, Enter to pick the row up, the arrow keys
 * to choose its place, and Enter to put it down or Escape to give up. Only the
 * grip starts a drag, so a field in the row stays usable. While a row is
 * carried, its own content stays in place under the grey block, so a field
 * keeps what was typed in it. The list does not
 * change its order itself: the screen passes the new order back in items.
 */
export function ReorderableList<T extends ReorderableItem>({
  label,
  items,
  renderItem,
  onReorder,
}: ReorderableListProps<T>) {
  const ids = items.map((item) => item.id);
  const textOf = new Map(items.map((item) => [item.id, item.text]));
  const listRef = useRef<HTMLDivElement>(null);

  function widthOfRow(id: string | undefined) {
    const row = [
      ...(listRef.current?.querySelectorAll('[role="row"]') ?? []),
    ].find((element) => element.getAttribute('data-key') === id);
    return row?.getBoundingClientRect().width;
  }

  const { dragAndDropHooks } = useDragAndDrop<T>({
    pointerDragSource: 'handle',
    getItems: (keys) =>
      [...keys].map((key) => ({
        'text/plain': textOf.get(String(key)) ?? '',
        [rowIdType]: String(key),
      })),
    renderDragPreview: (dragged) => (
      <CarriedRow
        text={dragged[0]?.['text/plain'] ?? ''}
        width={widthOfRow(dragged[0]?.[rowIdType])}
      />
    ),
    renderDropIndicator: (target) => <DropLine target={target} />,
    onReorder: ({ keys, target }) => {
      onReorder(newOrder(ids, keys, target.key, target.dropPosition));
    },
  });

  return (
    <GridList
      ref={listRef}
      aria-label={label}
      dragAndDropHooks={dragAndDropHooks}
      keyboardNavigationBehavior="tab"
      className={reorderableListClasses.list}
    >
      {items.map((item) => (
        <GridListItem
          key={item.id}
          id={item.id}
          textValue={item.text}
          focusMode="child"
          allowsArrowNavigation
          className={reorderableListClasses.row}
        >
          {({ isDragging }) => (
            <>
              <AriaButton
                slot="drag"
                className={
                  isDragging
                    ? reorderableListClasses.gripCarried
                    : reorderableListClasses.grip
                }
              >
                <Icon name="grip" size={20} />
              </AriaButton>
              <div className={reorderableListClasses.item}>
                <div
                  className={
                    isDragging ? reorderableListClasses.itemCarried : undefined
                  }
                  inert={isDragging}
                >
                  {renderItem(item)}
                </div>
                {isDragging && (
                  <span
                    className={reorderableListClasses.oldPlace}
                    aria-hidden="true"
                  />
                )}
              </div>
            </>
          )}
        </GridListItem>
      ))}
    </GridList>
  );
}
