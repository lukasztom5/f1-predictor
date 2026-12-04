import type Database from "better-sqlite3";

export type RankingRow = { position: number; nickname: string; points: number };

export function getSeasonRanking(
  db: Database.Database,
  season: number,
): RankingRow[] {
  return db
    .prepare(
      `SELECT RANK() OVER (ORDER BY points DESC, perfect_podiums DESC, hits DESC) AS position, 
	   nickname, 
	   points
	   FROM ( SELECT p.nickname AS nickname, 
	   COALESCE(SUM(pr.points), 0) as points,
	   SUM(CASE WHEN pr.count_hits = 3 THEN 1 ELSE 0 END) as perfect_podiums,
	   COALESCE(SUM(pr.count_hits), 0) as hits
       FROM prediction pr
       JOIN player p ON p.id = pr.player_id
       JOIN race r ON r.id = pr.race_id
       WHERE r.season = ?
       GROUP BY p.id, p.nickname)
	   
       ORDER BY position, nickname`,
    )
    .all(season) as RankingRow[];
}