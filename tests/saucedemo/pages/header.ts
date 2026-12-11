import { expect, type Page } from '@playwright/test';

export class Header {
  readonly cartBadge;
  private readonly cartLink;
  private readonly menuButton;
  private readonly logoutButton;

  constructor(private readonly page: Page) {
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.menuButton = page.getByRole('button', { name: 'Open Menu', exact: true });
    this.logoutButton = page.getByTestId('logout-sidebar-link');
  }

  async openCart() {
    await this.cartLink.click();
    await expect(this.page).toHaveTitle('Swag Labs');
  }

  async logOut() {
    await this.menuButton.click();
    await expect(this.logoutButton).toBeVisible();
    await this.logoutButton.click();
    await expect(this.page).toHaveTitle('Swag Labs');
  }
}
