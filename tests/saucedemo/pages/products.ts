import type { Page } from '@playwright/test';

export const backpack = { name: 'Sauce Labs Backpack', slug: 'sauce-labs-backpack', id: 4 };
export const bikeLight = { name: 'Sauce Labs Bike Light', slug: 'sauce-labs-bike-light', id: 0 };

export type Product = { name: string; slug: string; id: number };

export function productCard(page: Page, product: Product) {
  return page.getByTestId('inventory-item').filter({
    has: page.getByTestId(`item-${product.id}-title-link`),
  });
}
