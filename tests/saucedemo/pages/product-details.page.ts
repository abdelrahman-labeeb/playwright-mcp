import { expect, type Page } from '@playwright/test';

export class ProductDetailsPage {
  readonly name;
  readonly price;
  private readonly backButton;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('inventory-item-name');
    this.price = page.getByTestId('inventory-item-price');
    this.backButton = page.getByTestId('back-to-products');
  }

  async returnToCatalog() {
    await this.backButton.click();
    await expect(this.page).toHaveTitle('Swag Labs');
  }
}
