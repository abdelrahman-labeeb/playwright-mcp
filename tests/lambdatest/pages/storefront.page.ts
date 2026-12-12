import type { Page } from '@playwright/test';
import { lambdaTestUrl } from '../../site-urls';

export class StorefrontPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto(lambdaTestUrl, { waitUntil: 'domcontentloaded' });
  }

  async searchFor(product: string) {
    const searchForm = this.page.locator('form.pg-search');
    await searchForm.getByPlaceholder('Search For Products', { exact: true }).fill(product);
    await searchForm.locator('button[type="submit"]').click();
  }

  category(categoryId: number) {
    return this.page.locator(`a.pg-cat-card[href$="path=${categoryId}"]`);
  }

  featuredProduct(productId: number) {
    return this.page.locator(`.pg-deals-wrap a.pg-prod-name[href$="product_id=${productId}"]`);
  }
}
