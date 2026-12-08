CREATE TABLE player (
	id INTEGER PRIMARY KEY,
	nickname TEXT NOT NULL,
	normalized_nickname TEXT UNIQUE NOT NULL,
	pin_hash TEXT NOT NULL,
	failed_attempts INTEGER NOT NULL DEFAULT 0,
	locked_until INTEGER
);

CREATE TABLE race (
	id INTEGER PRIMARY KEY,
	name TEXT NOT NULL,
	season INTEGER NOT NULL,
	round INTEGER NOT NULL,
	race_time INTEGER NOT NULL,
	UNIQUE (season, round)
);

CREATE TABLE race_result (
	id INTEGER PRIMARY KEY,
	race_id INTEGER NOT NULL UNIQUE REFERENCES race(id),
	first_driver TEXT NOT NULL,
	second_driver TEXT NOT NULL,
	third_driver TEXT NOT NULL
);

CREATE TABLE prediction (
	id INTEGER PRIMARY KEY,
	player_id INTEGER NOT NULL REFERENCES player(id),
	race_id INTEGER NOT NULL REFERENCES race(id),
	first_driver TEXT NOT NULL,
	second_driver TEXT NOT NULL,
	third_driver TEXT NOT NULL,
	points INTEGER,
	count_hits INTEGER,
	UNIQUE (player_id, race_id)
);

CREATE TABLE champion_prediction (
	id INTEGER PRIMARY KEY,
	player_id INTEGER NOT NULL REFERENCES player(id),
	driver TEXT,
	team TEXT,
	season INTEGER NOT NULL,
	UNIQUE (player_id, season)
);
