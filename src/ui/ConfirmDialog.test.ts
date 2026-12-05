import { expect, test } from 'vitest';
import { askConfirm, askText, openQuestion } from './ConfirmDialog';

const q = { title: 'Delete N3?', text: 'This performer is removed from every set.', ok: 'Delete N3' };

test('the red button answers yes, Cancel answers no, and the question closes either way', async () => {
  const yes = askConfirm(q);
  expect(openQuestion()?.ok).toBe('Delete N3');
  openQuestion()!.answer(true);
  expect(await yes).toBe(true);
  expect(openQuestion()).toBeNull();

  const no = askConfirm(q);
  openQuestion()!.answer(false);
  expect(await no).toBe(false);
  expect(openQuestion()).toBeNull();
});

test('a second question while one is open cancels the first, so nothing is deleted by an old answer', async () => {
  const first = askConfirm(q);
  const second = askConfirm({ ...q, ok: 'Delete 6' });
  expect(await first).toBe(false);
  expect(openQuestion()?.ok).toBe('Delete 6');
  openQuestion()!.answer(true);
  expect(await second).toBe(true);
});

test('a typed answer comes back trimmed; Cancel or an empty box gives null', async () => {
  const ask = { title: 'Rename the show', label: 'New name', value: 'Opener', ok: 'Rename' };
  let r = askText(ask);
  expect(openQuestion()?.field).toEqual({ label: 'New name', value: 'Opener' });
  openQuestion()!.answer(true, '  Ballad  ');
  expect(await r).toBe('Ballad');
  r = askText(ask); openQuestion()!.answer(false, 'Ballad');
  expect(await r).toBeNull();
  r = askText(ask); openQuestion()!.answer(true, '   ');
  expect(await r).toBeNull();
});
