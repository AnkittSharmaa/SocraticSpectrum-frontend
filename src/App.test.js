import { fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import App from './App';
import calibration from './calibration.json';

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

test('a current empty ranking is accepted and skipped answers can be reviewed', async () => {
  axios.post.mockResolvedValue({ data: { calibrationVersion: calibration.version, scores: [] } });
  openQuiz();
  finishQuiz();

  expect(await screen.findByRole('heading', { name: 'More answers needed' })).toBeInTheDocument();
  expect(screen.queryByText('Your results were calculated on this device.')).not.toBeInTheDocument();
  expect(axios.post.mock.calls[0][1].answers).toEqual(Array(30).fill(null));
  expect(axios.post.mock.calls[0][1].statements).toHaveLength(30);
  fireEvent.click(screen.getByRole('button', { name: /review my answers/i }));
  expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
});

test.each([
  ['offline', () => axios.post.mockRejectedValue(new Error('Offline'))],
  ['legacy empty array', () => axios.post.mockResolvedValue({ data: [] })],
  ['outdated empty ranking', () => axios.post.mockResolvedValue({ data: { calibrationVersion: 'old-version', scores: [] } })],
])('browser fallback displays exact Stoic ties and coverage when the API is %s', async (_scenario, mockSubmit) => {
  mockSubmit();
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
  expect(screen.getAllByText('100% weighted agreement across 2 answers in 2 areas.').length).toBeGreaterThanOrEqual(2);
  expect(screen.getAllByText(/evidence confidence is low/i)).toHaveLength(2);
  expect(screen.getAllByText(/Enchiridion ·/i).some((link) => link.href.includes('classics.mit.edu'))).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Table' }));
  for (const name of ['Epictetus', 'Marcus Aurelius']) {
    expect(screen.getByRole('rowheader', { name }).parentElement.cells[0]).toHaveTextContent('01');
  }
});

test('scores from an older API version fall back to the bundled calibration', async () => {
  axios.post.mockResolvedValue({ data: [{ name: 'Legacy ranking', rankingScore: 100 }] });
  openQuiz();
  finishQuiz();
  expect(await screen.findByRole('heading', { name: 'More answers needed' })).toBeInTheDocument();
  expect(screen.queryByText('Legacy ranking')).not.toBeInTheDocument();
});
