import { expect, test } from './fixtures';

test('finds matching products with the header search', async ({ store }) => {
  await store.storefront.open();
  await store.storefront.searchFor('iPhone');

  await expect(store.catalog.heading('Search - iPhone')).toBeVisible();
  await expect(store.catalog.productLink('iphone')).toHaveText('iPhone');
});
