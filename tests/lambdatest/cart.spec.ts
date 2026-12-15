import { expect, test } from './fixtures';

test('adds an iPhone to the cart and removes it', async ({ store }) => {
  await store.storefront.open();
  await store.storefront.featuredProduct(40).click();

  await store.catalog.addToCartButton.click();
  await expect(store.catalog.cartSuccess).toContainText('iPhone');

  await store.cart.openFromConfirmation();
  await expect(store.cart.productRow('iPhone')).toBeVisible();
  await expect(store.cart.quantityFor('iPhone')).toHaveValue('1');

  await store.cart.removeProduct('iPhone');
  await expect(store.cart.emptyMessage).toBeVisible();
});
