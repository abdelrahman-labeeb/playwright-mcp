import type { Page } from '@playwright/test';

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  get paymentMethod() {
    return this.page.getByRole('group', { name: 'Payment Method', exact: true });
  }

  orderItem(name: string) {
    return this.page.getByRole('link', { name, exact: true });
  }
}
