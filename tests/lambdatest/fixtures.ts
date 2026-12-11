import { test as base, expect } from '@playwright/test';
import { CartPage } from './pages/cart.page';
import { CatalogPage } from './pages/catalog.page';
import { CheckoutPage } from './pages/checkout.page';
import { StorefrontPage } from './pages/storefront.page';

type StorePages = {
  storefront: StorefrontPage;
  catalog: CatalogPage;
  cart: CartPage;
  checkout: CheckoutPage;
};

export const test = base.extend<{ store: StorePages; cartWithIPhone: CartPage }>({
  store: async ({ page }, use) => {
    await use({
      storefront: new StorefrontPage(page),
      catalog: new CatalogPage(page),
      cart: new CartPage(page),
      checkout: new CheckoutPage(page),
    });
  },
  cartWithIPhone: async ({ store }, use) => {
    await store.storefront.open();
    await store.storefront.featuredProduct(40).click();
    await store.catalog.addToCartButton.click();
    await expect(store.catalog.cartSuccess).toContainText('iPhone');
    await store.cart.openFromConfirmation();
    await expect(store.cart.productRow('iPhone')).toBeVisible();
    await use(store.cart);
  },
});

export { expect };
