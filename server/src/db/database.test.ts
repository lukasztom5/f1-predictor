import { describe, it, expect } from "vitest";
import { createDatabase } from "./database.js";

describe("database constraints", () => {
	it("Rejects a second result for the same race", () => {
		const db = createDatabase(":memory:");
		
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Qatar', 2026, 22, 1795971600000)").run();
		
		db.prepare("INSERT INTO race_result (race_id, first_driver, second_driver, third_driver) VALUES (1, 'Andrea Kimi Antonelli', 'George Russell', 'Oscar Piastri')").run();
		
		expect(() => {
			db.prepare("INSERT INTO race_result (race_id, first_driver, second_driver, third_driver) VALUES (1, 'Andrea Kimi Antonelli', 'George Russell', 'Oscar Piastri')").run();	
		}).toThrow(/UNIQUE constraint failed/);
	});
	
	it("Rejects a second prediction of the same player for the same race", () => {
		const db = createDatabase(":memory:");
		
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('JanKowalski', 'jankowalski', 'hash')").run();
		
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Qatar', 2026, 22, 1795971600000)").run();		
		
		db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver) VALUES (1, 1, 'Lewis Hamilton', 'Andrea Kimi Antonelli', 'Max Verstappen')").run();
		
		expect(() => {
			db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver) VALUES (1, 1, 'Lewis Hamilton', 'Andrea Kimi Antonelli', 'Max Verstappen')").run();
		}).toThrow(/UNIQUE constraint failed/);
		
	});
	
	it("Rejects a prediction for a whoe does not exist", () => {
		const db = createDatabase(":memory:");
		
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Qatar', 2026, 22, 1795971600000)").run();	

		expect(() => {
			db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver) VALUES (999, 1, 'Lewis Hamilton', 'Andrea Kimi Antonelli', 'Max Verstappen')").run();
		}).toThrow(/FOREIGN KEY constraint failed/);
		
	});
	
	it("Rejects a second player with same normalized nickname", () => {
		const db = createDatabase(":memory:");
		
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('JanKOWALSKI', 'jankowalski', 'hash')").run();		
		
		expect(() => {
			db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('JanKowalski', 'jankowalski', 'hash')").run();	
		}).toThrow(/UNIQUE constraint failed/);
	});
});
