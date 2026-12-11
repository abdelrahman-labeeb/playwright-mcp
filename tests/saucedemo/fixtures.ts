import { test as base, expect } from '@playwright/test';
import { CartPage } from './pages/cart.page';
import { CatalogPage } from './pages/catalog.page';
import { CheckoutCompletePage, CheckoutInformationPage, CheckoutOverviewPage } from './pages/checkout.page';
import { Header } from './pages/header';
import { LoginPage } from './pages/login.page';
import { ProductDetailsPage } from './pages/product-details.page';

type SauceDemoPages = {
  login: LoginPage;
  catalog: CatalogPage;
  productDetails: ProductDetailsPage;
  header: Header;
  cart: CartPage;
  checkoutInformation: CheckoutInformationPage;
  checkoutOverview: CheckoutOverviewPage;
  checkoutComplete: CheckoutCompletePage;
};

export const test = base.extend<{ sauce: SauceDemoPages }>({
  testIdAttribute: 'data-test',
  sauce: async ({ page }, use) => {
    await use({
      login: new LoginPage(page),
      catalog: new CatalogPage(page),
      productDetails: new ProductDetailsPage(page),
      header: new Header(page),
      cart: new CartPage(page),
      checkoutInformation: new CheckoutInformationPage(page),
      checkoutOverview: new CheckoutOverviewPage(page),
      checkoutComplete: new CheckoutCompletePage(page),
    });
  },
});

export { expect };
