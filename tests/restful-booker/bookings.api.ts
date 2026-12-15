import { faker } from '@faker-js/faker';
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Basic ${Buffer.from('admin:password123').toString('base64')}` };

function bookingData() {
  const checkin = faker.date.future();
  const checkout = faker.date.soon({ days: 10, refDate: checkin });
  checkout.setUTCDate(checkout.getUTCDate() + 1);

  return {
    firstname: faker.person.firstName(),
    lastname: `${faker.person.lastName()}${faker.string.alpha(8)}`,
    totalprice: faker.number.int({ min: 50, max: 1000 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: {
      checkin: checkin.toISOString().slice(0, 10),
      checkout: checkout.toISOString().slice(0, 10),
    },
    additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Late checkout', 'Extra pillows']),
  };
}

test('health check returns Created', async ({ request }) => {
  const response = await request.get('/ping');
  expect(response.status()).toBe(201);
  expect(await response.text()).toBe('Created');
});

test.describe('Authentication', () => {
  test('valid credentials issue a token', async ({ request }) => {
    const response = await request.post('/auth', {
      data: { username: 'admin', password: 'password123' },
    });
    expect(response.status()).toBe(200);
    expect((await response.json()).token).toMatch(/^\S+$/);
  });

  test('wrong password returns a reason without a token', async ({ request }) => {
    const response = await request.post('/auth', { data: { username: 'admin', password: 'wrong' } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ reason: 'Bad credentials' });
  });
});

test.describe('Bookings', () => {
  let cleanupPath: string | undefined;

  test.afterEach(async ({ request }) => {
    if (!cleanupPath) return;
    const path = cleanupPath;
    cleanupPath = undefined;
    const response = await request.delete(path, { headers });
    expect(response.status()).toBe(201);
  });

  test('POST creates a booking with a positive integer ID', async ({ request }) => {
    const data = bookingData();
    const response = await request.post('/booking', { data });
    expect(response.status()).toBe(200);
    const { bookingid, booking } = await response.json();
    expect(Number.isSafeInteger(bookingid) && bookingid > 0).toBe(true);
    cleanupPath = `/booking/${bookingid}`;
    expect(booking).toEqual(data);
  });

  test.describe('with an existing booking', () => {
    let data: ReturnType<typeof bookingData>;
    let id: number;
    let path: string;

    test.beforeEach(async ({ request }) => {
      data = bookingData();
      const response = await request.post('/booking', { data });
      expect(response.status()).toBe(200);
      id = (await response.json()).bookingid;
      expect(Number.isSafeInteger(id) && id > 0).toBe(true);
      path = `/booking/${id}`;
      cleanupPath = path;
    });

    test('GET retrieves the booking by ID', async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual(data);
    });

    test('GET finds the booking by first and last name', async ({ request }) => {
      const response = await request.get('/booking', {
        params: { firstname: data.firstname, lastname: data.lastname },
      });
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual([{ bookingid: id }]);
    });

    test('PUT replaces the entire booking', async ({ request }) => {
      const replacement = bookingData();
      const response = await request.put(path, { headers, data: replacement });
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual(replacement);

      const saved = await request.get(path);
      expect(await saved.json()).toEqual(replacement);
    });

    test('PATCH changes the deposit status and preserves omitted fields', async ({ request }) => {
      const changes = { depositpaid: !data.depositpaid };
      const response = await request.patch(path, { headers, data: changes });
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({ ...data, ...changes });

      const saved = await request.get(path);
      expect(await saved.json()).toEqual({ ...data, ...changes });
    });

    test('DELETE removes the booking', async ({ request }) => {
      const response = await request.delete(path, { headers });
      expect(response.status()).toBe(201);
      cleanupPath = undefined;

      const lookup = await request.get(path);
      expect(lookup.status()).toBe(404);
    });
  });
});
