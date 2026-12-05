import { test, expect } from "@playwright/test";

test("Rejects a guest with 401 and login-required message", async ({ request }) => {
	const response = await request.get("/api/ranking/2026");
	expect(response.status()).toBe(401);
	expect(await response.json()).toEqual({ "message": "This screen is available to logged-in users only" });
	
});