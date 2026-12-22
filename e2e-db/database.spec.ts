import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error('These tests delete every account. They run only against a local Supabase.');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, process.env.SUPABASE_SECRET_KEY!, options);
const visitor = () => createClient(url, publicKey, options);

const EMAIL = 'noa@example.com';
const PASSWORD = 'correct-horse-battery';
const CODE = process.env.SETUP_CODE!;

test.describe.configure({ mode: 'serial' });
test.beforeAll(async () => {
  const { data } = await admin.auth.admin.listUsers();
  for (const u of data.users) await admin.auth.admin.deleteUser(u.id);
});

async function fill(page: Page, email: string, password: string) {
  await page.getByLabel('מייל').fill(email);
  await page.getByLabel('סיסמה').fill(password);
}
async function create(page: Page, email: string, password: string, code: string) {
  await fill(page, email, password);
  await page.getByLabel('קוד הקמה').fill(code);
  await page.getByRole('button', { name: 'יצירת החשבון' }).click();
}
async function open(browser: Browser) {
  const page = await (await browser.newContext()).newPage();
  await page.goto('/');
  await fill(page, EMAIL, PASSWORD);
  await page.getByRole('button', { name: 'כניסה', exact: true }).click();
  await expect(page.locator('.status')).toBeVisible();
  return page;
}
async function add(page: Page, amount: string, client = '') {
  await page.getByLabel('סכום בשקלים').fill(amount);
  await page.getByLabel(/^לקוח/).fill(client);
  await page.getByRole('button', { name: 'הוספה ליומן' }).click();
}
const accessible = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
};
const stored = async () => (await admin.auth.admin.listUsers()).data.users.length;

test('a new copy asks for an owner, refuses a weak password, and opens an empty log', async ({ page, browser }) => {
  const late = await (await browser.newContext()).newPage();
  await late.goto('/');
  await expect(late.getByRole('button', { name: 'יצירת החשבון' })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /נשאר ליצור חשבון/ })).toBeVisible();
  await expect(page.locator('.legal-notice')).toBeVisible();
  await accessible(page);
  // Whoever finds the address first does not have the code, so they can not take the copy.
  for (const wrong of ['', 'not-the-code', `${CODE}x`]) {
    await create(page, 'stranger@example.com', PASSWORD, wrong);
    await expect(page.locator('#account-error')).toContainText('קוד ההקמה לא נכון');
  }
  expect(await stored()).toBe(0);
  await create(page, EMAIL, 'short', CODE);
  await expect(page.locator('#account-error')).toContainText('10 תווים');
  expect(await stored()).toBe(0);
  await create(page, EMAIL, PASSWORD, ` ${CODE} `);
  await expect(page.getByText('עוד לא רשמתם הכנסות')).toBeVisible();
  await add(page, '1,250.50', 'נועה');
  await expect(page.locator('.status .total')).toContainText('1,250.5');
  await page.reload();
  await expect(page.locator('.month li')).toContainText('נועה');
  // Someone else had the same form open. It must not make a second owner, or leave an account behind.
  await create(late, 'late@example.com', PASSWORD, CODE);
  await expect(late.locator('#account-error')).toContainText('כבר יש בעלים');
  expect(await stored()).toBe(1);
});

test('after that nobody can become the owner, only sign in', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'כניסה ליומן' })).toBeVisible();
  await accessible(page);
  await fill(page, EMAIL, 'not-the-password');
  await page.getByRole('button', { name: 'כניסה', exact: true }).click();
  await expect(page.locator('#account-error')).toContainText('לא נכונים');
  // And if two requests get past that check together, the database still allows one owner.
  const { data } = await admin.auth.admin.createUser({ email: 'second@example.com', password: PASSWORD, email_confirm: true });
  expect((await admin.from('members').insert({ user_id: data.user!.id, is_owner: true })).error?.code).toBe('23505');
  await admin.auth.admin.deleteUser(data.user!.id);
});

test('two devices see each other and keep each other\'s entries', async ({ browser }) => {
  const [phone, computer] = [await open(browser), await open(browser)];
  await add(phone, '100', 'מהטלפון');
  await add(computer, '200', 'מהמחשב');
  await expect(computer.locator('.month li')).toHaveCount(2);
  await phone.waitForLoadState('networkidle');
  await computer.waitForLoadState('networkidle');
  await phone.reload();
  await expect(phone.locator('.month li')).toHaveCount(3);
  await expect(phone.locator('.status .total')).toContainText('1,550.5');
  await phone.getByRole('button', { name: /^מחיקה, .*200/ }).click();
  await phone.waitForLoadState('networkidle');
  await computer.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(computer.locator('.month li')).toHaveCount(2);
});

