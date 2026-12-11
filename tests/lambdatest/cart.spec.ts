import { expect, test } from './fixtures';

test('adds an iPhone to the cart and removes it', async ({ cartWithIPhone }) => {
  await expect(cartWithIPhone.quantityFor('iPhone')).toHaveValue('1');
  await cartWithIPhone.removeProduct('iPhone');

  await expect(cartWithIPhone.emptyMessage).toBeVisible();
});
