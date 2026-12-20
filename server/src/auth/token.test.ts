import { describe, it, expect } from "vitest";
import { createToken, verifyToken } from "./token.js";

const HOUR = 60 * 60 * 1000;
const issuedAt = 1000000;
const secret = "wpwp";
const playerId = 1;
const otherSecret = "wpswp";


describe("token", () => {
	it("Correct token returns playerId", () => {
	
		const token = createToken(playerId, secret, issuedAt);
		
		expect(verifyToken(token, secret, issuedAt)).toEqual({ ok: true, playerId: playerId });
		
	});
	
	it("Accepts the token one millisecond before an hour has passed", () => {
		
		const token = createToken(playerId, secret, issuedAt);
		
		expect(verifyToken(token, secret, issuedAt + HOUR - 1)).toEqual({ ok: true, playerId: playerId });
		
	});

	it("Rejects the token exactly one hour after it was issued as expired", () => {
		
		const token = createToken(playerId, secret, issuedAt);
		
		expect(verifyToken(token, secret, issuedAt + HOUR)).toEqual({ ok: false, reason: "expired" });
		
	});
	
	it("Login with changed token and correct secret gives invalid", () => {
		
		const token = createToken(playerId, secret, issuedAt);

		const [payload, signature] = token.split(".");
		const data = JSON.parse(Buffer.from(payload, "base64url").toString());
		data.playerId = 2;
		const forgedPayload = Buffer.from(JSON.stringify(data)).toString("base64url");
		const tamperedToken = `${forgedPayload}.${signature}`;

		expect(tamperedToken).not.toBe(token);
		expect(verifyToken(tamperedToken, secret, issuedAt + 1)).toEqual({ ok: false, reason: "invalid" });
			
	});	
	
	it("Login with correct token and changed secret gives invalid", () => {
	
		const token = createToken(playerId, secret, issuedAt);
		
		expect(verifyToken(token, otherSecret, issuedAt + HOUR - 1)).toEqual({ ok: false, reason: "invalid" });
				
	});	
		
	it("Token with empty text gives invalid, not exception", () => {
	
		expect(verifyToken("", secret, issuedAt + HOUR - 1)).toEqual({ ok: false, reason: "invalid" });
				
	});			
		
	it("Token with trash text gives invalid, not exception", () => {
	
		expect(verifyToken("abc", secret, issuedAt + HOUR - 1)).toEqual({ ok: false, reason: "invalid" });
				
	});			
				
	it("Token with invalid secret and after timeout gives invalid, not expired", () => {
	
		const token = createToken(playerId, secret, issuedAt);
		
		expect(verifyToken(token, otherSecret, issuedAt + HOUR + 1)).toEqual({ ok: false, reason: "invalid" });
				
	});		
	
}); 