test('a tab that is behind does not undo what another device changed', async ({ browser }) => {
  const [behind, other] = [await open(browser), await open(browser)];
  await other.goto('/backup');
  await other.getByLabel('תאריך פתיחת התיק').fill('2026-01-20');
  await other.waitForLoadState('networkidle');
  await add(behind, '1');
  await behind.waitForLoadState('networkidle');
  await other.reload();
  await expect(other.getByLabel('תאריך פתיחת התיק')).toHaveValue('2026-01-20');
  await behind.getByRole('button', { name: /^מחיקה, .*1 / }).first().click();
  await behind.waitForLoadState('networkidle');
});

test('a stranger with the public key can read and write nothing', async () => {
  const nobody = visitor();
  for (const table of ['entries', 'settings', 'members']) expect((await nobody.from(table).select('*')).error).not.toBeNull();
  expect((await nobody.rpc('read_log')).error).not.toBeNull();

  // Supabase lets anyone sign up through its own address. It must not be worth anything.
  const stranger = visitor();
  const { data, error } = await stranger.auth.signUp({ email: 'stranger@example.com', password: PASSWORD });
  expect(error).toBeNull();
  const me = data.user!.id;
  expect((await stranger.rpc('read_log')).data).toBeNull();
  for (const table of ['entries', 'settings', 'members']) expect((await stranger.from(table).select('*')).data).toEqual([]);
  const row = { id: 'x', date: '2026-01-01', agorot: 100 };
  expect((await stranger.from('entries').insert(row)).error?.code).toBe('42501');
  expect((await stranger.from('members').insert({ user_id: me })).error?.code).toBe('42501');
  expect((await stranger.rpc('save_log', { changes: { upsert: [row], remove: [] }, owner: me })).error?.code).toBe('42501');
});

test('a member can not reach another member\'s log', async () => {
  const { data } = await admin.auth.admin.listUsers();
  const [owner, other] = [EMAIL, 'stranger@example.com'].map((e) => data.users.find((u) => u.email === e)!.id);
  expect((await admin.from('members').insert({ user_id: other })).error).toBeNull();
  const db = visitor();
  await db.auth.signInWithPassword({ email: 'stranger@example.com', password: PASSWORD });
  expect((await db.rpc('read_log')).data.entries).toEqual([]);
  expect((await db.from('entries').select('*')).data).toEqual([]);
  expect((await db.from('entries').insert({ user_id: owner, id: 'y', date: '2026-01-01', agorot: 1 })).error?.code).toBe('42501');
  await db.from('entries').delete().eq('user_id', owner);
  // The account changed while a request was on its way: the other person's changes are refused whole.
  const theirs = { upsert: [{ id: 'z', date: '2026-01-01', agorot: 1, client: '', note: '', equipment: false }], remove: [], replace: true };
  expect((await db.rpc('save_log', { changes: theirs, owner })).error?.code).toBe('42501');
  expect((await db.rpc('read_log')).data).toMatchObject({ owner: other, entries: [] });
  const mine = visitor();
  await mine.auth.signInWithPassword({ email: EMAIL, password: PASSWORD });
  expect((await mine.rpc('read_log')).data.entries).toHaveLength(2);
  await admin.auth.admin.deleteUser(other);
});

test('someone who is not a member is told so', async ({ page }) => {
  await admin.auth.admin.createUser({ email: 'dan@example.com', password: PASSWORD, email_confirm: true });
  await page.goto('/');
  await fill(page, 'dan@example.com', PASSWORD);
  await page.getByRole('button', { name: 'כניסה', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'לחשבון הזה אין גישה ליומן' })).toBeVisible();
  await page.getByRole('button', { name: 'כניסה עם חשבון אחר' }).click();
  await expect(page.getByRole('heading', { name: 'כניסה ליומן' })).toBeVisible();
});

test('a change that was not saved says so, survives, and is saved later', async ({ browser }) => {
  const page = await open(browser);
  await page.route('**/rpc/save_log', (r) => r.abort());
  await add(page, '300', 'בלי רשת');
  await expect(page.locator('.alert')).toContainText('עוד לא נשמר');
  await expect(page.locator('.month li')).toHaveCount(3);
  // Coming back to the tab must not replace it with the older log from the database.
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.locator('.month li')).toHaveCount(3);
  await page.unroute('**/rpc/save_log');
  await page.getByRole('button', { name: 'שמירה עכשיו' }).click();
  await expect(page.locator('.alert')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.month li')).toHaveCount(3);
});

test('a database that can not be reached is explained, and trying again works', async ({ browser }) => {
  const page = await open(browser);
  await page.route('**/rpc/read_log', (r) => r.abort());
  await page.reload();
  await expect(page.getByRole('heading', { name: 'אין חיבור למסד הנתונים' })).toBeVisible();
  await accessible(page);
  await page.unroute('**/rpc/read_log');
  await page.getByRole('button', { name: 'ניסיון נוסף' }).click();
  await expect(page.locator('.month li')).toHaveCount(3);
});

