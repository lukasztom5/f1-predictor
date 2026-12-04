import { describe, it, expect } from "vitest";
import { createDatabase } from "./database.js";
import { getSeasonRanking } from "./ranking.js";
import type Database from "better-sqlite3";

function addPrediction(db: Database.Database, playerId: number, raceId: number, points: number, countHits: number) {
	db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver, points, count_hits) VALUES (?, ?, 'A', 'B', 'C', ?, ?)")
		.run(playerId, raceId, points, countHits);
}

describe("getSeasonRanking",() => {
	it("Returns players ordered by their 2026 points, ignoring seasons and counting unscored predictions as 0", () => {
		const db = createDatabase(":memory:");
		
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Qatar', 2025, 23, 1764522000000)").run();
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Qatar', 2026, 22, 1795971600000)").run();
		
		
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('anna', 'anna', 'hash')").run();		
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('bob', 'bob', 'hash1')").run();	
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('cezary', 'cezary', 'hash2')").run();	
		
		db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver, points, count_hits) VALUES (1, 1, 'Max Verstappen', 'Oscar Piastri', 'Carlos Sainz', 78, 3)").run();
		db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver, points, count_hits) VALUES (1, 2, 'Andrea Kimi Antonelli', 'George Russell', 'Oscar Piastri', 78, 3)").run();		
		db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver, points, count_hits) VALUES (2, 2, 'Lewis Hamilton', 'Andrea Kimi Antonelli', 'Max Verstappen', 13, 0)").run();
		db.prepare("INSERT INTO prediction (player_id, race_id, first_driver, second_driver, third_driver, points, count_hits) VALUES (3, 2, 'a', 'b', 'c', NULL, NULL)").run();	

		expect(getSeasonRanking(db, 2026)).toEqual([
			{ position: 1, nickname: "anna", points: 78},
			{ position: 2, nickname: "bob", points: 13},
			{ position: 3, nickname: "cezary", points: 0},
		]);
		
	});
	
	it("Returns players with positions, where ties on points are ordered by perfect podiums and then exact hits, and equal players share a position",() => {
	
		const db = createDatabase(":memory:");
		
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('anna', 'anna', 'hash')").run();		
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('bob', 'bob', 'hash1')").run();	
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('cezary', 'cezary', 'hash2')").run();	
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('duncan', 'duncan', 'hash3')").run();	
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('eryk', 'eryk', 'hash4')").run();	
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('fiona', 'fiona', 'hash5')").run();	
		
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Mexico City', 2026, 19, 1793566800000)").run();
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Sao Paulo', 2026, 20, 1794157200000)").run();
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Las Vegas', 2026, 21, 1795323600000)").run();
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Qatar', 2026, 22, 1795971600000)").run();		
		
		addPrediction(db, 1, 1, 78, 3);
		addPrediction(db, 1, 2, 78, 3);

		addPrediction(db, 2, 1, 78, 3);
		addPrediction(db, 2, 2, 25, 1);
		
		addPrediction(db, 3, 1, 78, 3);
		addPrediction(db, 3, 2, 25, 1);

		addPrediction(db, 4, 1, 15, 1);
		addPrediction(db, 4, 2, 15, 1);
		addPrediction(db, 4, 3, 33, 2);
		addPrediction(db, 4, 4, 40, 2);
		
		addPrediction(db, 5, 1, 43, 2);
		
		addPrediction(db, 6, 1, 15, 1);		

		expect(getSeasonRanking(db, 2026)).toEqual([
			{ position: 1, nickname: "anna", points: 156},
			{ position: 2, nickname: "bob", points: 103},
			{ position: 2, nickname: "cezary", points: 103},
			{ position: 4, nickname: "duncan", points: 103},
			{ position: 5, nickname: "eryk", points: 43},
			{ position: 6, nickname: "fiona", points: 15},
			
		]);
				
	});
	
	it("Orders players with equal points and equal perfect podiums by their exact hits.",() => {	
		const db = createDatabase(":memory:");
	
		db.prepare("INSERT INTO race (name, season, round, race_time) VALUES ('Qatar', 2026, 22, 1795971600000)").run();	

		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('gina', 'gina', 'hash5')").run();	
		db.prepare("INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES ('hubert', 'hubert', 'hash6')").run();
		
		addPrediction(db, 2, 1, 50, 2);
		addPrediction(db, 1, 1, 50, 1);
		
		expect(getSeasonRanking(db, 2026)).toEqual([
		{ position: 1, nickname: "hubert", points: 50},
		{ position: 2, nickname: "gina", points: 50},
			
		]);	
	});		
});
