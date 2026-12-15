import { expect, type Page } from '@playwright/test';
import { sauceDemoUrl } from '../../site-urls';

export class LoginPage {
  readonly container;
  readonly error;
  private readonly username;
  private readonly password;
  private readonly loginButton;

  constructor(private readonly page: Page) {
    this.container = page.getByTestId('login-container');
    this.error = page.getByTestId('error');
    this.username = this.container.getByTestId('username');
    this.password = this.container.getByTestId('password');
    this.loginButton = this.container.getByTestId('login-button');
  }

  async open() {
    await this.page.goto(sauceDemoUrl);
    await expect(this.page).toHaveTitle('Swag Labs');
    await expect(this.container).toBeVisible();
  }

  async signIn(username = 'standard_user') {
    await this.username.fill(username);
    await expect(this.username).toHaveValue(username);
    await this.password.fill('secret_sauce');
    await expect(this.password).toHaveValue('secret_sauce');
    await this.loginButton.click();
    await expect(this.page).toHaveTitle('Swag Labs');
  }
}
