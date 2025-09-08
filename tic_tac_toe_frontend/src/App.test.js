import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Tic-Tac-Toe UI', () => {
  render(<App />);
  expect(screen.getByText(/Tic-Tac-Toe/i)).toBeInTheDocument();
  expect(screen.getByText(/Mode/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /New Game/i })).toBeInTheDocument();
});
