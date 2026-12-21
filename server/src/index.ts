import { createApp } from "./app.js";
import { createDatabase } from "./db/database.js";

const db = createDatabase(process.env.DB_FILE ?? ":memory:");
const port = Number(process.env.PORT ?? 3000);
const secret = process.env.TOKEN_SECRET;
if (!secret) {
  console.error("TOKEN_SECRET is not set. Set it before starting the server.");
  process.exit(1);
}
createApp(db, secret).listen(port, () => {
  console.log(`Server listening on port ${port}`);
});