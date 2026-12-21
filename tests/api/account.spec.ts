import { expect, test } from '@playwright/test';

test('Writes new nickname with PIN without pinRepeat expects status 200 and "Repeat PIN"', async ({ request }) => {

    const nickname = `user${Date.now()}`;
	
    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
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
            nickname: nickname,
            pin: 'abcd1234',
            pinRepeat: 'abcd1234'  
        }
    });
    expect(response.status()).toBe(201);
    expect(await response.json()).toEqual({ "message": "Account created" });

});

test('Writes new nickname with different PIN and pinRepeat expects status 400 and "The two PINs do not match"', async ({ request }) => {
    const nickname = `user${Date.now()}`;
    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
            pinRepeat: 'abcd1235'
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ "message": "The two PINs do not match" });
});

test('Writes existing nickname and wrong PIN expects status 401 and "Invalid credentials"', async ({ request }) => {
    const nickname = `user${Date.now()}`;
    // First create the account
    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
            pinRepeat: 'abcd1234'
        }
    });
    expect(response.status()).toBe(201);
    // Then try to log in with the wrong PIN
    const loginResponse = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'wrongpin'
        }
    });
    expect(loginResponse.status()).toBe(401);
    expect(await loginResponse.json()).toEqual({ "message": "Invalid credentials" });
});

test('Writes nickname with uppercase letters and wrong PIN expects status 401 and "Invalid credentials"', async ({ request }) => {
    const nickname = `jan${Date.now()}`;
    // First create the account
    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
            pinRepeat: 'abcd1234'
        }
    });
    expect(response.status()).toBe(201);
    // Then try to log in with the wrong PIN
    const loginResponse = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname.toUpperCase(),
            pin: 'wrongpin'
        }
    });
    expect(loginResponse.status()).toBe(401);
    expect(await loginResponse.json()).toEqual({ "message": "Invalid credentials" });
});

test("Writes existing nickname with correct PIN without pinRepeat expects status 200 and a token", async ({ request }) => {
    const nickname = `user${Date.now()}`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
            pinRepeat: 'abcd1234'
        }
    });
    expect(response.status()).toBe(201);

    const loginResponse = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234'
        }
    });
	
	expect(loginResponse.status()).toBe(200);
	const body = await loginResponse.json();

	expect(typeof body.token).toBe("string");
	expect(body.token.length).toBeGreaterThan(0);
 
});

test("Writes existing nickname with correct PIN and any pinRepeat expects 200 and a token" , async ({ request }) => {
    const nickname = `user${Date.now()}`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
            pinRepeat: 'abcd1234'
        }
    });
    expect(response.status()).toBe(201);
 
        const loginResponse = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
            pinRepeat: 'abcd1234'
        }
    });
	
	expect(loginResponse.status()).toBe(200);
	const body = await loginResponse.json();

	expect(typeof body.token).toBe("string");
	expect(body.token.length).toBeGreaterThan(0);
	
});

test("Writes nickname and too short PIN expects 400 and 'PIN must be 4 to 8 characters long'", async ({ request }) => {
	
	const nickname = `user${Date.now()}`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abc',
            pinRepeat: 'abc'
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: "PIN must be 4 to 8 characters long" });	
 
});

test("Writes nickname and a PIN of exactly 4 characters expects 200 and 'Repeat PIN'", async ({ request }) => {
	
	const nickname = `user${Date.now()}`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd',
        }
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ message: "Repeat PIN" });	
 
});

test("Writes nickname and too long PIN expects 400 and 'PIN must be 4 to 8 characters long'", async ({ request }) => {
	
	const nickname = `user${Date.now()}`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd12345',
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: "PIN must be 4 to 8 characters long" });	
 
});

test("Writes nickname and PIN is 4 to 8 characters long with uppercase letter expects 400 and 'PIN may contain only letters and digits'", async ({ request }) => {
	
	const nickname = `user${Date.now()}`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'Abcd1234',
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: "PIN may contain only letters and digits" });	
 
});

test("Writes nickname and PIN is 4 to 8 characters long with space expects 400 and 'PIN may contain only letters and digits'", async ({ request }) => {
	
	const nickname = `user${Date.now()}`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd 1',
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: "PIN may contain only letters and digits" });	
 
});

test("Writes nickname and PIN is 4 to 8 characters long with special character expects 400 and 'PIN may contain only letters and digits'", async ({ request }) => {
	
	const nickname = `user${Date.now()}`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd!1',
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: "PIN may contain only letters and digits" });	
 
});

test("Writes nickname and PIN is 4 to 8 characters long with Polish letter expects 400 and 'PIN may contain only letters and digits'", async ({ request }) => {
	
	const nickname = `user${Date.now()}`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcdł1',
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: "PIN may contain only letters and digits" });	
 
});

