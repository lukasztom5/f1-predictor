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

test('Writes new nickname with PIN with pinRepeat expects status 201 and "Account created"', async ({ request }) => {
    
    const nickname = `user${Date.now()}`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: `${nickname}`,
            pin: 'abcd1234',
            pinRepeat: 'abcd1234'  
        }
    });
    expect(response.status()).toBe(201);
    expect(await response.json()).toEqual({ "message": "Account created" });

});

test('Writes new nickname with different PIN and pinRepeat expects status 400 and "PINs do not match"', async ({ request }) => {
    const nickname = `user${Date.now()}`;
    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: `${nickname}`,
            pin: 'abcd1234',
            pinRepeat: 'abcd1235'
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ "message": "The two PINs do not match" });
});
