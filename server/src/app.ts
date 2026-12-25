import express from "express";
import type Database from "better-sqlite3";
import { hashPin, verifyPin } from "./auth/pin.js";
import { isLocked } from "./auth/lockout.js"
import { createToken, verifyToken } from "./auth/token.js";

export function createApp(db: Database.Database, secret: string, now: () => number = Date.now) {
  const app = express();

  
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.get("/api/ranking/:season", (req, res) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      res.status(401).json({ message: "This screen is available to logged-in users only" });
      return;
    }

    const token = header.slice("Bearer ".length);
    const result = verifyToken(token, secret, now());
    if (!result.ok) {
      const message = result.reason === "expired" ? "Session expired" : "Wrong token";
      res.status(401).json({ message });
      return;
    }

    res.sendStatus(200);
  });

  app.post("/api/login-or-create-account", (req, res) => {
	const currentTime = now();
    const player = db
      .prepare(
        "SELECT id, pin_hash, failed_attempts, locked_until FROM player WHERE normalized_nickname = ?",
      )
      .get(req.body.nickname.toLowerCase()) as
      | {
          id: number;
          pin_hash: string;
          failed_attempts: number;
          locked_until: number | null;
        }
      | undefined;

	if (player && player.locked_until !== null && !isLocked(player.locked_until, currentTime)) {
	  player.failed_attempts = 0;
	  player.locked_until = null;
	}
    if (player && isLocked(player.locked_until, currentTime)) {
      res.status(403).json({ message: "Account locked for 10 minutes" });
      return;
    }

    if (player && !verifyPin(req.body.pin, player.pin_hash)) {
      const failedAttempts = player.failed_attempts + 1;
      const lockedUntil =
        failedAttempts >= 5 ? currentTime + 10 * 60 * 1000 : null;
      db.prepare(
        "UPDATE player SET failed_attempts = ?, locked_until = ? WHERE id = ?",
      ).run(failedAttempts, lockedUntil, player.id);
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }
    if (player) {
	  db.prepare("UPDATE player SET failed_attempts = 0, locked_until = NULL WHERE id = ?").run(player.id);
	  res.status(200).json({ token: createToken(player.id, secret, currentTime) });
	  return;
	}
    if (req.body.nickname.length < 4 || req.body.nickname.length > 20) {
      res
        .status(400)
        .json({ message: "Nickname must be 4 to 20 characters long" });
      return;
    }
    if (/[\s\p{Extended_Pictographic}]/u.test(req.body.nickname)) {
      res.status(400).json({ message: "Nickname contains invalid characters" });
      return;
    }

    if (req.body.pin.length < 4 || req.body.pin.length > 8) {
      res.status(400).json({ message: "PIN must be 4 to 8 characters long" });
      return;
    }
    if (!/^[a-z0-9]+$/.test(req.body.pin)) {
      res
        .status(400)
        .json({ message: "PIN may contain only letters and digits" });
      return;
    }
    if (req.body.pinRepeat !== undefined) {
      if (req.body.pin !== req.body.pinRepeat) {
        res.status(400).json({ message: "The two PINs do not match" });
        return;
      }
      db.prepare(
        "INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES (?, ?, ?)",
      ).run(
        req.body.nickname,
        req.body.nickname.toLowerCase(),
        hashPin(req.body.pin),
      );
      res.status(201).json({ message: "Account created" });
      return;
    }
    res.status(200).json({ message: "Repeat PIN" });
  });

  return app;
}
