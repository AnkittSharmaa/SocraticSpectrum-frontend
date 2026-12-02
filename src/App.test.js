import { fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import App from './App';

jest.mock('axios', () => ({ get: jest.fn(), post: jest.fn() }));
jest.mock('react-chartjs-2', () => ({ Radar: () => null }));

beforeEach(() => {
  axios.get.mockResolvedValue({ data: [] });
  axios.post.mockReset();
  window.scrollTo = jest.fn();
});

function openQuiz() {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /begin the reflection/i }));
}

function finishQuiz() {
  for (let page = 0; page < 5; page += 1) {
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
  }
  fireEvent.click(screen.getByRole('button', { name: /reveal my spectrum/i }));
}

test('untouched answers are skipped and can be reviewed when evidence is sparse', async () => {
  axios.post.mockResolvedValue({ data: [] });
  openQuiz();
  finishQuiz();

  expect(await screen.findByRole('heading', { name: 'More answers needed' })).toBeInTheDocument();
  expect(axios.post.mock.calls[0][1].answers).toEqual(Array(30).fill(null));
  expect(axios.post.mock.calls[0][1].statements).toHaveLength(30);
  fireEvent.click(screen.getByRole('button', { name: /review my answers/i }));
  expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
});

test('browser fallback displays exact Stoic ties and comparison coverage', async () => {
  axios.post.mockRejectedValue(new Error('Offline'));
  openQuiz();
  const select = (statement) => {
    const group = screen.getByRole('group', { name: new RegExp(statement, 'i') });
    fireEvent.click(Array.from(group.querySelectorAll('button'))[4]);
  };
  select('Reason should lead');
  fireEvent.click(screen.getByRole('button', { name: /continue/i }));
  select('Understanding what causes our emotions');
  for (let page = 1; page < 5; page += 1) {
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
  }
  fireEvent.click(screen.getByRole('button', { name: /reveal my spectrum/i }));

  expect(await screen.findByRole('heading', { name: 'Epictetus' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Marcus Aurelius' })).toBeInTheDocument();
  expect(screen.getAllByText('100% agreement across 2 answers in 2 areas.').length).toBeGreaterThanOrEqual(2);
  fireEvent.click(screen.getByRole('button', { name: 'Table' }));
  for (const name of ['Epictetus', 'Marcus Aurelius']) {
    expect(screen.getByRole('rowheader', { name }).parentElement.cells[0]).toHaveTextContent('01');
  }
});
