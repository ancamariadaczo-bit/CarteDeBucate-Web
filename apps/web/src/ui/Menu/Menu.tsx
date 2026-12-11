import type { ReactElement } from 'react';
import {
  Menu as AriaMenu,
  MenuItem,
  MenuTrigger,
  Popover,
} from 'react-aria-components';
import { listClasses } from '../Select/Select';

/**
 * The popover and items are Select's list, without the check, because a menu
 * runs an action and never keeps a choice. An item that is not available
 * turns grey and gets no fill under the pointer, since React Aria does not
 * mark it as hovered.
 */
const menuClasses = {
  item: [listClasses.item, 'disabled:text-off-text'].join(' '),
};

export interface MenuItemData {
  id: string;
  /** The words shown for the item, already translated. */
  text: string;
  isDisabled?: boolean;
}

export interface MenuProps {
  /**
   * The Button or IconButton that opens the menu. Screen readers hear its
   * name as the name of the menu.
   */
  trigger: ReactElement;
  items: MenuItemData[];
  /** Called with the id of the item pressed; the menu then closes. */
  onAction: (id: string) => void;
}

/**
 * A list of actions that opens under a button, such as the account menu or
 * the more button on a recipe.
 */
export function Menu({ trigger, items, onAction }: MenuProps) {
  return (
    <MenuTrigger>
      {trigger}
      <Popover
        offset={2}
        placement="bottom start"
        className={listClasses.popover}
      >
        <AriaMenu
          items={items}
          onAction={(id) => {
            onAction(String(id));
          }}
          className={listClasses.list}
        >
          {(item) => (
            <MenuItem
              textValue={item.text}
              isDisabled={item.isDisabled}
              className={menuClasses.item}
            >
              {item.text}
            </MenuItem>
          )}
        </AriaMenu>
      </Popover>
    </MenuTrigger>
  );
}
