import type { ReactNode } from 'react';

const lookClasses = {
  body: 'text-body',
  small: 'text-small',
  reading: 'text-reading',
} as const;

const toneClasses = {
  ink: 'text-ink',
  grey: 'text-grey',
} as const;

export interface TextProps {
  look: keyof typeof lookClasses;
  tone?: keyof typeof toneClasses;
  children: ReactNode;
}

export function Text({ look, tone = 'ink', children }: TextProps) {
  return (
    <p className={`${lookClasses[look]} ${toneClasses[tone]}`}>{children}</p>
  );
}
