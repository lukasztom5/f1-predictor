import { describe, it, expect } from "vitest";
import { isLocked } from './lockout.js'

describe("isLocked", () => {
	it("Account is not locked if lockedUntil is null",() => {
		expect(isLocked(null,10)).toEqual(false);
	});
	
	it("Account is locked while the lockout end is in the future",() => {
		expect(isLocked(1,0)).toEqual(true);
	});	
	
	it("Account is not locked after the lockout end has passed",() => {
		expect(isLocked(1,2)).toEqual(false);
	});	
	
	it("Account is not locked at the exact moment the lockout ends",() => {
		expect(isLocked(1,1)).toEqual(false);
	});	
	
});