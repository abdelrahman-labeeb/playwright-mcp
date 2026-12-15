import { expect, test } from './fixtures';
import { backpack } from './pages/products';

test('standard user can sign in and see the product catalog', async ({ sauce }) => {
  await sauce.login.open();
  await sauce.login.signIn();

  await expect(sauce.catalog.heading).toHaveText('Products');
  await expect(sauce.catalog.product(backpack)).toBeVisible();
});

test('locked-out user sees an error and stays on the sign-in page', async ({ sauce }) => {
  await sauce.login.open();
  await sauce.login.signIn('locked_out_user');

  await expect(sauce.login.error).toContainText('this user has been locked out');
  await expect(sauce.login.container).toBeVisible();
});

test('logs out from the menu and returns to sign-in', async ({ sauce }) => {
  await sauce.login.open();
  await sauce.login.signIn();
  await expect(sauce.catalog.heading).toHaveText('Products');

  await sauce.header.logOut();
  await expect(sauce.login.container).toBeVisible();
});
