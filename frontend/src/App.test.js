import { render, screen } from '@testing-library/react';
import App from './App';

test('renders MERN DevOps heading', () => {
  render(<App />);
  const headingElement = screen.getByText(/MERN DevOps CI\/CD Demo/i);
  expect(headingElement).toBeInTheDocument();
});
