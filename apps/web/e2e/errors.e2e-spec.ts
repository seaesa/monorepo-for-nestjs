import { resources } from '@repo/i18n';

import { routes } from '../src/lib/routes';

import { expect, signUp, test } from './fixtures';

const { auth, common, errors, tasks, validation } = resources.en;

test('a form complains on submit, not on entering a field', async ({ page }) => {
  await page.goto(routes.login());
  const password = page.locator('input[name=password]');
  await password.focus();
  // A password manager filling the field sends a `keydown` without `key`.
  await password.dispatchEvent('keydown');
  await password.blur();
  await expect(page.getByText(validation.required)).toBeHidden();
  await page.getByRole('button', { name: auth.login.submit, exact: true }).click();
  await expect(page.getByText(validation.required)).toBeVisible();
});

test('a password can be shown and hidden again', async ({ page }) => {
  await page.goto(routes.login());
  const password = page.locator('input[name=password]');
  await password.fill('typed-by-hand');
  await page.getByRole('button', { name: auth.fields.showPassword }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: auth.fields.hidePassword }).click();
  await expect(password).toHaveAttribute('type', 'password');
  await expect(password).toHaveValue('typed-by-hand');
});

test('a failed action says so and is undone on screen', async ({ page }) => {
  await signUp(page);
  await page.goto(routes.tasks());
  await page.getByPlaceholder(tasks.placeholder).fill('Stays to do');
  await page.getByRole('button', { name: tasks.add, exact: true }).click();
  const status = page.getByRole('row', { name: 'Stays to do' }).getByRole('combobox');
  await expect(status).toBeVisible();

  await page.route('**/tasks/*', (route) => route.abort());
  await status.click();
  await page.getByRole('option', { name: tasks.statuses.DONE, exact: true }).click();
  await expect(page.getByText(errors.NETWORK_ERROR)).toBeVisible();
  await expect(status).toContainText(tasks.statuses.TODO);
});

test('a server that is down offers a retry and keeps the session', async ({ page }) => {
  await signUp(page);
  await page.route('**/auth/me', (route) => route.abort());
  await page.reload();
  const retry = page.getByRole('button', { name: common.actions.retry });
  await expect(retry).toBeVisible();
  await page.unroute('**/auth/me');
  await retry.click();
  await expect(page.getByRole('heading', { name: tasks.overview.title })).toBeVisible();
});
