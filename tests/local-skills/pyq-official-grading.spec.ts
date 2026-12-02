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
  { id: 'go:523099', selected: '2.3', key: '2.35', thirds: 6 }
]) {
  test(`official accepted answer saves and reveals correctly: ${example.id}`, async ({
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
    await page.getByRole('button', { name: 'Commit & reveal key', exact: true }).click();
    // Automated input is intentionally fast; exercise the app's explicit timing check.
    await page.getByRole('button', { name: 'Worked it out on paper first', exact: true }).click();
    const receipt = page.getByRole('region', { name: 'PYQ attempt receipt' });
    await expect(receipt.getByText('Correct', { exact: true })).toBeVisible();
    const shownKey = receipt
      .locator('dt')
      .filter({ hasText: /^Correct answer$/ })
      .locator('+ dd');
    await expect(shownKey).toHaveText(example.key);
    const response = await request.post('http://127.0.0.1:18766/v1/records/pyq_attempts/query', {
      data: { limit: 100 }
    });
    expect(response.ok()).toBe(true);
    const saved = (await response.json()).items.find(
      (row: { question_uid: string }) => row.question_uid === example.id
    );
    expect(saved.mark_correct).toBe(true);
    expect(saved.score_thirds).toBe(example.thirds);
    await page.screenshot({ path: testInfo.outputPath('official-key-receipt.png') });
    await page.getByRole('button', { name: 'Finish set', exact: true }).click();
    expect(errors).toEqual([]);
  });
}

test('checked full papers preserve bonus questions and original booklet order', async ({
  page,
  request
}) => {
  await page.goto('/pyq?mode=exam&examKind=full-paper');
  await expect(page.getByRole('heading', { name: '23 complete GATE CSE papers' })).toBeVisible();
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
});
