import type { ReactNode } from 'react';
import {
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs as AriaTabs,
} from 'react-aria-components';

/**
 * The row of names sits on a 1 px ink line. Each tab pulls itself 1 px down
 * with -mb-px, so the 3 px line under the chosen tab covers the row line
 * instead of sitting above it. The row scrolls sideways when the names do not
 * fit, as on a phone. It must not scroll up and down: overflow-x-auto alone
 * would also let the 1 px that each tab reaches below the row scroll. The pointer over a tab draws a grey line only while the
 * tab is not chosen, so a chosen tab keeps its ink line under the pointer.
 * The focus ring sits on the name inside the tab, because a rounded tab would
 * bend the ends of its 3 px line.
 */
const tabsClasses = {
  list: 'flex gap-7 border-b border-ink overflow-x-auto overflow-y-hidden',
  tab: 'group inline-flex shrink-0 items-center h-13 -mb-px border-b-3 border-transparent text-label uppercase text-grey whitespace-nowrap outline-none transition-colors hover:text-ink hover:border-off-text selected:text-ink selected:border-ink',
  name: 'rounded-focus outline-ink outline-offset-2 group-focus-visible:outline-2',
  panel:
    'pt-6 rounded-focus outline-ink outline-offset-2 focus-visible:outline-2',
};

export interface TabsProps {
  /** The name a screen reader speaks for the row of tabs, already translated. It is not shown. */
  label: string;
  /** Each tab's name, already translated, and what shows when it is chosen. */
  tabs: { id: string; text: string; content: ReactNode }[];
  /** The chosen tab, when the screen keeps it. Without it the first tab starts chosen. */
  selectedKey?: string;
  onSelectionChange?: (id: string) => void;
}

/** Sections inside one page, such as Settings, with a row of names to switch between them. */
export function Tabs({
  label,
  tabs,
  selectedKey,
  onSelectionChange,
}: TabsProps) {
  return (
    <AriaTabs
      selectedKey={selectedKey}
      onSelectionChange={(key) => onSelectionChange?.(String(key))}
    >
      <TabList aria-label={label} className={tabsClasses.list}>
        {tabs.map((tab) => (
          <Tab key={tab.id} id={tab.id} className={tabsClasses.tab}>
            <span className={tabsClasses.name}>{tab.text}</span>
          </Tab>
        ))}
      </TabList>
      <TabPanels>
        {tabs.map((tab) => (
          <TabPanel key={tab.id} id={tab.id} className={tabsClasses.panel}>
            {tab.content}
          </TabPanel>
        ))}
      </TabPanels>
    </AriaTabs>
  );
}
