import express from "express";
import type Database from "better-sqlite3";
import { hashPin } from "./auth/pin.js";

export function createApp(db: Database.Database) {
  const app = express();

  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.get("/api/ranking/:season", (_req, res) => {
  res
    .status(401)
    .json({ message: "This screen is available to logged-in users only" });
  });
	
  app.post("/api/login-or-create-account", (req, res) => {
    if (req.body.pinRepeat !== undefined) {
      if (req.body.pin !== req.body.pinRepeat) {
        res.status(400).json({ message: "The two PINs do not match" });
        return;
      }
      db.prepare(
        "INSERT INTO player (nickname, normalized_nickname, pin_hash) VALUES (?, ?, ?)"
      ).run(req.body.nickname, req.body.nickname.toLowerCase(), hashPin(req.body.pin));
      res.status(201).json({ message: "Account created" });
      return;
    }
    res.status(200).json({ message: "Repeat PIN" });
  });
  
  return app;
}