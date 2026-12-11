import { expect, test } from './fixtures';
import { backpack } from './pages/products';

test.beforeEach(async ({ sauce }) => {
  await sauce.login.signIn();
  await expect(sauce.catalog.heading).toHaveText('Products');
});

test('sorts the catalog by price from low to high', async ({ sauce }) => {
  await sauce.catalog.sortByPriceAscending();

  await expect(sauce.catalog.prices).toHaveText([
    '$7.99', '$9.99', '$15.99', '$15.99', '$29.99', '$49.99',
  ]);
});

test('opens product details and returns to the catalog', async ({ sauce }) => {
  await expect(sauce.catalog.productList).toBeVisible();
  await sauce.catalog.openProduct(backpack);
  await expect(sauce.productDetails.container).toBeVisible();
  await expect(sauce.catalog.productList).toBeHidden();
  await expect(sauce.productDetails.name).toHaveText(backpack.name);

  await sauce.productDetails.returnToCatalog();
  await expect(sauce.catalog.heading).toHaveText('Products');
  await expect(sauce.catalog.productList).toBeVisible();
  await expect(sauce.productDetails.container).toBeHidden();
});
