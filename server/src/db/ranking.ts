import type Database from "better-sqlite3";

export type RankingRow = { nickname: string; points: number };

export function getSeasonRanking(
  db: Database.Database,
  season: number,
): RankingRow[] {
  return db
    .prepare(
      `SELECT p.nickname, COALESCE(SUM(pr.points), 0) AS points
       FROM prediction pr
       JOIN player p ON p.id = pr.player_id
       JOIN race r ON r.id = pr.race_id
       WHERE r.season = ?
       GROUP BY p.id, p.nickname
       ORDER BY points DESC`,
    )
    .all(season) as RankingRow[];
}