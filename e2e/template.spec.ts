import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// These run on a build made with NEXT_PUBLIC_DEMO_MODE=1 (see the CI workflow and AGENTS.md).

for (const path of ['/', '/accessibility']) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map((v) => `${v.id} (${v.nodes.length})`)).toEqual([]);
  });
}

test('the page is Hebrew, right to left', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('demo mode opens on sample data, under a banner, and splits it', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('גרסת הדגמה');
  await expect(page.getByLabel('שם').first()).toHaveValue('נועה');
  // 600 between four people is 150 each: Itai and Yossi each owe 150.
  await expect(page.locator('.totals')).toContainText('150');
  await expect(page.locator('.transfers li')).toHaveCount(3);
});

test('demo mode stores nothing and calls nothing outside the App', async ({ page, context }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    const host = new URL(r.url()).hostname;
    if (host !== 'localhost') outside.push(r.url());
  });
  await page.goto('/');
  await page.getByLabel('שם').first().fill('נועה ב');
  await page.getByRole('button', { name: 'הוספת משתתף' }).click();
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
