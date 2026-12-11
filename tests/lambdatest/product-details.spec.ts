import { expect, test } from './fixtures';

test('shows availability and a purchase control on the product page', async ({ store }) => {
  await store.storefront.open();
  await store.storefront.featuredProduct(40).click();

  await expect(store.catalog.heading('iPhone')).toBeVisible();
  await expect(store.catalog.inStock).toBeVisible();
  await expect(store.catalog.addToCartButton).toBeEnabled();
});
