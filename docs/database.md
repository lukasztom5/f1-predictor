Overview:

This is a SQLite database with tables (players, races, official results, race predictions, champion predictions). Every fact is stored in exactly one place.

Tables:

- player - all players accounts, with the lockout state
	Columns:
		- id - primary key, INTEGER
		- nickname - TEXT, NOT NULL
		- normalized_nickname - TEXT, unique, NOT NULL
		- pin_hash - TEXT, NOT NULL
		- failed_attempts INTEGER, NOT NULL, DEFAULT 0; the number of wrong PINs in a row
		- locked_until INTEGER, nullable; the end of the lockout in milliseconds since the epoch (UTC); NULL means the account is not locked.
		
- race - table about race details
	Columns:
		- id - primary key, INTEGER
		- name - TEXT, NOT NULL
		- season - INTEGER, NOT NULL
		- round - INTEGER, NOT NULL
		- race_time - INTEGER, NOT NULL
		Unique: (season, round)
		
- race_result - table of official race results:
	Columns:
		- id - primary key, INTEGER
		- race_id - INTEGER, foreign key to race.id, unique, NOT NULL
		- first_driver - TEXT, NOT NULL
		- second_driver - TEXT, NOT NULL
		- third_driver - TEXT, NOT NULL
		
- prediction - players' predictions for a race
	Columns:
		- id - primary key, INTEGER
		- player_id - foreign key to player.id, INTEGER, NOT NULL
		- race_id - foreign key to race.id, INTEGER, NOT NULL
		- first_driver - TEXT, NOT NULL
		- second_driver - TEXT, NOT NULL
		- third_driver - TEXT, NOT NULL
		- points - INTEGER, nullable
		- count_hits - INTEGER, nullable
		Unique: (player_id, race_id)
		
- champion_prediction - players' predictions of the driver champion and team champion
	Columns:
		- id - primary key, INTEGER
		- player_id - foreign key to player.id, INTEGER, NOT NULL
		- driver - TEXT, nullable
		- team - TEXT, nullable
		- season - INTEGER, NOT NULL
		Unique: (player_id, season)
		
Design decisions:
	- A player's result for a race is stored as one row (prediction.points, count_hits). The season total is calculated by a query, so a corrected race result only requires recalculating the rows of that one race.
	- The `points` and `count_hits` columns are NULL until the race has been scored. 0 when it has been scored and the player earned nothing.
	- The application calculates normalized nickname (JavaScript toLowerCase(), which also handles Polish letters). The database only enforces that it is unique. SQLite's built-in functions do not handle Polish characters, so the rule lives in code, where it has unit tests.
	- The `race_time` column is stored in milliseconds, UTC.
	- The application validates that a driver does not appear twice in one prediction, and that a champion prediction is not empty.
	- The `driver` and `team` columns are nullable, because a player may predict only one of the champions.
	- Foreign keys are enforced with PRAGMA foreign_keys = ON, which has to be run on every connection (SQLite has it off by default).
	- The table `player` has the columns `failed_attempts` and `locked_until`; the lockout state is one fact per player, so it lives in the same row.
	