test('a backup of 1,500 entries is restored whole, and comes back whole', async ({ browser }) => {
  const page = await open(browser);
  const entries = Array.from({ length: 1500 }, (_, i) => ({ id: `e${i}`, date: '2025-03-01', agorot: 100, client: '', note: '', equipment: false }));
  await page.goto('/backup');
  await page.getByLabel('בחירת קובץ גיבוי').setInputFiles({
    name: 'b.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 1, startDate: '2025-02-01', lastBackup: null, entries })),
  });
  const saved = page.waitForResponse('**/rpc/save_log');
  await page.getByRole('button', { name: 'החלפת היומן' }).click();
  expect((await saved).ok()).toBe(true);
  await page.reload();
  await expect(page.getByLabel('תאריך פתיחת התיק')).toHaveValue('2025-02-01');
  // Added on another device, so this tab does not know about it. Deleting everything includes it.
  const other = visitor();
  await other.auth.signInWithPassword({ email: EMAIL, password: PASSWORD });
  const extra = { id: 'extra', date: '2026-01-01', agorot: 100, client: '', note: '', equipment: false };
  const owner = (await other.rpc('read_log')).data.owner;
  expect((await other.rpc('save_log', { owner, changes: { upsert: [extra], remove: [] } })).error).toBeNull();
  await page.getByRole('button', { name: 'מחיקת כל ההכנסות' }).click();
  await expect(page.getByText('1500 ההכנסות')).toBeVisible();
  await expect(page.getByText('ממסד הנתונים, בכל המכשירים')).toBeVisible();
  const cleared = page.waitForResponse('**/rpc/save_log');
  await page.getByRole('button', { name: 'מחיקת הכול' }).click();
  await cleared;
  expect((await other.rpc('read_log')).data.entries).toEqual([]);
});

test('a save that gets no answer is reported too, and can be tried again', async ({ browser }) => {
  test.setTimeout(45_000);
  const page = await open(browser);
  await page.route('**/rpc/save_log', () => {});
  await add(page, '77');
  await expect(page.locator('.alert')).toContainText('עוד לא נשמר', { timeout: 25_000 });
  await page.unroute('**/rpc/save_log');
  await page.getByRole('button', { name: 'שמירה עכשיו' }).click();
  await expect(page.locator('.alert')).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: /^מחיקה, .*77/ }).click();
  await page.waitForLoadState('networkidle');
});

test('signing in as someone else after an unsaved change does not carry it over', async ({ browser }) => {
  const { data } = await admin.auth.admin.createUser({ email: 'maya@example.com', password: PASSWORD, email_confirm: true });
  await admin.from('members').insert({ user_id: data.user!.id });
  const page = await open(browser);
  await page.route('**/rpc/save_log', (r) => r.abort());
  await add(page, '55', 'סודי');
  await expect(page.locator('.alert')).toBeVisible();
  const tab = await page.context().newPage();
  await tab.goto('/backup');
  await tab.getByRole('button', { name: 'יציאה' }).click();
  await expect(page.getByRole('heading', { name: 'כניסה ליומן' })).toBeVisible();
  await expect(page.getByText('יש שינוי שעוד לא נשמר')).toBeVisible();
  await page.unroute('**/rpc/save_log');
  await fill(page, 'maya@example.com', PASSWORD);
  await page.getByRole('button', { name: 'כניסה', exact: true }).click();
  await expect(page.locator('.status')).toBeVisible();
  await expect(page.locator('.alert')).toHaveCount(0);
  await expect(page.getByText('סודי')).toHaveCount(0);
  await add(page, '5');
  await page.waitForLoadState('networkidle');
  expect((await admin.auth.admin.deleteUser(data.user!.id)).error).toBeNull();
});

test('a log from before the database was connected can be copied to the account', async ({ browser }) => {
  const page = await open(browser);
  await expect(page.getByText('עוד לא רשמתם הכנסות')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('osek-patur-income-log', JSON.stringify({
    version: 1, startDate: null, lastBackup: null,
    entries: [{ id: 'old', date: new Date().toISOString().slice(0, 10), agorot: 50000, client: 'ותיק', note: '', equipment: false }],
  })));
  await page.reload();
  await page.getByRole('button', { name: 'העתקה לחשבון' }).click();
  await expect(page.locator('.month li')).toContainText('ותיק');
  await page.waitForLoadState('networkidle');
  await expect((await open(browser)).locator('.month li')).toContainText('ותיק');
  // Now in the account. Leaving it here would offer it to the next person who signs in.
  await expect.poll(() => page.evaluate(() => localStorage.getItem('osek-patur-income-log'))).toBeNull();
});

test('signing out leaves nothing of the log on the screen or in the browser', async ({ browser }) => {
  const page = await open(browser);
  await page.goto('/backup');
  await accessible(page);
  await expect(page.getByText(EMAIL)).toBeVisible();
  await page.getByRole('button', { name: 'יציאה' }).click();
  await expect(page.getByRole('heading', { name: 'כניסה ליומן' })).toBeVisible();
  await page.goto('/');
  await expect(page.locator('.status')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});