test("Writes a nickname shorter than 4 characters expects 400 and 'Nickname must be 4 to 20 characters long'", async ({ request }) => {
	
	const nickname = `abc`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: "Nickname must be 4 to 20 characters long" });	
 
});

test("Writes a nickname longer than 20 characters expects 400 and 'Nickname must be 4 to 20 characters long'", async ({ request }) => {
	
	const nickname = `abcdabcdabcdabcdabcde`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: "Nickname must be 4 to 20 characters long" });	
 
});

test("Writes nickname exactly 4 characters expects 200 and 'Repeat PIN'", async ({ request }) => {
	
	const nickname = 'abcd';

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ message: "Repeat PIN" });	
 
});

test("Writes nickname exactly 20 characters expects 200 and 'Repeat PIN'", async ({ request }) => {
	
	const nickname = `abcdabcdabcdabcdabcd`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ message: "Repeat PIN" });	
 
});

test("Writes nickname is 4 to 20 characters long with space and PIN is 4 to 8 characters length expects 400 and 'Nickname contains invalid characters'", async ({ request }) => {
	
	const nickname = `ab cd`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: "Nickname contains invalid characters" });	
 
});

test("Writes nickname is 4 to 20 characters long with emoji and PIN is 4 to 8 characters length expects 400 and 'Nickname contains invalid characters'", async ({ request }) => {
	
	const nickname = `abc😀d`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: "Nickname contains invalid characters" });	
 
});

test("Writes nickname is 4 to 20 characters long with Polish letter and PIN is 4 to 8 characters length expects 200 and 'Repeat PIN'", async ({ request }) => {
	
	const nickname = `abcdł`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ message: "Repeat PIN" });	
 
});

test("Writes nickname is 4 to 20 characters long with special character and PIN is 4 to 8 characters length expects 200 and 'Repeat PIN'", async ({ request }) => {
	
	const nickname = `abcd!`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ message: "Repeat PIN" });	
 
});

test("Writes nickname is 4 to 20 characters long with HTML pattern and PIN is 4 to 8 characters length expects 200 and 'Repeat PIN'", async ({ request }) => {
	
	const nickname = `<b>abcd</b>`;

    const response = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ message: "Repeat PIN" });	
 
});

test("Writes nickname and PIN when account is locked expects 403 and 'Account locked for 10 minutes'", async ({ request }) => {
	const nickname = `user${Date.now()}`;

    const createResponse = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
            pinRepeat: 'abcd1234'  
        }
    });
    expect(createResponse.status()).toBe(201);
	
	for(let attempt = 0; attempt < 5; attempt++){
		const wrongPinResponse = await request.post('/api/login-or-create-account', {
			data: {
				nickname: nickname,
				pin: 'abcd',
			}
		});		
		expect(wrongPinResponse.status()).toBe(401);		
	}
	
	const lockedResponse = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
    expect(lockedResponse.status()).toBe(403);
    expect(await lockedResponse.json()).toEqual({ message: "Account locked for 10 minutes" });		

});

test("Writes a correct PIN after four wrong ones and resets the failed attempts", async ({ request }) => {
	const nickname = `user${Date.now()}`;

    const createResponse = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
            pinRepeat: 'abcd1234'  
        }
    });
    expect(createResponse.status()).toBe(201);
	
	for(let attempt = 0; attempt < 4; attempt++){
		const firstWrongPinResponse = await request.post('/api/login-or-create-account', {
			data: {
				nickname: nickname,
				pin: 'abcd',
			}
		});		
		expect(firstWrongPinResponse.status()).toBe(401);		
	}
	
    const firstCorrectResponse = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
	expect(firstCorrectResponse.status()).toBe(200);

	for(let attempt = 0; attempt < 4; attempt++){
		const secondWrongPinResponse = await request.post('/api/login-or-create-account', {
			data: {
				nickname: nickname,
				pin: 'abcd',
			}
		});		
		expect(secondWrongPinResponse.status()).toBe(401);		
	}

    const secondCorrectResponse = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
        }
    });
	expect(secondCorrectResponse.status()).toBe(200);
	const secondBody = await secondCorrectResponse.json();

	expect(typeof secondBody.token).toBe("string");
	expect(secondBody.token.length).toBeGreaterThan(0);
});

test("Writes existing nickname with a too short PIN expects 401 and 'Invalid credentials'", async ({ request }) => {
	const nickname = `user${Date.now()}`;

    const createResponse = await request.post('/api/login-or-create-account', {
        data: {
            nickname: nickname,
            pin: 'abcd1234',
            pinRepeat: 'abcd1234'  
        }
    });
    expect(createResponse.status()).toBe(201);
	
	const loginResponse = await request.post('/api/login-or-create-account', {
		data: {
            nickname: nickname,
            pin: 'abc',		
		}
	});
	expect(loginResponse.status()).toBe(401);
	expect(await loginResponse.json()).toEqual({ message: "Invalid credentials" });


});