// The words around the values: what each token is for, and the rules for
// using the classes. The reference and the Storybook style guide both read
// this file, so they say the same thing.

export const uses: Record<string, string> = {
  'color.ink': 'Text, lines, outline buttons, filled and selected controls',
  'color.ink-hover': 'Pointer over a filled control',
  'color.ink-pressed': 'Filled control while pressed',
  'color.grey': 'Secondary text, labels',
  'color.line': 'Dividers between rows',
  'color.paper': 'Every background; text on a filled control',
  'color.paper-hover': 'Pointer over an outline or icon button, chip, switch',
  'color.paper-pressed': 'Outline or icon button while pressed',
  'color.tint': 'Running timer fill, pointer over a tick, chosen menu item',
  'color.red': 'Errors and deleting only',
  'color.red-hover': 'Pointer over a dangerous button',
  'color.red-pressed': 'Dangerous button while pressed',
  'color.off': 'Background when not available',
  'color.off-text': 'Text when not available, placeholders',

  'text.display': 'Recipe title, page title',
  'text.title': 'Chapter and section names',
  'text.heading': 'List headers, dialog titles',
  'text.reading': 'Cooking mode steps',
  'text.body': 'Lists, recipe text; names add font-medium',
  'text.step': 'Method steps on the recipe page',
  'text.row-title': 'Recipe name in a list row, up to two lines',
  'text.tile-title': 'Recipe name under a drawing tile',
  'text.field': 'Text typed into fields',
  'text.button': 'Buttons on desktop',
  'text.button-large': 'Main button on a phone',
  'text.button-cook': 'Buttons in cooking mode',
  'text.message':
    'Saved and problem messages, menu items (the chosen item adds font-medium)',
  'text.small': 'Source, counts (grey)',
  'text.label': 'Section labels, status words, filter chips; add uppercase',
  'text.step-number': 'Numeral beside a step',
  'text.timer': 'Large cooking timer; add tabular-nums',

  'size.control':
    'Button and search on desktop; icon button 46 across; pill around a two-way choice',
  'size.control-phone': 'Main button on a phone, and the icon button beside it',
  'size.control-cook': 'Buttons in cooking mode',
  'size.target': 'Smallest press target; filter chip height',
  'size.field': 'Text field',
  'size.segment': 'One side of a two-way choice (3 px inside the 46 pill)',
  'size.message': 'Saved message (ink, paper text)',
  'size.message-link': 'Link button inside a message',
  'size.timer': 'Cooking timer',
  'size.timer-pause': 'Pause button inside the timer',
  'size.switch-w': 'Switch width',
  'size.switch-h': 'Switch height',
  'size.knob': 'Switch knob',
  'size.tick': 'Tick box',
  'size.row': 'Recipe row in a list',
  'size.row-photo': 'Round photo in a row',
  'size.row-drawing-w': 'Drawing in a row, width',
  'size.row-drawing-h': 'Drawing in a row, height',
  'size.top-bar': 'Top bar on desktop',

  'radius.pill': 'Buttons, chips, search, switch',
  'radius.dialog': 'Delete question and other dialogs',
  'radius.message': 'Saved and problem messages, menus',
  'radius.field': 'Text fields',
  'radius.item': 'Item inside a menu',
  'radius.focus': 'Focus ring around a plain button',
  'radius.bar': 'Step progress bar',

  'breakpoint.desk': 'Desktop layout from this width up',
};

/** The spacing steps the design uses, in px. Any other step of the unit is allowed too. */
export const spacingSteps = [4, 8, 12, 16, 24, 32, 44, 56];

/** Tailwind's own classes that survive the wiped theme and that the design uses. */
export const builtIns = [
  {
    classes: 'rounded-full',
    value: '50%',
    use: 'Icon buttons, round photo in a row, switch knob',
  },
  {
    classes: 'border border-ink',
    value: '1 px #111111',
    use: 'Structure line: top bar, section tops, control edges',
  },
  { classes: 'border-b border-line', value: '1 px #DEDEDE', use: 'Row line' },
  {
    classes: 'border-2 border-ink',
    value: '2 px #111111',
    use: 'Field in use',
  },
  {
    classes: 'border-2 border-red',
    value: '2 px #B3261E',
    use: 'Field with a mistake',
  },
  {
    classes: 'focus-visible:outline-2 outline-offset-2 outline-ink',
    value: '2 px #111111, 2 px gap of paper',
    use: 'Focus ring',
  },
  {
    classes: 'h-1 gap-1.5 rounded-bar',
    value: '4 high, 6 apart',
    use: 'Step progress bar',
  },
  { classes: 'uppercase', value: 'capitals', use: 'With text-label' },
  {
    classes: 'tabular-nums',
    value: 'even-width digits',
    use: 'With text-timer',
  },
];

/** The state and width prefixes. */
export const prefixes = [
  { prefix: 'hover:', use: 'Pointer over' },
  { prefix: 'pressed:', use: 'While pressed' },
  { prefix: 'focus-visible:', use: 'Keyboard focus (the focus ring)' },
  { prefix: 'focus:', use: 'Any focus' },
  { prefix: 'disabled:', use: 'Not available' },
  { prefix: 'selected:', use: 'Chosen item, chip or segment' },
  { prefix: 'desk:', use: 'Desktop, from the desk breakpoint up' },
];

/** Habits the theme does not allow. */
export const banned = [
  'Bracket values such as p-[13px], bg-[#123456] or @min-[400px]:. A missing value is a question for a person.',
  "Tailwind's default names such as bg-blue-500, text-xl, rounded-lg, font-bold or md:. They do not exist here.",
  'Shadows (shadow-md and the like). The design has no shadows and no cards.',
  'hovered: and focused:. The prefixes are hover: and focus:.',
  'Colours, sizes or spacing written in a style attribute. Use a class, or a CSS variable from the theme in the rare inline case.',
];
