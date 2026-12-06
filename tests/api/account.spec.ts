import { expect, test } from '@playwright/test';

test('Writes new nickname with PIN without pinRepeat expects status 200 and "Repeat PIN"', async ({ request }) => {
    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: 'jankowalski1234',
            pin: 'abcd1234'
        }
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ "message": "Repeat PIN" });
});