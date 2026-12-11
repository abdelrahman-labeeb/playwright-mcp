import { expect, test } from './fixtures';

test('browses the Cameras category from the home page', async ({ store }) => {
  await store.storefront.open();
  await store.storefront.category(33).click();

  await expect(store.catalog.heading('Cameras')).toBeVisible();
  await expect(store.catalog.productLink('canon-eos-5d')).toHaveText('Canon EOS 5D');
});
