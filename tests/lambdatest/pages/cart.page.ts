import type { Page } from '@playwright/test';

export class CartPage {
  constructor(private readonly page: Page) {}

  async openFromConfirmation() {
    await this.page.locator('#alert .alert-success').getByRole('link', { name: 'shopping cart', exact: true }).click();
  }

  productRow(name: string) {
    return this.page.locator('#shopping-cart').getByRole('row').filter({
      has: this.page.getByRole('link', { name, exact: true }),
    });
  }

  quantityFor(name: string) {
    return this.productRow(name).getByRole('textbox');
  }

  async removeProduct(name: string) {
    await this.productRow(name).getByRole('link', { name: 'Remove', exact: true }).click();
  }

  get emptyMessage() {
    return this.page.locator('#shopping-cart').getByText('Your shopping cart is empty!', { exact: true });
  }

  get checkoutLink() {
    return this.page.locator('#content').getByRole('link', { name: 'Checkout', exact: true });
  }
}
