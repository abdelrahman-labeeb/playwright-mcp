import { expect, type Page } from '@playwright/test';
import { productCard, type Product } from './products';

export class CartPage {
  private readonly heading;
  private readonly checkoutButton;
  private readonly continueShoppingButton;

  constructor(private readonly page: Page) {
    this.heading = page.getByTestId('title');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  async verifyHeading() {
    await expect(this.heading).toHaveText('Your Cart');
  }

  product(product: Product) {
    return productCard(this.page, product);
  }

  async remove(product: Product) {
    await this.product(product).getByTestId(`remove-${product.slug}`).click();
    await expect(this.product(product)).toHaveCount(0);
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
    await expect(this.page).toHaveTitle('Swag Labs');
  }

  async startCheckout() {
    await this.checkoutButton.click();
    await expect(this.page).toHaveTitle('Swag Labs');
  }
}
