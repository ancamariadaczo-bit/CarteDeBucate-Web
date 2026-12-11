/**
 * The words around the values: what each token is for, and the rules for
 * using the classes. The reference and the Storybook style guide both read
 * this file, so they say the same thing.
 */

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

  'motion.duration.fast':
    'Default; state changes; leaving after base; the reduced-motion fade',
  'motion.duration.base': 'Appearing',
  'motion.duration.slow': 'Larger moves such as a dialog',
  'motion.ease.enter': 'Appearing and moving; default',
  'motion.ease.leave': 'Leaving',
  'motion.stagger': 'Rows of loading shapes',
  'motion.loop.turn': 'Waiting ring in Button',
  'motion.loop.breathe': 'Loading shapes',
  'motion.hold.message': 'How long the saved message stays',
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
    classes: 'border-0 border-t',
    value: '1 px on top only',
    use: 'Divider: a line drawn on its top edge, with border-ink or border-line',
  },
  {
    classes: 'border-b-3 -mb-px',
    value: '3 px line on the bottom edge, pulled 1 px down',
    use: 'Chosen tab: its line covers the 1 px row line below it',
  },
  {
    classes: 'overflow-x-auto overflow-y-hidden',
    value: 'scrolls sideways only',
    use: 'Row of tabs on a phone, when the names do not fit',
  },
  {
    classes: 'w-(--trigger-width)',
    value: 'the width React Aria measures for the field that opened the list',
    use: 'Suggestion list of a combo box, as wide as its field',
  },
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
    classes: 'outline-none',
    value: 'no outline',
    use: 'A box that takes the focus only from code, such as a dialog, and a text field, which shows focus by its thicker edge',
  },
  {
    classes: 'bg-paper/80',
    value: '#FFFFFF at 80 %',
    use: 'Veil behind a dialog, white, never dark',
  },
  {
    classes: 'focus-visible:outline-2 outline-offset-2 outline-paper',
    value: '2 px #FFFFFF, 2 px gap of ink',
    use: 'Focus ring on a black surface, such as the saved message',
  },
  {
    classes: 'left-1/2 -translate-x-1/2',
    value: 'half the width',
    use: 'Centres a fixed element across the page, such as the saved message on desktop',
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
  {
    classes: 'transition, transition-colors, transition-opacity',
    value: 'duration-fast, ease-enter unless set',
    use: 'Which properties move: state changes, appearing',
  },
  {
    classes: 'ease-linear',
    value: 'linear',
    use: 'Timer and step progress',
  },
  {
    classes: 'animate-none',
    value: 'no animation',
    use: 'Stops a loop when the app is no longer working',
  },
  {
    classes: 'group',
    value: 'marks a parent',
    use: 'With group-hover: on a child',
  },
  {
    classes: 'opacity-0',
    value: 'transparent',
    use: 'Start or end of a fade, with entering: or exiting:',
  },
  {
    classes:
      'underline underline-offset-4 decoration-1 decoration-2 no-underline',
    value: '1 px line, 4 px below the letters; 2 px under the pointer',
    use: 'Plain button and link; no-underline when not available',
  },
];

/** The state and width prefixes. */
export const prefixes = [
  { prefix: 'hover:', use: 'Pointer over' },
  { prefix: 'group-hover:', use: 'Pointer over the parent marked group' },
  {
    prefix: 'group-selected:',
    use: 'Parent marked group is chosen (the knob of a switch, the mark in a tick)',
  },
  {
    prefix: 'group-disabled:',
    use: 'Parent marked group is not available',
  },
  {
    prefix: 'group-focus-visible:',
    use: 'Parent marked group has keyboard focus (the ring sits on a child)',
  },
  { prefix: 'pressed:', use: 'While pressed' },
  { prefix: 'focus-visible:', use: 'Keyboard focus (the focus ring)' },
  { prefix: 'focus:', use: 'Any focus' },
  {
    prefix: 'focus-within:',
    use: 'Focus is somewhere inside (a field box around its input)',
  },
  { prefix: 'disabled:', use: 'Not available' },
  { prefix: 'selected:', use: 'Chosen item, chip or segment' },
  { prefix: 'invalid:', use: 'Field with a mistake' },
  { prefix: 'placeholder:', use: 'Hint text in an empty field' },
  { prefix: 'pending:', use: 'Button while the app works on its press' },
  {
    prefix: 'drop-target:',
    use: 'A file or row is held over the place it can drop',
  },
  { prefix: 'desk:', use: 'Desktop, from the desk breakpoint up' },
  {
    prefix: 'motion-safe:',
    use: 'Movement (translate, scale); every movement sits behind it',
  },
  {
    prefix: 'motion-reduce:',
    use: 'Reduced motion on; rarely needed, the theme already handles it',
  },
  {
    prefix: 'entering:',
    use: 'React Aria popover or dialog while it appears',
  },
  {
    prefix: 'exiting:',
    use: 'React Aria popover or dialog while it leaves',
  },
  {
    prefix: 'inert:',
    use: 'A message on its way out, so it fades and takes no more presses',
  },
  {
    prefix: 'starting:',
    use: 'How an element looks the moment it appears; React Aria messages fade in with it',
  },
];

/** Habits the theme does not allow. */
export const banned = [
  'Bracket values such as p-[13px], bg-[#123456] or @min-[400px]:. A missing value is a question for a person.',
  "Tailwind's default names such as bg-blue-500, text-xl, rounded-lg, font-bold or md:. They do not exist here.",
  'Shadows (shadow-md and the like). The design has no shadows and no cards.',
  'hovered: and focused:. The prefixes are hover: and focus:.',
  'Colours, sizes or spacing written in a style attribute. Use a class, or a CSS variable from the theme in the rare inline case.',
  'Bare durations and delays such as duration-120, delay-120 or hover:duration-75. Use duration-fast, duration-base or duration-slow, and stagger-* for loops.',
];

/** How to use the motion classes. */
export const motionRules = [
  'State changes (hover, press, focus, selected): a plain transition-colors or transition, which runs at fast.',
  'Appearing: fade in while moving 8 px; a dialog moves 16 px. React Aria popovers and dialogs run their own enter and exit, so use the plugin prefixes, for example entering:opacity-0 motion-safe:entering:translate-y-2 duration-base ease-enter. React Aria messages (toasts) set no entering or exiting state, so they use starting: instead, for example starting:opacity-0 motion-safe:starting:translate-y-2, and fade out with inert:, which they set just before they leave. Movement always sits behind motion-safe:.',
  'Leaving: exiting:ease-leave and the next shorter duration, about two thirds of the entering time. Slow leaves at base, and base leaves at fast.',
  'Timer and step progress: ease-linear.',
  "Loops: only waiting signs, and only while the app is working. Rows of breathing shapes are 120 ms apart. A block that loops over rows keeps a literal class list (['stagger-0', 'stagger-1', 'stagger-2']), because a class built as `stagger-${i}` makes no CSS and the lint cannot see it.",
  'Reduced motion: all movement is dropped and only a 120 ms fade remains. motion-safe: keeps movement out, and the theme shortens every duration to fast and stops the loops. Blocks add nothing else.',
  'Saved message: stays for motion.hold.message (5 seconds; React Aria asks for at least 5).',
];
