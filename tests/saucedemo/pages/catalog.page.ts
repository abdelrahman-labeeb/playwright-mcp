import { expect, type Page } from '@playwright/test';
import { productCard, type Product } from './products';

export class CatalogPage {
  private readonly heading;
  readonly productList;
  readonly sortControl;
  readonly prices;

  constructor(private readonly page: Page) {
    this.heading = page.getByTestId('title');
    this.productList = page.getByTestId('inventory-list');
    this.sortControl = page.getByTestId('product-sort-container');
    this.prices = page.getByTestId('inventory-item-price');
  }

  async verifyHeading() {
    await expect(this.heading).toHaveText('Products');
  }

  product(product: Product) {
    return productCard(this.page, product);
  }

  price(product: Product) {
    return this.product(product).getByTestId('inventory-item-price');
  }

  removeButton(product: Product) {
    return this.product(product).getByTestId(`remove-${product.slug}`);
  }

  async addToCart(product: Product) {
    await this.product(product).getByTestId(`add-to-cart-${product.slug}`).click();
    await expect(this.removeButton(product)).toBeVisible();
  }

  async sortByPriceAscending() {
    await this.sortControl.selectOption({ label: 'Price (low to high)' });
    await expect(this.page.getByTestId('active-option')).toHaveText('Price (low to high)');
  }

  async openProduct(product: Product) {
    await this.product(product).getByTestId(`item-${product.id}-title-link`).click();
    await expect(this.page).toHaveTitle('Swag Labs');
  }
}
