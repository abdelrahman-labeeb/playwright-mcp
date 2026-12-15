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
  private readonly heading;
  readonly itemName;
  readonly itemPrice;
  readonly subtotal;
  private readonly tax;
  readonly total;
  private readonly finishButton;

  constructor(private readonly page: Page) {
    this.heading = page.getByTestId('title');
    this.itemName = page.getByTestId('inventory-item-name');
    this.itemPrice = page.getByTestId('inventory-item-price');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
  }

  async verifyHeading() {
    await expect(this.heading).toHaveText('Checkout: Overview');
  }

  private cents(text: string) {
    const amount = text.match(/\$(\d+)\.(\d{2})$/);
    if (!amount) throw new Error(`Invalid currency amount: ${text}`);
    return Number(amount[1]) * 100 + Number(amount[2]);
  }

  async totalWithTax(subtotal: string) {
    const tax = await this.tax.innerText();
    const totalCents = this.cents(subtotal) + this.cents(tax);
    return `$${(totalCents / 100).toFixed(2)}`;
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
