import { expect, test } from './fixtures';
import { backpack, bikeLight } from './pages/products';

test('adds two products and displays them in the cart', async ({ sauce }) => {
  await sauce.login.open();
  await sauce.login.signIn();
  await expect(sauce.catalog.heading).toHaveText('Products');

  await sauce.catalog.addToCart(backpack);
  await sauce.catalog.addToCart(bikeLight);
  await expect(sauce.header.cartBadge).toHaveText('2');

  await sauce.header.openCart();
  await expect(sauce.cart.heading).toHaveText('Your Cart');
  await expect(sauce.cart.product(backpack)).toBeVisible();
  await expect(sauce.cart.product(bikeLight)).toBeVisible();
});

test('removes a product from the cart and clears the cart badge', async ({ sauce }) => {
  await sauce.login.open();
  await sauce.login.signIn();
  await expect(sauce.catalog.heading).toHaveText('Products');

  await sauce.catalog.addToCart(backpack);
  await sauce.header.openCart();
  await expect(sauce.cart.heading).toHaveText('Your Cart');
  await expect(sauce.cart.product(backpack)).toBeVisible();

  await sauce.cart.remove(backpack);
  await expect(sauce.header.cartBadge).toHaveCount(0);
});

test('continues shopping with its cart contents retained', async ({ sauce }) => {
  await sauce.login.open();
  await sauce.login.signIn();
  await expect(sauce.catalog.heading).toHaveText('Products');

  await sauce.catalog.addToCart(backpack);
  await sauce.header.openCart();
  await expect(sauce.cart.heading).toHaveText('Your Cart');

  await sauce.cart.continueShopping();
  await expect(sauce.catalog.heading).toHaveText('Products');
  await expect(sauce.header.cartBadge).toHaveText('1');
  await expect(sauce.catalog.removeButton(backpack)).toBeVisible();
});
