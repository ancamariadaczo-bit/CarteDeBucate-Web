// An example for the test and Storybook setup. CDB-58 deletes this folder
// when the first real building block lands.
export interface PlaceholderProps {
  label: string;
}

export function Placeholder({ label }: PlaceholderProps) {
  return <p>{label}</p>;
}
