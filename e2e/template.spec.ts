import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// These run on a build made with NEXT_PUBLIC_DEMO_MODE=1 (see the CI workflow and AGENTS.md).

for (const path of ['/', '/summary', '/backup', '/accessibility']) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`no accessibility violations on ${path}, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await expect(page.getByText('פותחים את היומן')).toHaveCount(0);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(violations.map((v) => `${v.id} (${v.nodes.length})`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}

test('the page is Hebrew, right to left', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('the legal notice comes before the result, and is there without JavaScript', async ({ page, request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain('אינו ייעוץ מס ואינו דוח שהוגש');
  await page.goto('/');
  const notice = await page.locator('.legal-notice').boundingBox();
  const status = await page.locator('.status').boundingBox();
  expect(notice!.y + notice!.height).toBeLessThanOrEqual(status!.y);
});

test('demo mode opens on sample data, under a banner, with equipment kept out of the total', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.demo-banner')).toContainText('גרסת הדגמה');
  await expect(page.locator('.status .total')).toContainText('89,400');
  await expect(page.locator('.status .sample')).toHaveText('נתונים לדוגמה');
  await expect(page.locator('.status')).toContainText('33,433');
  await expect(page.locator('.status')).toContainText('2,600');
  await expect(page.locator('.status')).toContainText('מעל התקרה');
  await expect(page.locator('.status')).toHaveAttribute('data-level', 'near');
});

test('the answer comes first, with the month the pace passes the ceiling', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.status h2')).toHaveText(/^נשארו \D*33,433\D* עד התקרה$/);
  await expect(page.locator('.status')).toContainText('ותעברו את התקרה בדצמבר');
  await expect(page.locator('.gauge')).toBeVisible();
  await page.getByLabel('סכום בשקלים').fill('40000');
  await page.keyboard.press('Enter');
  await expect(page.locator('.status h2')).toHaveText(/^עברתם את התקרה ב-\D*6,567\D*$/);
  await expect(page.locator('.status')).not.toContainText('אם הקצב יימשך');
});

test('a month shows its sum only when it adds up more than one income', async ({ page }) => {
  await page.goto('/');
  const month = (name: string) => page.locator('.month', { has: page.getByRole('heading', { name }) }).locator('h3');
  await expect(month('ינואר')).toContainText('10,000');
  await expect(month('ספטמבר')).toHaveText('ספטמבר');
  // One income and one equipment sale: the sale is not counted, so there is nothing to add up.
  await expect(month('מאי')).toHaveText('מאי');
});

test('on a phone, a button at the bottom leads back to the form', async ({ page }, info) => {
  await page.goto('/');
  const add = page.getByRole('button', { name: 'הוספת הכנסה' });
  await page.locator('.data-label').scrollIntoViewIfNeeded();
  if (info.project.name !== 'mobile') return expect(add).toBeHidden();
  await add.click();
  await expect(page.getByLabel('סכום בשקלים')).toBeFocused();
  await expect(page.getByLabel('סכום בשקלים')).toBeInViewport();
  await expect(add).toBeHidden();
});

test('no button is smaller than 44 pixels', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.status')).toBeVisible();
  const small = await page.locator('button:visible, select:visible, nav a').evaluateAll((all) =>
    all.map((e) => ({ e: e.getAttribute('aria-label') ?? e.textContent, r: e.getBoundingClientRect() })).filter(({ r }) => r.width < 44 || r.height < 44).map(({ e }) => e));
  expect(small).toEqual([]);
});

test('adding income moves the total, and passing the ceiling says what to do', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('סכום בשקלים').fill('10,000');
  await page.getByRole('button', { name: 'הוספה ליומן' }).click();
  await expect(page.locator('.status .total')).toContainText('99,400');
  await expect(page.locator('.status')).toHaveAttribute('data-level', 'near');
  await page.getByLabel('סכום בשקלים').fill('30000');
  await page.keyboard.press('Enter');
  await expect(page.locator('.status')).toHaveAttribute('data-level', 'over');
  await expect(page.locator('.status')).toContainText('עוסק מורשה');
});

test('a wrong amount is explained and nothing is added', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('סכום בשקלים').fill('אלף');
  await page.getByRole('button', { name: 'הוספה ליומן' }).click();
  await expect(page.locator('#amount-error')).toBeVisible();
  await expect(page.getByLabel('סכום בשקלים')).toBeFocused();
  await expect(page.locator('.status .total')).toContainText('89,400');
});

test('an entry can be edited, deleted and brought back', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^עריכה/ }).first().click();
  await expect(page.getByLabel('סכום בשקלים')).toHaveValue('7900');
  await page.getByLabel('סכום בשקלים').fill('7000');
  await page.getByRole('button', { name: 'שמירת השינוי' }).click();
  await expect(page.locator('.status .total')).toContainText('88,500');
  await page.getByRole('button', { name: /^מחיקה/ }).first().click();
  await expect(page.locator('.status .total')).toContainText('81,500');
  await page.getByRole('button', { name: 'ביטול המחיקה' }).click();
  await expect(page.locator('.status .total')).toContainText('88,500');
});

test('a year with no published ceiling says so and compares with nothing', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('תאריך העסקה').fill('2027-01-03');
  await page.getByLabel('סכום בשקלים').fill('500');
  await page.getByRole('button', { name: 'הוספה ליומן' }).click();
  await expect(page.getByLabel('שנה')).toHaveValue('2027');
  await expect(page.locator('.status')).toContainText('עוד לא מופיעה');
  await expect(page.locator('.gauge')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'איך מעדכנים עותק' })).toHaveAttribute('href', /docs\/updating\.md$/);
});

test('a backup can be downloaded and restored, and another file is refused', async ({ page }) => {
  await page.goto('/backup');
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'הורדת גיבוי' }).click();
  const path = await (await waiting).path();
  await page.getByRole('button', { name: 'מחיקת כל ההכנסות' }).click();
  await page.getByRole('button', { name: 'מחיקת הכול' }).click();
  await page.getByRole('link', { name: 'היומן' }).click();
  await expect(page.locator('.status .total')).toHaveText(/^\D*0\D*$/);
  await page.getByRole('link', { name: 'גיבוי והגדרות' }).click();
  await page.getByLabel('בחירת קובץ גיבוי').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.locator('#file-error')).toBeVisible();
  await page.getByLabel('בחירת קובץ גיבוי').setInputFiles(path!);
  await page.getByRole('button', { name: 'החלפת היומן' }).click();
  await page.getByRole('link', { name: 'היומן' }).click();
  await expect(page.locator('.status .total')).toContainText('89,400');
});

test('the yearly summary adds up and downloads as a spreadsheet file', async ({ page }) => {
  await page.goto('/summary');
  await expect(page.getByRole('row', { name: /ספטמבר/ })).toContainText('89,400');
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'הורדה לאקסל' }).click();
  expect((await waiting).suggestedFilename()).toBe('income-2026.csv');
});

test('demo mode stores nothing and calls nothing outside the App', async ({ page, context }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (url.protocol !== 'blob:' && url.hostname !== 'localhost') outside.push(r.url());
  });
  await page.goto('/');
  await page.getByLabel('סכום בשקלים').fill('100');
  await page.getByRole('button', { name: 'הוספה ליומן' }).click();
  await page.waitForLoadState('networkidle');

  expect(outside).toEqual([]);
  const stored = await page.evaluate(async () => ({
    local: localStorage.length,
    session: sessionStorage.length,
    idb: (await indexedDB.databases()).length,
  }));
  expect(stored).toEqual({ local: 0, session: 0, idb: 0 });
  expect(await context.cookies()).toEqual([]);
});

test('the site can frame the demo, and nobody else can', async ({ request }) => {
  const res = await request.get('/');
  expect(res.headers()['content-security-policy']).toBe("frame-ancestors 'self' agentskills.co.il *.agentskills.co.il");
});
