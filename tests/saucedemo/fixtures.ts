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

type SauceDemoFixtures = {
  sauce: SauceDemoPages;
  failureScreenshot: void;
};

export const test = base.extend<SauceDemoFixtures>({
  testIdAttribute: 'data-test',
  failureScreenshot: [
    async ({ page }, use, testInfo) => {
      await use();

      const { status, expectedStatus, title } = testInfo;
      if (!process.env.CI || status === expectedStatus || (status !== 'failed' && status !== 'timedOut')) {
        return;
      }

      const testName = title.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100) || 'test';
      const timestamp = new Date().toISOString().replaceAll(':', '-');
      const fileName = `failure-${testName}-${timestamp}.png`;
      const path = testInfo.outputPath(fileName);

      try {
        const screenshot = await page.screenshot({ path, timeout: 5000 });
        await testInfo.attach(fileName, { body: screenshot, contentType: 'image/png' });
      } catch (error) {
        testInfo.annotations.push({
          type: 'screenshot unavailable',
          description: String(error),
        });
      }
    },
    { auto: true },
  ],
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
