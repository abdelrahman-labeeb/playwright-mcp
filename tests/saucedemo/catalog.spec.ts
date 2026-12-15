import { expect, test } from './fixtures';
import { backpack } from './pages/products';

test('sorts the catalog by price from low to high', async ({ sauce }) => {
  await sauce.login.open();
  await sauce.login.signIn();
  await expect(sauce.catalog.heading).toHaveText('Products');

  const prices = sauce.catalog.prices;
  await expect(prices.first()).toBeVisible();
  const originalPrices = await prices.allTextContents();
  const numericPrice = (text: string) => Number(text.replace(/[$,]/g, ''));
  const expectedPrices = [...originalPrices].sort((a, b) => numericPrice(a) - numericPrice(b));

  await sauce.catalog.sortByPriceAscending();
  await expect(prices).toHaveText(expectedPrices);
});

test('opens product details and returns to the catalog', async ({ sauce }) => {
  await sauce.login.open();
  await sauce.login.signIn();
  await expect(sauce.catalog.heading).toHaveText('Products');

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
