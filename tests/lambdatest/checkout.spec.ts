import { expect, test } from './fixtures';

test('opens checkout with the cart item', async ({ store }) => {
  await store.storefront.open();
  await store.storefront.featuredProduct(40).click();

  await store.catalog.addToCartButton.click();
  await expect(store.catalog.cartSuccess).toContainText('iPhone');

  await store.cart.openFromConfirmation();
  await expect(store.cart.productRow('iPhone')).toBeVisible();

  await store.cart.checkoutLink.click();

  await expect(store.checkout.paymentMethod).toBeVisible();
  await expect(store.checkout.orderItem('iPhone')).toBeVisible();
});
