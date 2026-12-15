import { faker } from '@faker-js/faker';
import { expect, test } from './fixtures';
import { backpack } from './pages/products';

test('requires a first name before advancing checkout', async ({ sauce }) => {
  await sauce.login.open();
  await sauce.login.signIn();
  await expect(sauce.catalog.heading).toHaveText('Products');

  await sauce.catalog.addToCart(backpack);
  await sauce.header.openCart();
  await expect(sauce.cart.heading).toHaveText('Your Cart');

  await sauce.cart.startCheckout();
  await expect(sauce.checkoutInformation.container).toBeVisible();

  await sauce.checkoutInformation.continue();

  await expect(sauce.checkoutInformation.error).toContainText('First Name is required');
  await expect(sauce.checkoutInformation.container).toBeVisible();
});

test('reviews the order total and completes checkout', async ({ sauce }) => {
  await sauce.login.open();
  await sauce.login.signIn();
  await expect(sauce.catalog.heading).toHaveText('Products');

  await sauce.catalog.addToCart(backpack);
  await sauce.header.openCart();
  await expect(sauce.cart.heading).toHaveText('Your Cart');

  await sauce.cart.startCheckout();
  await expect(sauce.checkoutInformation.container).toBeVisible();

  await sauce.checkoutInformation.enterCustomerDetails({
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    postalCode: faker.location.zipCode('#####'),
  });
  await sauce.checkoutInformation.continue();

  await expect(sauce.checkoutOverview.heading).toHaveText('Checkout: Overview');
  await expect(sauce.checkoutOverview.itemName).toHaveText(backpack.name);
  await expect(sauce.checkoutOverview.total).toHaveText('Total: $32.39');

  await sauce.checkoutOverview.finish();
  await expect(sauce.checkoutComplete.confirmation).toHaveText('Thank you for your order!');
  await expect(sauce.header.cartBadge).toHaveCount(0);
});
