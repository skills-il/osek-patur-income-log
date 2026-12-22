import { expect, test } from '@playwright/test';

const KEY = 'osek-patur-income-log';

test('a new log opens empty, without the demo banner', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('עוד לא רשמתם הכנסות')).toBeVisible();
  await expect(page.locator('.demo-banner')).toHaveCount(0);
  await expect(page.locator('.sample')).toHaveCount(0);
  await expect(page.locator('.data-label')).toContainText('בדפדפן שלכם בלבד');
});

test('nobody else can frame a real copy', async ({ request }) => {
  expect((await request.get('/')).headers()['content-security-policy']).toBe("frame-ancestors 'self'");
});

test('what was entered is there after closing and opening again', async ({ page, context }) => {
  await page.goto('/');
  await page.getByLabel('סכום בשקלים').fill('1,250.50');
  await page.getByLabel(/^לקוח/).fill('נועה');
  await page.getByRole('button', { name: 'הוספה ליומן' }).click();
  await expect(page.locator('.status .total')).toContainText('1,250.5');
  await page.close();
  const again = await context.newPage();
  await again.goto('/');
  await expect(again.locator('.status .total')).toContainText('1,250.5');
  await expect(again.locator('.month li')).toContainText('נועה');
});

test('two open tabs do not overwrite each other', async ({ page, context }) => {
  await page.goto('/');
  const other = await context.newPage();
  await other.goto('/');
  for (const [tab, amount] of [[page, '100'], [other, '200']] as const) {
    await tab.getByLabel('סכום בשקלים').fill(amount);
    await tab.getByRole('button', { name: 'הוספה ליומן' }).click();
    await expect(page.locator('.month li')).toHaveCount(amount === '100' ? 1 : 2);
    await expect(other.locator('.month li')).toHaveCount(amount === '100' ? 1 : 2);
  }
});

test('data that cannot be read is shown and never overwritten', async ({ page }) => {
  await page.addInitScript((k) => localStorage.setItem(k, '{"version":1,"entries":[{'), KEY);
  await page.goto('/');
  await expect(page.getByText('לא הצלחנו לקרוא את היומן')).toBeVisible();
  await expect(page.getByLabel('הנתונים כפי שנשמרו')).toHaveValue('{"version":1,"entries":[{');
  await expect(page.locator('.legal-notice')).toBeVisible();
});

test('when the browser refuses to save, the page says so', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; });
  await page.goto('/');
  await page.getByLabel('סכום בשקלים').fill('100');
  await page.getByRole('button', { name: 'הוספה ליומן' }).click();
  await expect(page.locator('.alert')).toContainText('לא מאפשר לשמור');
});
