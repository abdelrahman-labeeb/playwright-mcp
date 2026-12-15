import { expect, type Page } from '@playwright/test';

export class CatalogPage {
  constructor(private readonly page: Page) {}

  async verifyHeading(name: string) {
    const heading = this.page.locator('#content').getByRole('heading', { level: 1, name, exact: true });
    await expect(heading).toBeVisible();
  }

  productLink(slug: string) {
    return this.page.locator(`#content h4.title a[href*="/${slug}?route=product/product"]`);
  }

  get inStock() {
    return this.page.getByText('Availability: In Stock', { exact: true });
  }

  get addToCartButton() {
    return this.page.locator('#button-cart');
  }

  get cartSuccess() {
    return this.page.locator('#alert .alert-success');
  }
}
