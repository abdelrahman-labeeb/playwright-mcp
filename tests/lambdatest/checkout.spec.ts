import { expect, test } from './fixtures';

test('opens checkout with the cart item', async ({ cartWithIPhone, store }) => {
  await cartWithIPhone.checkoutLink.click();

  await expect(store.checkout.paymentMethod).toBeVisible();
  await expect(store.checkout.orderItem('iPhone')).toBeVisible();
});
