import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';

describe('Hero', () => {
  it('shows exactly one plan CTA and no navigation links', () => {
    render(<Hero onOpenPlan={() => undefined} />);

    expect(screen.getAllByRole('button', { name: 'Составить план обучения' })).toHaveLength(1);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
