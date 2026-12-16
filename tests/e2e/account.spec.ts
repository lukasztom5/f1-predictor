import { test, expect } from '@playwright/test'
import { AccountFormPage } from './account-form.page.js'

test('Logs in an existing user and shows the season ranking', async ({ page, request }) => {
	const nickname = `user${Date.now()}`;
	const pin = 'abcd1234';

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: pin, 
			pinRepeat: pin 
        }
    });
    expect(response.status()).toBe(201);

	const accountPage = new AccountFormPage(page);
	await accountPage.goto();
	await accountPage.submitCredentials(nickname, pin);
	await expect(accountPage.heading).toBeVisible();


});

test('Creates a new account in two steps and resets the form', async ({ page }) => {

	const nickname = `user${Date.now()}`;
	const pin = 'abcd1234';
	
	const accountPage = new AccountFormPage(page);
	await accountPage.goto();
	await accountPage.submitCredentials(nickname, pin);
	await expect(accountPage.repeatPin).toBeVisible();
	await expect(accountPage.status).toHaveText('Repeat PIN');
	
	await accountPage.confirmPin(pin);
	await expect(accountPage.status).toHaveText('Account created');
	await expect(accountPage.nickname).toHaveValue('');
	await expect(accountPage.pin).toHaveValue('');
	
});

test('Logs in an existing user with wrong PIN shows "Invalid credentials"', async ({ page, request }) => {
	const nickname = `user${Date.now()}`;
	const pin = 'abcd1234';

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: pin, 
			pinRepeat: pin 
        }
    });
    expect(response.status()).toBe(201);
	
	const wrongPin = "abc123";
	const accountPage = new AccountFormPage(page);
	await accountPage.goto();
	await accountPage.submitCredentials(nickname, wrongPin);	
	await expect(accountPage.status).toHaveText('Invalid credentials');	
	await expect(accountPage.heading).toBeHidden();

});

test('Shows an error and keeps the entered data when the server is unavailable', async ({ page }) => {

	const nickname = `user${Date.now()}`;
	const pin = 'abcd1234';

	const accountPage = new AccountFormPage(page);
	await page.route('**/api/login-or-create-account', route => route.abort());
	await accountPage.goto();
	await accountPage.submitCredentials(nickname, pin);	
	await expect(accountPage.status).toHaveText('Server is unavailable');
	await expect(accountPage.nickname).toHaveValue(nickname);
	await expect(accountPage.pin).toHaveValue(pin);
	
});
