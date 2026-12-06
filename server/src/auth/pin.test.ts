import { describe, it, expect } from "vitest";
import { hashPin, verifyPin } from "./pin.js";

describe("hashPin", () => {
    it("does not return the PIN itself", () => {
        expect(hashPin("1234")).not.toBe("1234");
    });

    it("two hashPin for same PIN are different", () => {
        expect(hashPin("1234")).not.toBe(hashPin("1234"));
    })
});

describe("verifyPin", () => {
    it("returns true for correct PIN",() => {
        const pin = "1234";
        const hashed = hashPin(pin);
        expect(verifyPin(pin, hashed)).toBe(true);
    });

    it("returns false for wrong PIN",() => {
        const hashed = hashPin("1234");
        const wrongPIN = "5678";
        expect(verifyPin(wrongPIN, hashed)).toBe(false);
    });
});