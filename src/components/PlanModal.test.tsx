import { fireEvent, render, screen } from '@testing-library/react';
import { PlanModal } from './PlanModal';

describe('PlanModal', () => {
  it('uses an inner container for modal scrolling', () => {
    render(<PlanModal isOpen onClose={() => undefined} />);

    expect(document.querySelector('.plan-modal__scroll')).toBeInTheDocument();
  });

  it('shows errors instead of sending an incomplete interview', () => {
    render(<PlanModal isOpen onClose={() => undefined} />);

    fireEvent.click(screen.getByRole('button', { name: 'Продолжить' }));

    expect(screen.getByText('Укажите имя ученика.')).toBeInTheDocument();
    expect(
      screen.getByText('Добавьте более подробный текст собеседования.'),
    ).toBeInTheDocument();
  });
});
