import type { Page } from '@playwright/test';

import { resources } from '@repo/i18n';

import { routes } from '../src/lib/routes';

import { expect, signUp, test } from './fixtures';

const text = resources.en.tasks;
const API_URL = process.env.API_URL ?? 'http://localhost:3000';
const WEB_URL = process.env.WEB_URL ?? 'http://localhost:3001';

/** Creates a task through the API with the page's session (the web app's cookie mode). */
async function createTask(page: Page, title: string, status?: 'DONE') {
  const headers = { origin: WEB_URL, 'x-auth-mode': 'cookie' };
  const created = await page.request.post(`${API_URL}/tasks`, { headers, data: { title } });
  expect(created.ok()).toBe(true);
  if (!status) return;
  const { id } = (await created.json()) as { id: string };
  const updated = await page.request.patch(`${API_URL}/tasks/${id}`, { headers, data: { status } });
  expect(updated.ok()).toBe(true);
}

const listRequest = (page: Page, check: (query: URLSearchParams) => boolean) =>
  page.waitForRequest((request) => {
    const url = new URL(request.url());
    return url.pathname === '/tasks' && request.method() === 'GET' && check(url.searchParams);
  });

// The filter shown, the URL and the query sent to the API are one value, whichever side sets it.
test.describe('task list filters', () => {
  test.beforeEach(async ({ page }) => {
    await signUp(page);
    await createTask(page, 'Open task');
    await createTask(page, 'Finished task', 'DONE');
  });

  test('a filter picked on screen reaches the URL and the API', async ({ page }) => {
    await page.goto(routes.tasks());
    const sent = listRequest(page, (query) => query.get('status') === 'DONE');
    await page.getByRole('button', { name: text.statuses.DONE, exact: true }).click();
    await sent;
    await expect(page).toHaveURL(/[?&]status=DONE/);
    await expect(page.getByText('Finished task')).toBeVisible();
    await expect(page.getByText('Open task')).toBeHidden();
  });

  test('a filter in the URL is shown on screen and sent to the API', async ({ page }) => {
    const sent = listRequest(
      page,
      (query) => query.get('status') === 'DONE' && query.get('q') === 'Finished',
    );
    await page.goto(`${routes.tasks()}?status=DONE&q=Finished`);
    await sent;
    await expect(
      page.getByRole('button', { name: text.statuses.DONE, exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('searchbox', { name: text.search })).toHaveValue('Finished');
    await expect(page.getByText('Finished task')).toBeVisible();
  });

  test('a reload keeps the filter', async ({ page }) => {
    await page.goto(routes.tasks());
    await page.getByRole('searchbox', { name: text.search }).fill('Open');
    await expect(page).toHaveURL(/[?&]q=Open/);
    await page.reload();
    await expect(page.getByRole('searchbox', { name: text.search })).toHaveValue('Open');
    await expect(page.getByText('Open task')).toBeVisible();
    await expect(page.getByText('Finished task')).toBeHidden();
  });
});
