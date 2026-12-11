import { expect, type Page } from '@playwright/test';

export class ProductDetailsPage {
  readonly container;
  readonly name;
  readonly price;
  private readonly backButton;

  constructor(private readonly page: Page) {
    this.container = page.getByTestId('inventory-container').and(page.locator('#inventory_item_container'));
    this.name = this.container.getByTestId('inventory-item-name');
    this.price = this.container.getByTestId('inventory-item-price');
    this.backButton = page.getByTestId('back-to-products');
  }

  async returnToCatalog() {
    await this.backButton.click();
    await expect(this.page).toHaveTitle('Swag Labs');
  }
}
