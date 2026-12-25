import { afterEach, describe, it, expect } from "vitest";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { createApp } from "./app.js";
import { createDatabase } from "./db/database.js";
import { createToken, verifyToken } from "./auth/token.js";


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

async function get(url: string, headers: Record<string, string>) {
  return fetch(url, { headers });
}

function forgePlayerId(token: string){

	const [payload, signature] = token.split(".");
	const data = JSON.parse(Buffer.from(payload, "base64url").toString());
	data.playerId = 2;
	const forgedPayload = Buffer.from(JSON.stringify(data)).toString("base64url");
	const tamperedToken = `${forgedPayload}.${signature}`;
	return tamperedToken;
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

describe("GET /api/ranking/:season", () => {
	it("Allows a request by using token generated 1 ms before an hour", async () => {
		
		const currentTime = 10 * HOUR;
		const url = startApp(() => currentTime);
		const rankingUrl = new URL("/api/ranking/2026", url);
		const playerId = 1;
	
		const token = createToken(playerId, secret, currentTime + 1 - HOUR);
		const headers = {"Authorization":`Bearer ${token}`};
		
		const response = await get(rankingUrl, headers);		
		expect(response.status).toBe(200);	
		
	});
	
	it("Rejects a request without token", async () => {
	
		const currentTime = 10 * HOUR;
		const url = startApp(() => currentTime);
		const rankingUrl = new URL("/api/ranking/2026", url);
		const headers = {};

		const response = await get(rankingUrl, headers);		
		expect(response.status).toBe(401);	
		expect(await response.json()).toEqual({ message: "This screen is available to logged-in users only" });	
	
	});
	
	it("Rejects a request by using invalid token", async () => {	
	
		const currentTime = 10 * HOUR;
		const url = startApp(() => currentTime);
		const rankingUrl = new URL("/api/ranking/2026", url);
		
		const headers = {"Authorization":`Bearer not-a-token`};
		
		const response = await get(rankingUrl, headers);		
		expect(response.status).toBe(401);	
		expect(await response.json()).toEqual({ message: "Wrong token" });			

	});	
	
	it("Rejects a request by using token generated from wrong secret", async () => {
		
		const currentTime = 10 * HOUR;
		const url = startApp(() => currentTime);
		const otherSecret = "wpwp";
		const rankingUrl = new URL("/api/ranking/2026", url);
		
		const token = createToken(playerId, otherSecret, currentTime + 1 - HOUR);
		const headers = {"Authorization":`Bearer ${token}`};


		const response = await get(rankingUrl, headers);		
		expect(response.status).toBe(401);	
		expect(await response.json()).toEqual({ message: "Wrong token" });			
	
	});	

	it("Rejects a request by using token with a changed playerId", async () => {
	
		const currentTime = 10 * HOUR;
		const url = startApp(() => currentTime);
		const rankingUrl = new URL("/api/ranking/2026", url);
		
		const token = createToken(playerId, secret, currentTime + 1 - HOUR);	
		
		const tamperedToken = forgePlayerId(token);

		
		const headers = {"Authorization":`Bearer ${tamperedToken}`};


		const response = await get(rankingUrl, headers);		
		expect(response.status).toBe(401);	
		expect(await response.json()).toEqual({ message: "Wrong token" });			
	
	});	

	
	it("Reports a forged token as wrong even when it is expired", async () => {
	
		const currentTime = 11 * HOUR;
		const url = startApp(() => currentTime);
		const rankingUrl = new URL("/api/ranking/2026", url);	
		
		const expiredToken = createToken(playerId, secret, currentTime - 2 * HOUR);			
		
		const tamperedToken = forgePlayerId(expiredToken);

		
		const headers = {"Authorization":`Bearer ${tamperedToken}`};		

		const response = await get(rankingUrl, headers);		
		expect(response.status).toBe(401);	
		expect(await response.json()).toEqual({ message: "Wrong token" });		
		
	});		
	
	it("Rejects a request by using token that is exactly one hour old", async () => {
	
		const currentTime = 10 * HOUR;	
		const url = startApp(() => currentTime);
		const rankingUrl = new URL("/api/ranking/2026", url);	
		
		const expiredToken = createToken(playerId, secret, currentTime - HOUR);			
		
		const headers = {"Authorization":`Bearer ${expiredToken}`};		

		const response = await get(rankingUrl, headers);		
		expect(response.status).toBe(401);	
		expect(await response.json()).toEqual({ message: "Session expired" });		
		
	});			
	
	it("Checks the token before the season", async () => {
	
		const url = startApp(() => 0);
		const rankingUrl = new URL("/api/ranking/1949", url);			
		
		const headers = {};

		const response = await get(rankingUrl, headers);		
		expect(response.status).toBe(401);	
		expect(await response.json()).toEqual({ message: "This screen is available to logged-in users only" });		
		
	});			

	
});