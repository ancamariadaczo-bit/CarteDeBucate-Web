// Tailwind has one namespace for w-, h- and size-, so a size that is only a
// width or only a height (switch-w) goes to its own namespace, giving w-switch.
export function sizeVariable(name: string): string {
  if (name.endsWith('-w')) return `--width-${name.slice(0, -2)}`;
  if (name.endsWith('-h')) return `--height-${name.slice(0, -2)}`;
  return `--spacing-${name}`;
}
