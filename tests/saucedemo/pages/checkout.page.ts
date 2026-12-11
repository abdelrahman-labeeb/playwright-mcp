import { expect, type Page } from '@playwright/test';

export class CheckoutInformationPage {
  readonly container;
  readonly error;
  private readonly firstName;
  private readonly lastName;
  private readonly postalCode;
  private readonly continueButton;

  constructor(private readonly page: Page) {
    this.container = page.getByTestId('checkout-info-container');
    this.error = page.getByTestId('error');
    this.firstName = this.container.getByTestId('firstName');
    this.lastName = this.container.getByTestId('lastName');
    this.postalCode = this.container.getByTestId('postalCode');
    this.continueButton = this.container.getByTestId('continue');
  }

  async enterCustomerDetails(details: { firstName: string; lastName: string; postalCode: string }) {
    await this.firstName.fill(details.firstName);
    await expect(this.firstName).toHaveValue(details.firstName);
    await this.lastName.fill(details.lastName);
    await expect(this.lastName).toHaveValue(details.lastName);
    await this.postalCode.fill(details.postalCode);
    await expect(this.postalCode).toHaveValue(details.postalCode);
  }

  async continue() {
    await this.continueButton.click();
    await expect(this.page).toHaveTitle('Swag Labs');
  }
}

export class CheckoutOverviewPage {
  readonly heading;
  readonly itemName;
  readonly total;
  private readonly finishButton;

  constructor(private readonly page: Page) {
    this.heading = page.getByTestId('title');
    this.itemName = page.getByTestId('inventory-item-name');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
  }

  async finish() {
    await this.finishButton.click();
    await expect(this.page).toHaveTitle('Swag Labs');
  }
}

export class CheckoutCompletePage {
  readonly confirmation;

  constructor(page: Page) {
    this.confirmation = page.getByTestId('complete-header');
  }
}
