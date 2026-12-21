import { afterEach, describe, it, expect } from "vitest";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { createApp } from "./app.js";
import { createDatabase } from "./db/database.js";
import { verifyToken } from "./auth/token.js";


let server: Server;

const secret = "test-secret";
const HOUR = 60 * 60 * 1000;
const playerId = 1;

afterEach(() => {
  server.close();
});

function startApp(getTime: () => number): string {
  const db = createDatabase(":memory:");
  server = createApp(db, secret, getTime).listen(0);
  const { port } = server.address() as AddressInfo;
  return `http://localhost:${port}/api/login-or-create-account`;
}

async function post(url: string, data: object) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return { status: response.status, body: await response.json() };
}

async function lockAccount(url: string, nickname: string){
	const created = await post(url, { nickname: nickname, pin: "abcd1234", pinRepeat: "abcd1234" });
	expect(created.status).toBe(201);
	
	for (let attempt = 0; attempt < 5; attempt++){
		const wrongPIN = await post(url, { nickname: nickname, pin: "abcd" });
		expect(wrongPIN.status).toBe(401);				
	}	
	
}

describe("createApp", () => {
	it("Lets a locked player log in again exactly 10 minutes after the lockout began", async () => {
	
		let currentTime = 1000000;
		let url = startApp(() => currentTime);
		
		await lockAccount(url, "jankowalski");
		
		const duringLockout = await post(url, { nickname: "jankowalski", pin: "abcd1234" });
		expect(duringLockout.status).toBe(403);			

		currentTime += 10 * 60 * 1000;
		
		const afterLockout = await post(url, { nickname: "jankowalski", pin: "abcd1234" });		

		expect(afterLockout.status).toBe(200);		
			
	});
	
	it("Resets the failed attempts once the lockout has ended", async () => {	
	
		let currentTime = 1000000;
		let url = startApp(() => currentTime);
		
		await lockAccount(url, "jankowalski");
		
		const duringLockout = await post(url, { nickname: "jankowalski", pin: "abcd1234" });
		expect(duringLockout.status).toBe(403);			

		currentTime += 10 * 60 * 1000;

		const wrongPIN = await post(url, { nickname: "jankowalski", pin: "abcd" });		
		expect(wrongPIN.status).toBe(401);
		
		const afterLockout = await post(url, { nickname: "jankowalski", pin: "abcd1234" });		

		expect(afterLockout.status).toBe(200);				
			
	});	
	
	it("Attempt during lockout does not extend the lockout", async () => {	
	
		let currentTime = 1000000;
		let url = startApp(() => currentTime);
		
		await lockAccount(url, "jankowalski");
		
		
		currentTime += 5 * 60 * 1000;

		const duringLockout = await post(url, { nickname: "jankowalski", pin: "abcd" });		
		expect(duringLockout.status).toBe(403);		
			
		currentTime += 5 * 60 * 1000;
		
		const afterLockout = await post(url, { nickname: "jankowalski", pin: "abcd1234" });

		expect(afterLockout.status).toBe(200);			
			
	});	
	
	it("Returns a token for the logged-in player", async () => {

		let currentTime = 1000000;
		let url = startApp(() => currentTime);
		
		const created = await post(url, { nickname: "jankowalski", pin: "abcd1234", pinRepeat: "abcd1234" });
		expect(created.status).toBe(201);			
		
		const login = await post(url, { nickname: "jankowalski", pin: "abcd1234" });
	
		expect(login.status).toBe(200);	
		expect(verifyToken(login.body.token, secret, currentTime + HOUR - 1)).toEqual({ ok: true, playerId: playerId });		
		
	});
	
	it("Issues a token that expires one hour after the login", async () => {

		let currentTime = 1000000;
		let url = startApp(() => currentTime);
		
		const created = await post(url, { nickname: "jankowalski", pin: "abcd1234", pinRepeat: "abcd1234" });
		expect(created.status).toBe(201);	
			
		const login = await post(url, { nickname: "jankowalski", pin: "abcd1234" });
		
		expect(login.status).toBe(200);	
		expect(verifyToken(login.body.token, secret, currentTime + HOUR)).toEqual({ ok: false, reason: "expired" });		
		
	});
	
});