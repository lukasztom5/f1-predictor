import { describe, it, expect } from "vitest";
import { createDatabase } from "./database.js";
import { getSeasonRanking } from "./ranking.js";

describe("getSeasonRanking",() => {
	it("Returns players ordered by their 2026 points, ignoring seasons and counting uscored predictions as 0", () => {
		const db = createDatabase(":memory:");
		
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Qatar', 2025, 23, 1764522000000)").run();
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Qatar', 2026, 22, 1795971600000)").run();
		
		
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('anna', 'anna', 'hash')").run();		
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('bob', 'bob', 'hash1')").run();	
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('cezary', 'cezary', 'hash2')").run();	
		
		db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver, points, count_hits) VALUES (1, 1, 'Max Verstappen', 'Oscar Piastri', 'Carlos Sainz', 48, 3)").run();
		db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver, points, count_hits) VALUES (1, 2, 'Andrea Kimi Antonelli', 'George Russell', 'Oscar Piastri', 48, 3)").run();		
		db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver, points, count_hits) VALUES (2, 2, 'Lewis Hamilton', 'Andrea Kimi Antonelli', 'Max Verstappen', 13, 0)").run();
		db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver, points, count_hits) VALUES (3, 2, 'a', 'b', 'c', NULL, NULL)").run();	

		expect(getSeasonRanking(db, 2026)).toEqual([
			{ nickname: "anna", points: 48},
			{ nickname: "bob", points: 13},
			{ nickname: "cezary", points: 0},
		]);
		
	});
});
