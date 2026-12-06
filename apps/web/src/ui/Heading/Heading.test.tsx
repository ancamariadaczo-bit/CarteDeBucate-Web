import { composeStories } from '@storybook/react-vite';
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import * as stories from './Heading.stories';

const { Display, Title, SectionHeading } = composeStories(stories);

test.each([
  {
    Story: Display,
    level: 1,
    name: 'Ciorbă rădăuțeană cu smântână și usturoi',
  },
  { Story: Title, level: 2, name: 'Feluri principale și garnituri' },
  { Story: SectionHeading, level: 3, name: 'Ingrediente pentru umplutură' },
])(
  'is a heading of level $level, named by its text',
  ({ Story, level, name }) => {
    render(<Story />);

    expect(screen.getByRole('heading', { level, name })).toBeDefined();
  },
);
