import { expect, test } from '@playwright/test';

// This config starts a disposable SQLite backend on 18766, never the learner's 8765 workspace.
for (const example of [
  { id: 'go:8243', selected: ['A'], key: 'A', thirds: 6 },
  { id: 'go:39535', selected: ['C'], key: 'C', thirds: 6 },
  { id: 'go:204122', selected: '4', key: '4', thirds: 6 },
  { id: 'go:302836', selected: ['D'], key: 'C or D', thirds: 3 },
  { id: 'go:302806', selected: '4.1', key: '3.7–3.8 or 4–4.1', thirds: 6 },
  { id: 'go:399294', selected: ['C', 'D'], key: 'A, C, D or C, D', thirds: 3 },
  { id: 'go:357468', selected: ['D'], key: 'C or D', thirds: 6 },
  { id: 'go:357428', selected: '819', key: '819–820 or 205', thirds: 3 },
  { id: 'go:523099', selected: '2.3', key: '2.35', thirds: 6 },
  { id: 'es:gate-da:msp62wrl', selected: ['A'], key: 'A', thirds: 6 },
  { id: 'cmi-cs:2013:5', selected: ['D'], key: 'B or D', thirds: 9 },
  { id: 'cmi-cs:2025:2', selected: ['B', 'D'], key: 'B, D', thirds: 9 },
  { id: 'tifr-gs-cs:2026:9', selected: ['B'], key: 'B', thirds: 12 },
  { id: 'tifr-gs-cs:2026:1', selected: ['E'], key: 'E', thirds: 12 },
  { id: 'go:2355', selected: ['D'], key: 'D', thirds: 6, worked: true },
  { id: 'go:1321', selected: ['A'], key: 'A', thirds: 6, worked: true },
  { id: 'go:405', selected: ['C'], key: 'C', thirds: 3, worked: true },
  { id: 'es:gate-ee:C0GxK2gdOWzw3qhw', selected: ['A'], key: 'A or C', thirds: 6, worked: true },
  {
    id: 'iiith-pgee:2018-sample:8',
    selected: ['A', 'B', 'C', 'D'],
    key: 'A, B, C, D',
    thirds: 3,
    worked: true
  }
]) {
  test(`checked answer saves and reveals correctly: ${example.id}`, async ({
    page,
    request
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(
      `/pyq?questionUids=${encodeURIComponent(example.id)}&count=all&mode=practice&protectSealed=0`
    );
    await page
      .getByRole('button', { name: /Start (?:selected practice|practice set|fresh set)/ })
      .click();
    const sourceImage = page.locator('.pyq-official-question img');
    await expect(sourceImage).toBeVisible();
    await expect
      .poll(() => sourceImage.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    if (example.id === 'go:8243') {
      await expect(sourceImage).toHaveAttribute('alt', 'Official question 49');
      await expect(page.getByText(/partition returns the zero-based index/)).toBeVisible();
    }
    if (typeof example.selected === 'string') {
      await page.getByPlaceholder('Enter a number').fill(example.selected);
    } else {
      for (const option of example.selected)
        await page.getByRole('button', { name: option, exact: true }).click();
    }
    await page.getByRole('button', { name: 'Sure', exact: true }).click();
    await page.getByRole('button', { name: 'Check answer', exact: true }).click();
    // Automated input is intentionally fast; exercise the app's explicit timing check.
    await page.getByRole('button', { name: 'Worked it out on paper first', exact: true }).click();
    const receipt = page.getByRole('region', { name: 'PYQ attempt receipt' });
    await expect(receipt.getByText('Correct', { exact: true })).toBeVisible();
    const shownKey = receipt
      .locator('dt')
      .filter({ hasText: /^Correct answer$/ })
      .locator('+ dd');
    await expect(shownKey).toHaveText(example.key);
    if (example.worked) {
      await expect(receipt.getByText(/Independently worked answer/)).toBeVisible();
    }
    const response = await request.post('http://127.0.0.1:18766/v1/records/pyq_attempts/query', {
      data: { limit: 100 }
    });
    expect(response.ok()).toBe(true);
    const saved = (await response.json()).items.find(
      (row: { question_uid: string }) => row.question_uid === example.id
    );
    expect(saved.mark_correct).toBe(true);
    expect(saved.score_thirds).toBe(example.thirds);
    if (example.worked) {
      expect(saved.question_snapshot.answer_source.kind).toBe('independent_paper_review');
    }
    if (example.id.startsWith('tifr-gs-cs:')) {
      expect(saved.question_snapshot).toMatchObject({ wrong_answer_penalty_thirds: 3 });
    }
    await page.screenshot({ path: testInfo.outputPath('official-key-receipt.png') });
    await page.getByRole('button', { name: 'Finish set', exact: true }).click();
    expect(errors).toEqual([]);
  });
}

test('a 2008 wrong answer records its original quarter-mark deduction', async ({ page, request }) => {
  const uid = 'go:405';
  await page.goto(`/pyq?questionUids=${encodeURIComponent(uid)}&count=all&mode=practice&protectSealed=0`);
  await page.getByRole('button', { name: /Start (?:selected practice|practice set|fresh set)/ }).click();
  await expect(page.locator('.pyq-official-question img')).toHaveAttribute('alt', 'Official question 7');
  await page.getByRole('button', { name: 'A', exact: true }).click();
  await page.getByRole('button', { name: 'Sure', exact: true }).click();
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await page.getByRole('button', { name: 'Worked it out on paper first', exact: true }).click();
  await expect(
    page
      .getByRole('region', { name: 'PYQ attempt receipt' })
      .locator('dt')
      .filter({ hasText: /^Marks$/ })
      .locator('+ dd')
  ).toHaveText('-0.25');
  const response = await request.post('http://127.0.0.1:18766/v1/records/pyq_attempts/query', {
    data: { filters: [{ field: 'question_uid', value: uid }], limit: 10 }
  });
  expect(response.ok()).toBe(true);
  expect((await response.json()).items).toContainEqual(expect.objectContaining({
    mark_correct: false,
    score_thirds: -0.75,
    question_snapshot: expect.objectContaining({ wrong_answer_penalty_thirds: 0.75 })
  }));
});

test('checked full papers preserve bonus questions and original booklet order', async ({
  page,
  request
}) => {
  await page.goto('/pyq?mode=exam&examKind=full-paper');
  await expect(page.getByRole('heading', { name: '26 complete GATE CSE papers' })).toBeVisible();
  await page.getByRole('button', { name: /^2020\b/ }).click();
  await page.getByRole('button', { name: 'Start 3-hour full paper', exact: true }).click();
  await expect(page.locator('.pyq-official-question img')).toBeVisible();
  const response = await request.post('http://127.0.0.1:18766/v1/records/pyq_sessions/query', {
    data: { limit: 100 }
  });
  expect(response.ok()).toBe(true);
  const session = (await response.json()).items.find(
    (row: { status: string; config: { examKind?: string } }) =>
      row.status === 'active' && row.config.examKind === 'full-paper'
  );
  expect(session.question_uids).toHaveLength(65);
  expect(session.question_uids).toContain('go:333224');
  await page.getByRole('button', { name: 'Submit exam', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Submit exam', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();

  await page.goto('/pyq?mode=exam&examKind=full-paper');
  await page.getByRole('button', { name: /^2017 Set 1\b/ }).click();
  await page.getByRole('button', { name: 'Start 3-hour full paper', exact: true }).click();
  await expect(page.locator('.pyq-official-question img')).toHaveAttribute(
    'alt',
    'Official question 1'
  );
  const olderResponse = await request.post('http://127.0.0.1:18766/v1/records/pyq_sessions/query', {
    data: { limit: 100 }
  });
  const olderSession = (await olderResponse.json()).items.find(
    (row: { status: string; config: { year?: number } }) => row.status === 'active'
  );
  expect(olderSession.question_uids[0]).toBe('go:118698');
  expect(olderSession.question_uids[55]).toBe('go:118403');
  // Submit it too: an open exam holds coaching for the tests that run after this one.
  await page.getByRole('button', { name: 'Submit exam', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Submit exam', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('a 2012 full paper applies linked grading and retains all 100 available marks', async ({
  page,
  request
}) => {
  await page.goto('/pyq?mode=exam&examKind=full-paper');
  await page.getByRole('button', { name: /^2012\b/ }).click();
  await page.getByRole('button', { name: 'Start 3-hour full paper', exact: true }).click();
  await expect(page.locator('.pyq-official-question img')).toHaveAttribute(
    'alt',
    'Official question 1'
  );

  const openQuestion = (number: number) =>
    page.getByRole('button', { name: new RegExp(`^Question ${number}:`) }).click();
  const choose = (option: string) =>
    page
      .locator('label')
      .filter({ has: page.getByRole('radio', { name: `Option ${option}` }) })
      .click();
  await openQuestion(53);
  await expect(page.getByText(/only if the first answer in the pair is correct/)).toBeVisible();
  await choose('C');
  await openQuestion(52);
  await choose('B');
  await openQuestion(54);
  await choose('C');
  await openQuestion(55);
  await choose('B');
  await page.getByRole('button', { name: 'Submit exam', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Submit exam', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Exam submitted' })).toBeVisible();

  const response = await request.post('http://127.0.0.1:18766/v1/records/pyq_attempts/query', {
    data: { filters: [{ field: 'year', value: 2012 }], limit: 65 }
  });
  expect(response.ok()).toBe(true);
  const attempts = (await response.json()).items.filter(
    (row: { year: number }) => row.year === 2012
  );
  expect(attempts).toHaveLength(65);
  expect(
    attempts.reduce((sum: number, row: { question_marks: number }) => sum + row.question_marks, 0)
  ).toBe(100);
  const byId = new Map(attempts.map((row: { question_uid: string }) => [row.question_uid, row]));
  expect(byId.get('go:2181')).toMatchObject({ mark_correct: false, score_thirds: -2 });
  expect(byId.get('go:43312')).toMatchObject({
    selected_answer: 'C',
    mark_correct: null,
    linked_prerequisite_met: false,
    score_thirds: 0,
    scoring_status: 'scored'
  });
  expect(byId.get('go:2192')).toMatchObject({ mark_correct: true, score_thirds: 6 });
  expect(byId.get('go:43311')).toMatchObject({
    mark_correct: false,
    linked_prerequisite_met: true,
    score_thirds: 0,
    scoring_status: 'scored'
  });
  await expect(page.getByRole('button', { name: /Question 53.*not evaluated/i })).toBeVisible();
  await page.getByRole('button', { name: 'Show detailed score and answer report' }).click();
  await expect(
    page.getByText('Linked answer not evaluated', { exact: false }).first()
  ).toBeVisible();
});

test('selects the checked GATE DA collection for topic practice', async ({ page, request }) => {
  await page.goto('/pyq?preset=custom&mode=practice');
  await expect(page.getByText('GATE CSE Core', { exact: true }).first()).toBeVisible();
  await page.getByText('More settings', { exact: true }).click();
  await page.getByLabel('Question source').selectOption('gate-da-overlap');
  await page.getByRole('combobox', { name: 'Subject', exact: true }).selectOption('databases');
  await page.getByRole('button', { name: /Start (?:practice set|fresh set)/ }).click();

  await expect(page.locator('.pyq-official-question img')).toBeVisible();
  const response = await request.post('http://127.0.0.1:18766/v1/records/pyq_sessions/query', {
    data: { limit: 20 }
  });
  expect(response.ok()).toBe(true);
  const active = (await response.json()).items.find(
    (row: { status: string; config: { bookSlug?: string } }) =>
      row.status === 'active' && row.config.bookSlug === 'gate-da-overlap'
  );
  expect(active.question_uids.length).toBeGreaterThan(0);
  expect(active.question_uids.every((uid: string) => uid.startsWith('es:gate-da:'))).toBe(true);
});

test('UGC NET practice uses the revised key and gives zero marks for a wrong answer', async ({
  page,
  request
}) => {
  const uid = 'ugc-net-cs:2012-06:34';
  await page.goto(
    `/pyq?questionUids=${encodeURIComponent(uid)}&count=all&mode=practice&protectSealed=0`
  );
  await page
    .getByRole('button', { name: /Start (?:selected practice|practice set|fresh set)/ })
    .click();
  await expect(page.locator('.pyq-official-question img')).toHaveAttribute(
    'alt',
    'Official question 34'
  );
  await page.getByRole('button', { name: 'B', exact: true }).click();
  await page.getByRole('button', { name: 'Sure', exact: true }).click();
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await page.getByRole('button', { name: 'Worked it out on paper first', exact: true }).click();
  const receipt = page.getByRole('region', { name: 'PYQ attempt receipt' });
  await expect(receipt.getByText(/the revised UGC key awards credit/i)).toBeVisible();
  await expect(receipt.locator('dt').filter({ hasText: /^Marks$/ }).locator('+ dd')).toHaveText(
    '0'
  );
  const response = await request.post('http://127.0.0.1:18766/v1/records/pyq_attempts/query', {
    data: { filters: [{ field: 'question_uid', value: uid }], limit: 10 }
  });
  expect(response.ok()).toBe(true);
  expect((await response.json()).items[0]).toMatchObject({
    question_uid: uid,
    correct_answer: 'D',
    mark_correct: false,
    question_marks: 2,
    score_thirds: 0,
    question_snapshot: { wrong_answer_penalty_thirds: 0 }
  });
});
